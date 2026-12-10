// Single source of truth for SEO copy and URLs.
// Pure data + small helpers (no JSX, no CSS) so it can be imported by the app
// AND by vite.config.js, which writes it to dist/seo-data.json for the server
// to use when it renders <head> tags and the crawlable HTML snapshot.

export const SITE_URL = "https://leostrend.com";
export const BRAND_NAME = "LeosTrend";
export const DEFAULT_OG_IMAGE =
  "https://res.cloudinary.com/dzb32pohu/image/upload/f_jpg,q_auto,c_fill,g_auto,w_1200,h_630/v1796897060/leostrend/site/hero-1.png";
export const LOGO_URL = `${SITE_URL}/icons/logo-600.png`;

export const DEFAULT_TITLE = "Oversized T-Shirts & Sweatshirts in India | LeosTrend";
export const DEFAULT_DESCRIPTION =
  "Shop LeosTrend oversized t-shirts in 100% cotton and graphic cotton-fleece sweatshirts. Sizes S–XL, dispatched in 24–48 hours across India.";

// Public collection URLs (/collections/<slug>) mapped to the internal product
// category stored in the database. Collections with no products are served
// with noindex and left out of the sitemap until stock arrives.
//   intro: one line under the H1
//   body:  100–200 words shown below the products (fabric, fit, styling, care)
//   faq:   shown on the page and as FAQPage JSON-LD
const SHIPPING_FAQ = {
  "q": "How much is shipping and how fast is dispatch?",
  "a": "Shipping is free when you order 1 item; 2 or more items have a flat ₹50 delivery charge. Orders are dispatched within 24–48 hours, and delivery time after that depends on your PIN code."
};

export const COLLECTIONS = [
  {
    slug: "all",
    category: "all",
    label: "All products",
    title: "Shop Oversized Tees & Graphic Sweatshirts | LeosTrend",
    description:
      "Browse every LeosTrend piece: 100% cotton oversized t-shirts and cotton-fleece graphic sweatshirts in sizes S–XL. Filter by size and price.",
    intro: "Every LeosTrend piece in one place: oversized tees and sweatshirts, newest drops first.",
    body: [
      "LeosTrend makes two kinds of everyday streetwear: oversized t-shirts in 100% cotton, and relaxed-fit sweatshirts in cotton fleece with a soft brushed interior. Both come in sizes S to XL and carry bold graphic prints, from slogans to motorsport-inspired artwork. New designs are added with each drop.",
      "Use the filters to narrow the list by size, price or stock, or sort by newest to see the latest drop first. Every product page has a size guide with chest measurements, so you can check the fit before you order.",
      "Checkout is handled by Razorpay with UPI, cards and wallets, and orders leave us within 24–48 hours.",
    ],
    faq: [
      SHIPPING_FAQ,
      {
        q: "Which payment methods can I use?",
        a: "Checkout is handled securely by Razorpay. You can pay with UPI, debit or credit card, or a wallet. Cash on delivery is not available at the moment.",
      },
      {
        q: "Can I return or exchange a product?",
        a: "All sales are final. If your order arrives damaged or defective, contact us and we will replace it.",
      },
    ],
  },
  {
    slug: "oversized-t-shirts",
    category: "oversized",
    label: "Oversized T-Shirts",
    title: "Oversized T-Shirts in 100% Cotton | LeosTrend",
    description:
      "Shop LeosTrend oversized t-shirts: 100% cotton, dropped shoulders and a relaxed streetwear fit with bold graphic prints. Sizes S–XL.",
    intro: "Roomy oversized tees with dropped shoulders and bold graphic prints. For a closer fit, choose one size down.",
    body: [
      "LeosTrend oversized t-shirts are cut roomy on purpose: dropped shoulders and a wider body give the relaxed streetwear shape that oversized tees are known for. Every tee is made from heavy 100% cotton, so it drapes loosely instead of clinging.",
      "Fit: order your usual size for the intended oversized look, or go one size down if you prefer a closer fit. Sizes run from S to XL, and the size guide on each product page lists the chest measurement for every size.",
      "Styling: an oversized tee works with straight or wide-leg jeans, cargos or joggers and clean sneakers. For a neater line, tuck just the front hem into your waistband, or layer an open shirt or jacket over the top.",
      "Care: machine wash cold with the tee turned inside out, and don't iron directly on the print. That keeps the graphic looking sharp for longer.",
    ],
    faq: [
      {
        q: "What size oversized t-shirt should I order?",
        a: "Order your usual size for the relaxed oversized fit. If you prefer a closer fit, choose one size down. The size guide on each product page lists the chest measurement for every size from S to XL.",
      },
      {
        q: "What fabric are the oversized tees made from?",
        a: "They are made from heavy 100% cotton.",
      },
      {
        q: "How do I wash an oversized graphic tee?",
        a: "Machine wash cold with the tee inside out, and don't iron directly on the print.",
      },
      SHIPPING_FAQ,
    ],
  },
  {
    slug: "sweatshirts",
    category: "sweatshirts",
    label: "Sweatshirts",
    title: "Graphic Sweatshirts in Cotton Fleece | LeosTrend",
    description:
      "Shop LeosTrend graphic sweatshirts: cotton fleece with a soft brushed interior, relaxed fit and bold motorsport and street prints. Sizes S–XL.",
    intro: "Crew-neck sweatshirts with bold street and motorsport-inspired graphics.",
    body: [
      "LeosTrend sweatshirts are made from heavyweight cotton fleece with a soft brushed interior, so they feel warm and comfortable from the first wear. The cut is relaxed rather than oversized: roomy through the body without swamping you.",
      "Fit: choose your usual size for the relaxed fit, or size up if you want more room to layer a tee or hoodie underneath. Sizes run from S to XL; check the size guide on each product page for chest measurements.",
      "Styling: wear one on its own with jeans or cargos, over a plain tee with the hem showing, or under an open jacket when it gets colder. The bold front prints do the talking, so keep the rest of the outfit simple.",
      "Care: machine wash cold with the sweatshirt turned inside out, and don't iron directly on the print.",
    ],
    faq: [
      {
        q: "How do LeosTrend sweatshirts fit?",
        a: "They have a relaxed fit. Order your usual size, or size up if you want extra room for layering. The size guide on each product page lists chest measurements for S to XL.",
      },
      {
        q: "What fabric are the sweatshirts made from?",
        a: "Heavyweight cotton fleece with a soft brushed interior.",
      },
      {
        q: "How should I wash my sweatshirt?",
        a: "Machine wash cold with the sweatshirt inside out, and don't iron directly on the print.",
      },
      SHIPPING_FAQ,
    ],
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
    title: "Our Story – Indian Streetwear Label | LeosTrend",
    description:
      "The story behind LeosTrend: an Indian streetwear label making 100% cotton oversized tees and cotton-fleece sweatshirts with bold graphic prints.",
    h1: "Our story",
    text: "LeosTrend blends spirituality with contemporary streetwear. We make oversized t-shirts in 100% cotton and relaxed cotton-fleece sweatshirts with bold graphic prints, and every order is packed and dispatched by our own team within 24–48 hours.",
  },
  "/contact": {
    title: "Contact LeosTrend – Orders, Sizing & Support",
    description:
      "Need help with sizing, an order or a damaged item? Contact the LeosTrend team on WhatsApp, by email or by phone.",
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

// Blog posts. Set draft: false (and a date, YYYY-MM-DD) to publish one: it then
// gets indexed and listed in the sitemap. Drafts show a DRAFT badge and are
// noindex. sections: [{ heading, paragraphs: [] }].
export const BLOG_POSTS = [
  {
    slug: "how-to-style-oversized-t-shirts",
    title: "How to Style Oversized T-Shirts",
    description: "Simple ways to wear an oversized t-shirt: what to pair it with, how to tuck it and how to pick the right size.",
    draft: true,
    date: null,
    sections: [
      {
        heading: "Start with the right size",
        paragraphs: [
          "An oversized tee is meant to look relaxed, not borrowed. Order your usual size for the intended loose fit, or one size down if you want it a little closer to the body. Check the chest measurement in the size guide before you order.",
        ],
      },
      {
        heading: "Balance the volume",
        paragraphs: [
          "A roomy top looks best with a bottom that has some shape of its own: straight or wide-leg jeans, cargos or tapered joggers. Very skinny jeans can make the tee look bigger than it is.",
        ],
      },
      {
        heading: "Try a front tuck",
        paragraphs: [
          "Tucking just the front of the hem into your waistband shows the line of your trousers and keeps the outfit from looking shapeless, while the back stays loose.",
        ],
      },
      {
        heading: "Layer it",
        paragraphs: [
          "Wear an open overshirt or a light jacket over the top when it gets cooler. Let the graphic be the focus and keep the layers plain.",
        ],
      },
    ],
  },
  {
    slug: "meaning-behind-our-spiritual-designs",
    title: "The Meaning Behind Our Spiritual Designs",
    description: "The ideas and symbols behind LeosTrend's spiritual-modern streetwear designs.",
    draft: true,
    date: null,
    sections: [
      {
        heading: "Draft: to be written by the LeosTrend team",
        paragraphs: [
          "This post should explain, in your own words, which symbols and ideas inspire the spiritual designs, what each one means to you, and how you turn them into a streetwear print.",
          "Suggested outline: why spirituality is part of the brand; two or three designs and the story behind each; how you keep the designs respectful; where to find them in the shop.",
        ],
      },
    ],
  },
  {
    slug: "oversized-vs-regular-fit-size-guide",
    title: "Oversized vs Regular Fit: A Size Guide",
    description: "What makes an oversized t-shirt different from a regular fit, and how to choose your size.",
    draft: true,
    date: null,
    sections: [
      {
        heading: "What is the difference?",
        paragraphs: [
          "A regular-fit tee follows the shape of your body, with the shoulder seam sitting on your shoulder. An oversized tee is cut wider through the body, and the shoulder seam drops below the shoulder, which gives the relaxed streetwear shape.",
        ],
      },
      {
        heading: "How to choose your size",
        paragraphs: [
          "For the intended oversized look, order the size you normally wear. If you want something closer to a regular fit, go one size down. Compare the chest measurement in the size guide with a tee you already own and like.",
        ],
      },
      {
        heading: "Sweatshirts",
        paragraphs: [
          "LeosTrend sweatshirts have a relaxed fit rather than an oversized one. Take your usual size, or size up if you want room to layer underneath.",
        ],
      },
    ],
  },
];

export const BLOG_PAGE = {
  title: "Blog – Style Guides & Stories | LeosTrend",
  description: "Style guides, size advice and the stories behind LeosTrend designs.",
  h1: "The LeosTrend blog",
  intro: "Style guides, size advice and the stories behind our designs.",
};

export const blogPostPath = (post) => `/blog/${post.slug}`;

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
