import React from "react";
import { Link } from "react-router-dom";
import { buildWhatsAppLink, CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL, INSTAGRAM_URL, WHATSAPP_NUMBER } from "../config/site";
import "./Footer.css";

const storeLinks = [
  { label: "Shop all", to: "/collections/all" },
  { label: "New drops", to: "/collections/all?sort=newest" },
  { label: "Oversized tees", to: "/collections/oversized-t-shirts" },
  { label: "Sweatshirts", to: "/collections/sweatshirts" },
  { label: "Our story", to: "/about" },
];

const quickLinks = [
  { label: "Track your order", to: "/orders" },
  { label: "Contact us", to: "/contact" },
  { label: "Returns & replacements", to: "/terms" },
  { label: "Wishlist", to: "/wishlist" },
];

const legalLinks = [
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Terms of Use", to: "/terms" },
];

function Footer() {

  return (
    <footer className="ft">
      {/* ── top accent line ── */}
      <div className="ft__accent" />

      <div className="ft__inner">

        {/* ── BRAND COLUMN ── */}
        <div className="ft__brand">
          <p className="ft__brand-kicker">LeosTrend</p>
          <h2 className="ft__headline">
            Dress&nbsp;sharp.<br />Live&nbsp;premium.
          </h2>
          <p className="ft__desc">
            Elevated everyday clothing with premium fabrics,
            cleaner silhouettes, and a refined streetwear point of view.
          </p>
          <div className="ft__contact">
            <a href={`tel:${CONTACT_PHONE_TEL}`}>{CONTACT_PHONE_DISPLAY}</a>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </div>
        </div>

        {/* ── NAV COLUMNS ── */}
        <nav className="ft__nav-col">
          <h3 className="ft__nav-title">Shop</h3>
          <ul>
            {storeLinks.map(l => (
              <li key={l.label}><Link to={l.to}>{l.label}</Link></li>
            ))}
          </ul>
        </nav>

        <nav className="ft__nav-col">
          <h3 className="ft__nav-title">Help</h3>
          <ul>
            {quickLinks.map(l => (
              <li key={l.label}><Link to={l.to}>{l.label}</Link></li>
            ))}
          </ul>
        </nav>

        {/* ── DROP ALERTS ──
            The old email form did not save anything (no newsletter backend),
            so it is replaced by WhatsApp / Instagram links from config/site.js. */}
        <div className="ft__newsletter">
          <h3 className="ft__nav-title">Drop alerts</h3>
          <p className="ft__nl-text">
            First access to drops, restocks &amp; limited releases.
          </p>
          {WHATSAPP_NUMBER || INSTAGRAM_URL ? (
            <div className="ft__nl-form">
              {WHATSAPP_NUMBER && (
                <a className="ft__nl-btn ft__nl-link" href={buildWhatsAppLink("Hi LeosTrend, please add me to drop alerts.")} target="_blank" rel="noopener noreferrer">
                  Get alerts on WhatsApp
                </a>
              )}
              {INSTAGRAM_URL && (
                <a className="ft__nl-btn ft__nl-link" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                  Follow on Instagram
                </a>
              )}
            </div>
          ) : (
            <Link className="ft__nl-btn ft__nl-link" to="/collections/all?sort=newest">See the latest drop</Link>
          )}
        </div>

      </div>

      {/* ── BOTTOM BAR ── */}
      <div className="ft__bottom">
        <p className="ft__copy">© 2026 LeosTrend — All rights reserved.</p>
        <div className="ft__legal">
          {legalLinks.map((l, i) => (
            <React.Fragment key={l.label}>
              {i > 0 && <span className="ft__legal-sep" />}
              <Link to={l.to}>{l.label}</Link>
            </React.Fragment>
          ))}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
