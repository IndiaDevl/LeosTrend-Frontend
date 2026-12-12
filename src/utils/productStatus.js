// Shared rules for the NEW / SOLD OUT / "Only X left" labels on the storefront.
// Nothing here is invented: every label comes from the product's real stock or added date.

export const LOW_STOCK_LIMIT = 4; // show "Only X left" at 4 or fewer
export const NEW_DAYS = 30; // a product counts as new for 30 days after it was added
export const NEW_MAX = 6; // at most the 6 newest products get the NEW badge

const addedAt = (product) => Date.parse(product?.createdAt || product?.created_at || "") || 0;

export function isSoldOut(product) {
  return typeof product?.stock === "number" && product.stock <= 0;
}

export function stockLeft(product) {
  if (typeof product?.stock !== "number" || product.stock <= 0) return null;
  return product.stock <= LOW_STOCK_LIMIT ? product.stock : null;
}

// IDs of the newest products (added within NEW_DAYS), at most NEW_MAX of them.
export function getNewProductIds(products = []) {
  const cutoff = Date.now() - NEW_DAYS * 24 * 60 * 60 * 1000;
  return new Set(
    [...products]
      .filter((product) => addedAt(product) >= cutoff && !isSoldOut(product))
      .sort((a, b) => addedAt(b) - addedAt(a))
      .slice(0, NEW_MAX)
      .map((product) => String(product.id ?? product._id))
  );
}

// Keep the current order but move sold-out products to the end.
export function soldOutLast(products = []) {
  const available = [];
  const soldOut = [];
  products.forEach((product) => (isSoldOut(product) ? soldOut : available).push(product));
  return available.concat(soldOut);
}
