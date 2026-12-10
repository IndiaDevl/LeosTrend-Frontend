import React from "react";
import { Link, NavLink } from "react-router-dom";
import { FiSearch, FiHeart, FiShoppingBag, FiUser } from "react-icons/fi";
import Logo from "./Logo";

// Centre navigation. "New Drops" shows everything sorted newest-first.
const NAV_LINKS = [
  { to: "/collection/all", label: "Shop", end: true },
  { to: "/collection/all?sort=newest", label: "New Drops" },
  { to: "/collection/oversized", label: "Oversized" },
  { to: "/collection/graphic", label: "Graphic" },
  { to: "/collection/sweatshirts", label: "Sweatshirts" },
  { to: "/about", label: "Our Story" },
];

const formatCount = (count) => (count > 99 ? "99+" : String(count));

export default function DesktopNavbar({
  cartItemsCount,
  badgePulse,
  openCartPage,
  openSearchOverlay,
  wishlistCount,
  openWishlistPage,
}) {
  return (
    <div className="desktop-navbar site-container">
      <Link to="/" className="desktop-brand" aria-label="LeosTrend home">
        <Logo height={20} />
      </Link>

      <nav className="desktop-nav-links" aria-label="Main">
        {NAV_LINKS.map((link) => (
          <NavLink
            key={link.label}
            to={link.to}
            end={link.end}
            className={({ isActive }) => (isActive && !link.to.includes("?") ? "is-active" : undefined)}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="desktop-nav-right">
        <button type="button" className="nav-icon-btn" aria-label="Search products" onClick={openSearchOverlay}>
          <FiSearch aria-hidden="true" />
        </button>

        <button
          type="button"
          className="nav-icon-btn"
          onClick={openWishlistPage}
          aria-label={`Wishlist, ${wishlistCount} item${wishlistCount === 1 ? "" : "s"}`}
        >
          <FiHeart aria-hidden="true" />
          {wishlistCount > 0 && <span className="nav-count">{formatCount(wishlistCount)}</span>}
        </button>

        {/* No customer accounts yet: "Account" shows the customer's orders. */}
        <Link to="/orders" className="nav-icon-btn" aria-label="My orders">
          <FiUser aria-hidden="true" />
        </Link>

        <button
          type="button"
          className="nav-icon-btn nav-cart-btn"
          onClick={openCartPage}
          aria-label={`Cart, ${cartItemsCount} item${cartItemsCount === 1 ? "" : "s"}`}
        >
          <FiShoppingBag aria-hidden="true" />
          <span className={`nav-count${badgePulse ? " badge-pulse" : ""}`}>{formatCount(cartItemsCount)}</span>
        </button>
      </div>
    </div>
  );
}
