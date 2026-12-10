import { Link } from "react-router-dom";
import Seo from "../seo/Seo";
import "./NotFound.css";

// Shown for unknown URLs. The server also answers these with HTTP 404
// (backend lib/seo.js); the noindex tag is the fallback if it ever does not.
export default function NotFound({ title = "Page not found", message }) {
  return (
    <section className="nf site-container" aria-labelledby="nf-title">
      <Seo title={`${title} | LeosTrend`} description="This page doesn't exist. Browse LeosTrend oversized tees and sweatshirts." noindex />
      <p className="nf-code" aria-hidden="true">404</p>
      <h1 id="nf-title" className="nf-title">{title}</h1>
      <p className="nf-text">
        {message || "The link may be old or mistyped. The drop is still here, though."}
      </p>
      <div className="nf-actions">
        <Link to="/collections/all" className="nf-btn nf-btn-primary">Shop all products</Link>
        <Link to="/" className="nf-btn">Back to home</Link>
      </div>
      <ul className="nf-links" aria-label="Popular pages">
        <li><Link to="/collections/oversized-t-shirts">Oversized t-shirts</Link></li>
        <li><Link to="/collections/sweatshirts">Sweatshirts</Link></li>
        <li><Link to="/orders">Track your order</Link></li>
        <li><Link to="/contact">Contact us</Link></li>
      </ul>
    </section>
  );
}
