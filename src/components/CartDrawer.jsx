import { Link } from "react-router-dom";
import Dialog from "./ui/Dialog";
import { getOptimizedImageUrl } from "../utils/api";
import "./CartDrawer.css";

/**
 * Slide-in cart. Reads the same cart state and helpers as the /cart page,
 * so totals, BOGO and checkout behave exactly as before.
 */
export default function CartDrawer({
  open,
  onClose,
  cart = [],
  subtotal = 0,
  itemsCount = 0,
  isBogoOfferActive = false,
  onIncrease,
  onDecrease,
  onRemove,
}) {
  const isEmpty = cart.length === 0;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      variant="drawer"
      title={`Your cart (${itemsCount})`}
      className="cart-drawer"
      footer={
        isEmpty ? null : (
          <div className="cd-foot">
            <div className="cd-subtotal">
              <span>Subtotal</span>
              <strong>₹{Number(subtotal || 0).toLocaleString("en-IN")}</strong>
            </div>
            <p className="cd-note">
              {isBogoOfferActive ? "Offer applied in subtotal. " : ""}
              Delivery is free for 1 item, ₹50 for 2 or more. Final total shown at checkout.
            </p>
            <Link to="/checkout" className="cd-btn cd-btn-primary" onClick={onClose}>
              Checkout
            </Link>
            <Link to="/cart" className="cd-btn cd-btn-ghost" onClick={onClose}>
              View full cart
            </Link>
          </div>
        )
      }
    >
      {isEmpty ? (
        <div className="cd-empty">
          <p className="cd-empty-title">Your cart is empty</p>
          <p className="cd-empty-text">Oversized tees and sweatshirts are waiting.</p>
          <Link to="/collection/all" className="cd-btn cd-btn-primary" onClick={onClose}>
            Shop all
          </Link>
        </div>
      ) : (
        <ul className="cd-list">
          {cart.map((item) => (
            <li key={item.cartKey} className="cd-item">
              <Link
                to={`/product/${encodeURIComponent(item.id)}`}
                className="cd-thumb"
                onClick={onClose}
                tabIndex={-1}
                aria-hidden="true"
              >
                <img
                  src={getOptimizedImageUrl(item.image, { width: 160, height: 200 })}
                  alt=""
                  width="80"
                  height="100"
                  loading="lazy"
                  decoding="async"
                />
              </Link>
              <div className="cd-info">
                <Link to={`/product/${encodeURIComponent(item.id)}`} className="cd-name" onClick={onClose}>
                  {item.name}
                </Link>
                <span className="cd-meta">Size {item.size} · ₹{item.price}</span>
                <div className="cd-row">
                  <div className="cd-qty" role="group" aria-label={`Quantity for ${item.name}`}>
                    <button type="button" onClick={() => onDecrease?.(item.cartKey)} aria-label="Decrease quantity">−</button>
                    <span aria-live="polite">{item.quantity}</span>
                    <button type="button" onClick={() => onIncrease?.(item.cartKey)} aria-label="Increase quantity">+</button>
                  </div>
                  <button type="button" className="cd-remove" onClick={() => onRemove?.(item.cartKey)}>
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}
