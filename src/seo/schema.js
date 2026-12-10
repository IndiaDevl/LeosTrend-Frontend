// JSON-LD builders. backend lib/seo.js builds the same objects for the first
// (server-rendered) response: keep the two in step.
import { BRAND_NAME, HOME_FAQ, LOGO_URL, SITE_URL, absoluteUrl, productPath } from "./content";

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: BRAND_NAME,
    url: SITE_URL,
    logo: LOGO_URL,
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: BRAND_NAME,
    url: SITE_URL,
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/collections/all?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export function faqLd(items = HOME_FAQ) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export function breadcrumbLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

function productImages(product) {
  const list = [];
  const push = (value) => {
    const url = typeof value === "string" ? value : value?.url || value?.src;
    if (url && !list.includes(absoluteUrl(url))) list.push(absoluteUrl(url));
  };
  (Array.isArray(product.images) ? product.images : []).forEach(push);
  push(product.imageUrl);
  push(product.image);
  return list.slice(0, 6);
}

export function productInStock(product) {
  const stockMap = product?.sizeStock && typeof product.sizeStock === "object" ? product.sizeStock : null;
  if (stockMap && Object.keys(stockMap).length > 0) {
    return Object.values(stockMap).some((value) => Number(value) > 0);
  }
  return typeof product?.stock !== "number" || product.stock > 0;
}

// AggregateRating is added ONLY when the product has real reviews.
export function productLd(product) {
  const url = absoluteUrl(productPath(product));
  const price = Number(product.price);
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: productImages(product),
    description: String(product.description || `${product.name} by ${BRAND_NAME}.`).slice(0, 5000),
    sku: product.sku || String(product.id || product._id || ""),
    brand: { "@type": "Brand", name: product.brand || BRAND_NAME },
    url,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "INR",
      price: Number.isFinite(price) ? price.toFixed(2) : undefined,
      availability: productInStock(product) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${SITE_URL}/#organization` },
    },
  };
  if (product.material) data.material = product.material;

  const reviewCount = Number(product.reviewCount || 0);
  const ratingValue = Number(product.averageRating || 0);
  if (reviewCount > 0 && ratingValue > 0) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: ratingValue.toFixed(1),
      reviewCount,
      bestRating: "5",
      worstRating: "1",
    };
  }
  return data;
}

export function itemListLd(products) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: products.slice(0, 30).map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(productPath(product)),
      name: product.name,
    })),
  };
}

// "37 RX Sweatshirt – Green": colour variants share a name, the colour keeps titles unique.
export function productDisplayName(product) {
  const colors = Array.isArray(product.colors) ? product.colors.filter(Boolean) : [];
  return colors.length === 1 ? `${product.name} – ${colors[0]}` : String(product.name || "Product");
}

// <title> and meta description for a product page (mirrored in backend lib/seo.js).
export function productSeo(product) {
  const colors = Array.isArray(product.colors) ? product.colors.filter(Boolean) : [];
  const colour = colors.length === 1 ? ` in ${colors[0]}` : "";
  const fit = String(product.fit || "").trim();
  const material = String(product.material || "").trim().replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
  const fabricLine = [fit && `${fit.charAt(0).toUpperCase()}${fit.slice(1)} fit`, material].filter(Boolean).join(", ");
  const sizes = Array.isArray(product.sizes) && product.sizes.length > 0 ? `Sizes ${product.sizes.join(", ")}.` : "";
  const parts = [
    `${product.name}${colour} by ${BRAND_NAME}.`,
    fabricLine ? `${fabricLine}.` : "",
    String(product.description || "").replace(/\s+/g, " ").trim(),
    sizes,
  ].filter(Boolean);
  // Add whole parts while the description stays within ~160 characters.
  let description = "";
  for (const part of parts) {
    const next = description ? `${description} ${part}` : part;
    if (next.length > 160 && description) continue;
    description = next.length > 160 ? `${next.slice(0, 157).replace(/\s+\S*$/, "")}…` : next;
  }
  return {
    title: `${productDisplayName(product)} | Buy Online | ${BRAND_NAME}`,
    description,
  };
}
