import { isSoldOut, stockLeft } from "../utils/productStatus";
import "./ProductBadges.css";

// Black/white status labels shown on top of a product photo.
// `discount` (a number) adds an "X% OFF" label when the product is not sold out.
export default function ProductBadges({ product, isNew = false, discount = 0 }) {
  const soldOut = isSoldOut(product);
  const left = stockLeft(product);

  if (!soldOut && !left && !isNew && !discount) return null;

  return (
    <span className="pb-stack">
      {soldOut ? (
        <span className="pb-badge pb-soldout">Sold out</span>
      ) : (
        <>
          {isNew && <span className="pb-badge pb-new">New</span>}
          {discount > 0 && <span className="pb-badge pb-new">{discount}% off</span>}
          {left && <span className="pb-badge pb-low">Only {left} left</span>}
        </>
      )}
    </span>
  );
}
