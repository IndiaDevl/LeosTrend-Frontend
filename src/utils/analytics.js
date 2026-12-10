// Google Analytics 4 + Meta Pixel.
//
// Off until you add the IDs at build time (frontend .env, or the build
// environment):
//   VITE_GA_ID=G-XXXXXXXXXX          (GA4 > Admin > Data streams > Web)
//   VITE_META_PIXEL_ID=123456789012  (Meta Events Manager > Data sources)
// With neither set, nothing is loaded and every track* call is a no-op.
//
// Scripts load after the first interaction (tap, key, scroll) or once the
// browser is idle after page load, so they never block rendering. Events
// fired earlier are queued and sent once the scripts are in.
//
// Events: page_view (each route change), view_item, add_to_cart,
// begin_checkout, purchase, and contact (WhatsApp / Instagram taps).

const GA_ID = String(import.meta.env.VITE_GA_ID || "").trim();
const PIXEL_ID = String(import.meta.env.VITE_META_PIXEL_ID || "").trim();
const CURRENCY = "INR";

export const analyticsEnabled = Boolean(GA_ID || PIXEL_ID);

let loaded = false;
let started = false;
const queue = [];

function loadScript(src) {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

function loadTrackers() {
  if (loaded) return;
  loaded = true;

  if (GA_ID) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    // Page views are sent by trackPageView on every route change.
    window.gtag("config", GA_ID, { send_page_view: false });
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`);
  }

  if (PIXEL_ID && !window.fbq) {
    const fbq = function fbq(...args) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    };
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = fbq;
    loadScript("https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", PIXEL_ID);
  }

  queue.splice(0).forEach((fn) => fn());
}

export function initAnalytics() {
  if (!analyticsEnabled || started || typeof window === "undefined") return;
  started = true;

  const events = ["pointerdown", "keydown", "scroll", "touchstart"];
  let idleHandle = 0;
  const start = () => {
    events.forEach((name) => window.removeEventListener(name, start));
    if (idleHandle && window.cancelIdleCallback) window.cancelIdleCallback(idleHandle);
    loadTrackers();
  };
  events.forEach((name) => window.addEventListener(name, start, { once: true, passive: true }));

  const scheduleIdle = () => {
    if (window.requestIdleCallback) idleHandle = window.requestIdleCallback(start, { timeout: 5000 });
    else setTimeout(start, 3500);
  };
  if (document.readyState === "complete") scheduleIdle();
  else window.addEventListener("load", scheduleIdle, { once: true });
}

function run(fn) {
  if (!analyticsEnabled) return;
  if (loaded) fn();
  else queue.push(fn);
}

const gtagEvent = (name, params) => GA_ID && window.gtag && window.gtag("event", name, params);
const pixelEvent = (name, params) => PIXEL_ID && window.fbq && window.fbq("track", name, params);

const productId = (product) => String(product?.id || product?._id || "");

function gaItem(product, { size, quantity = 1 } = {}) {
  return {
    item_id: productId(product),
    item_name: product?.name,
    item_brand: "LeosTrend",
    item_category: product?.category,
    item_variant: [product?.color || (Array.isArray(product?.colors) && product.colors.length === 1 ? product.colors[0] : ""), size].filter(Boolean).join(" / ") || undefined,
    price: Number(product?.price) || 0,
    quantity: Number(quantity) || 1,
  };
}

export function trackPageView(path) {
  run(() => {
    gtagEvent("page_view", { page_path: path, page_location: window.location.href, page_title: document.title });
    pixelEvent("PageView");
  });
}

export function trackViewItem(product) {
  if (!product) return;
  run(() => {
    const value = Number(product.price) || 0;
    gtagEvent("view_item", { currency: CURRENCY, value, items: [gaItem(product)] });
    pixelEvent("ViewContent", { content_ids: [productId(product)], content_name: product.name, content_type: "product", value, currency: CURRENCY });
  });
}

export function trackAddToCart(product, size, quantity = 1) {
  if (!product) return;
  run(() => {
    const qty = Math.max(1, Number(quantity) || 1);
    const value = (Number(product.price) || 0) * qty;
    gtagEvent("add_to_cart", { currency: CURRENCY, value, items: [gaItem(product, { size, quantity: qty })] });
    pixelEvent("AddToCart", { content_ids: [productId(product)], content_name: product.name, content_type: "product", value, currency: CURRENCY });
  });
}

export function trackBeginCheckout(cart, value) {
  if (!Array.isArray(cart) || cart.length === 0) return;
  run(() => {
    gtagEvent("begin_checkout", {
      currency: CURRENCY,
      value: Number(value) || 0,
      items: cart.map((item) => gaItem(item, { size: item.size, quantity: item.quantity })),
    });
    pixelEvent("InitiateCheckout", {
      content_ids: cart.map(productId),
      num_items: cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0),
      value: Number(value) || 0,
      currency: CURRENCY,
    });
  });
}

// Fires once per order, even if the success page is reloaded.
export function trackPurchase({ transactionId, value, shipping, items = [] }) {
  if (!transactionId) return;
  const key = `lt_purchase_tracked_${transactionId}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    /* private mode: track anyway */
  }
  run(() => {
    gtagEvent("purchase", {
      transaction_id: String(transactionId),
      currency: CURRENCY,
      value: Number(value) || 0,
      shipping: Number(shipping) || 0,
      items: items.map((item) => gaItem(item, { size: item.size, quantity: item.quantity })),
    });
    pixelEvent("Purchase", {
      content_ids: items.map(productId),
      content_type: "product",
      num_items: items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0),
      value: Number(value) || 0,
      currency: CURRENCY,
    });
  });
}

// channel: "whatsapp" | "instagram"
export function trackContact(channel) {
  run(() => {
    gtagEvent("contact", { method: channel });
    pixelEvent("Contact", { content_name: channel });
  });
}
