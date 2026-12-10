// Single source of truth for SEO copy and URLs.
// Pure data + small helpers (no JSX, no CSS) so it can be imported by the app
// AND by vite.config.js, which writes it to dist/seo-data.json for the server
// to use when it renders <head> tags and the crawlable HTML snapshot.

export const SITE_URL = "https://leostrend.com";
export const BRAND_NAME = "LeosTrend";
export const DEFAULT_OG_IMAGE =
  "https://res.cloudinary.com/dzb32pohu/image/upload/f_jpg,q_auto,c_fill,g_auto,w_1200,h_630/v1796897060/leostrend/site/hero-1.png";
export const LOGO_URL = `${SITE_URL}/icons/logo-600.png`;

export const DEFAULT_TITLE = "LeosTrend | Oversized T-Shirts & Sweatshirts – Premium Streetwear";
export const DEFAULT_DESCRIPTION =
  "Shop LeosTrend premium streetwear: oversized t-shirts and sweatshirts with bold graphic designs. Free shipping on single-item orders, secure Razorpay checkout and dispatch in 24–48 hours.";

// Public collection URLs (/collections/<slug>) mapped to the internal product
// category stored in the database. Only categories that exist are listed here;
// add a row when a new category goes live.
export const COLLECTIONS = [
  {
    slug: "all",
    category: "all",
    label: "All products",
    title: "Shop All Streetwear – Oversized Tees & Sweatshirts | LeosTrend",
    description:
      "Browse every LeosTrend piece: oversized t-shirts and sweatshirts with bold graphic prints. Filter by size and price; free shipping on single-item orders.",
    intro: "Every LeosTrend piece in one place: oversized tees and sweatshirts, newest drops first.",
  },
  {
    slug: "oversized-t-shirts",
    category: "oversized",
    label: "Oversized T-Shirts",
    title: "Oversized T-Shirts for Men & Women | LeosTrend",
    description:
      "Shop LeosTrend oversized t-shirts: dropped shoulders, relaxed fit and bold graphic prints. Sizes S–XL, free shipping on single-item orders.",
    intro: "Roomy oversized tees with dropped shoulders and bold graphic prints. For a closer fit, choose one size down.",
  },
  {
    slug: "sweatshirts",
    category: "sweatshirts",
    label: "Sweatshirts",
    title: "Graphic Sweatshirts | LeosTrend",
    description:
      "Shop LeosTrend graphic sweatshirts with bold motorsport and street-inspired prints. Secure checkout and dispatch within 24–48 hours.",
    intro: "Crew-neck sweatshirts with bold street and motorsport-inspired graphics.",
  },
  {
    slug: "hoodies",
    category: "hoodies",
    label: "Hoodies",
    title: "Hoodies | LeosTrend",
    description: "LeosTrend hoodies: premium streetwear layers. New styles are added with each drop.",
    intro: "Premium hoodies from LeosTrend.",
  },
  {
    slug: "raw-edge-sweatshirts",
    category: "zip",
    label: "Raw Edge Sweatshirts",
    title: "Raw Edge Sweatshirts | LeosTrend",
    description: "LeosTrend raw edge sweatshirts: relaxed streetwear layers with an unfinished-hem look.",
    intro: "Raw edge sweatshirts from LeosTrend.",
  },
];

// Old /collection/<key> values (and aliases used in older links) → new slug.
export const LEGACY_COLLECTION_KEYS = {
  "": "all",
  all: "all",
  collection: "all",
  oversized: "oversized-t-shirts",
  street: "oversized-t-shirts",
  graphic: "oversized-t-shirts",
  sweatshirts: "sweatshirts",
  hoodies: "hoodies",
  minimal: "hoodies",
  zip: "raw-edge-sweatshirts",
  "raw-edge-sweatshirts": "raw-edge-sweatshirts",
};

export const STATIC_PAGES = {
  "/about": {
    title: "About LeosTrend – Premium Indian Streetwear Brand",
    description:
      "LeosTrend blends spirituality with contemporary streetwear: premium oversized tees and sweatshirts rooted in Indian culture and minimal design.",
    h1: "About LeosTrend",
    text: "LeosTrend blends spirituality with contemporary streetwear. We build premium pieces rooted in Indian culture, minimal design and careful craftsmanship.",
  },
  "/contact": {
    title: "Contact LeosTrend – Orders, Sizing & Support",
    description:
      "Need help with sizing, an order or a damaged item? Contact the LeosTrend team by email or phone.",
    h1: "Contact LeosTrend",
    text: "Need help with sizing, orders or custom requests? Reach out and our team will get back to you.",
  },
  "/orders": {
    title: "Track Your Order | LeosTrend",
    description: "Enter your LeosTrend order code to check its status.",
    h1: "Track your order",
    text: "Enter the order code from your confirmation to see its status.",
  },
};

// Private pages: never indexed (robots.txt also disallows the main ones).
// Matched by prefix; the first match wins.
export const PRIVATE_PAGES = [
  { prefix: "/cart", title: "Your Cart | LeosTrend" },
  { prefix: "/checkout", title: "Checkout | LeosTrend" },
  { prefix: "/wishlist", title: "Your Wishlist | LeosTrend" },
  { prefix: "/order-success", title: "Order Confirmed | LeosTrend" },
  { prefix: "/orders/", title: "Order Details | LeosTrend" },
  { prefix: "/admin", title: "Admin | LeosTrend" },
];

export function privatePageFor(pathname) {
  const path = String(pathname || "");
  return PRIVATE_PAGES.find((page) => path === page.prefix || path.startsWith(page.prefix.endsWith("/") ? page.prefix : `${page.prefix}/`)) || null;
}

export const HOME_FAQ = [
  {
    q: "How much is shipping?",
    a: "Shipping is free when you order 1 item. For 2 or more items there is a flat ₹50 delivery charge. You see the final total before you pay.",
  },
  {
    q: "When will my order be dispatched?",
    a: "We dispatch orders within 24–48 hours. Delivery time after that depends on your PIN code.",
  },
  {
    q: "Can I return or exchange a product?",
    a: "All sales are final. If your order arrives damaged or defective, contact us and we will replace it.",
  },
  {
    q: "How do I pay?",
    a: "Checkout is handled securely by Razorpay. You can pay with UPI, debit or credit card, or a wallet.",
  },
  {
    q: "How do the oversized tees fit?",
    a: "They are cut roomy on purpose, with dropped shoulders and a relaxed body. Check the size guide on each product page. For a closer fit, choose one size down.",
  },
  {
    q: "How can I check my order?",
    a: "Open the Orders page and enter the order code from your confirmation (it looks like LT-12345678) to see its status.",
  },
];

/* ------------------------------------------------------------------ */
/* URL helpers. backend lib/seo.js has a copy of slugify/productPath:   */
/* keep the two in step.                                               */
/* ------------------------------------------------------------------ */

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// /products/<name-slug>-<first 8 chars of id>. Several products share a name
// (colour variants), so the id prefix keeps every URL unique.
export function productPath(product) {
  if (!product) return "/collections/all";
  const id = String(product.id || product._id || "");
  const shortId = UUID_RE.test(id) ? id.slice(0, 8) : id;
  const name = slugify(product.name) || "product";
  return `/products/${name}-${encodeURIComponent(shortId)}`;
}

// The id part of a /products/<key> URL: a full id (old links) or the short id.
export function productKeyFromParam(param) {
  const value = decodeURIComponent(String(param || "")).trim();
  if (!value) return "";
  if (UUID_RE.test(value)) return value.toLowerCase();
  const match = value.match(/-([0-9a-f]{8})$/i) || value.match(/^([0-9a-f]{8})$/i);
  return match ? match[1].toLowerCase() : value;
}

export function productMatchesKey(product, key) {
  if (!product || !key) return false;
  const id = String(product.id || product._id || "").toLowerCase();
  return id === key || (key.length === 8 && id.startsWith(key));
}

export function findProductByParam(products, param) {
  const key = productKeyFromParam(param);
  if (!key || !Array.isArray(products)) return null;
  return products.find((product) => productMatchesKey(product, key)) || null;
}

export function collectionByCategory(category) {
  return COLLECTIONS.find((item) => item.category === String(category || "").toLowerCase()) || null;
}

export function collectionPath(category) {
  const key = String(category || "").trim().toLowerCase();
  const slug = collectionByCategory(key)?.slug || LEGACY_COLLECTION_KEYS[key] || "all";
  return `/collections/${slug}`;
}

// Route param of /collections/:slug (or a legacy key) → collection entry.
export function collectionFromParam(param) {
  const key = String(param || "").trim().toLowerCase();
  const slug = COLLECTIONS.some((item) => item.slug === key) ? key : LEGACY_COLLECTION_KEYS[key];
  return COLLECTIONS.find((item) => item.slug === slug) || null;
}

export function absoluteUrl(pathOrUrl) {
  const value = String(pathOrUrl || "");
  if (/^https?:\/\//i.test(value)) return value;
  return `${SITE_URL}${value.startsWith("/") ? "" : "/"}${value}`;
}
