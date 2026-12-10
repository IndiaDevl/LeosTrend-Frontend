import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { getOptimizedImageUrl, getProductReviewsApiUrl } from "../../utils/api";
import { buildWhatsAppLink, INSTAGRAM_URL, WHATSAPP_NUMBER } from "../../config/site";
import "./HomeSections.css";

/* ------------------------------------------------------------------ */
/* Marquee: pausable, pauses on hover/focus, static for reduced motion */
/* ------------------------------------------------------------------ */
const MARQUEE_ITEMS = [
  "Free shipping on 1 item",
  "Secure Razorpay checkout",
  "Dispatch in 24–48 hrs",
  "Replacement if damaged on delivery",
  "Oversized fits",
  "Ships across India",
];

export function Marquee() {
  const [paused, setPaused] = useState(false);
  return (
    <section className={`hs-marquee${paused ? " is-paused" : ""}`} aria-label="Store highlights">
      <ul className="visually-hidden">
        {MARQUEE_ITEMS.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <div className="hs-marquee-viewport" aria-hidden="true">
        <div className="hs-marquee-track">
          {[0, 1].map((copy) => (
            <span className="hs-marquee-group" key={copy}>
              {MARQUEE_ITEMS.map((item) => (
                <span className="hs-marquee-item" key={`${copy}-${item}`}>{item}</span>
              ))}
            </span>
          ))}
        </div>
      </div>
      <button
        type="button"
        className="hs-marquee-toggle"
        onClick={() => setPaused((value) => !value)}
        aria-pressed={paused}
        aria-label={paused ? "Play scrolling highlights" : "Pause scrolling highlights"}
      >
        {paused ? (
          <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M4 2l10 6-10 6z" fill="currentColor" /></svg>
        ) : (
          <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" fill="currentColor" /></svg>
        )}
      </button>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Section header                                                      */
/* ------------------------------------------------------------------ */
function SectionHead({ kicker, title, intro, id, action }) {
  return (
    <div className="hs-head">
      <div>
        {kicker && <p className="hs-kicker">{kicker}</p>}
        <h2 className="hs-title" id={id}>{title}</h2>
        {intro && <p className="hs-intro">{intro}</p>}
      </div>
      {action}
    </div>
  );
}

const uniqueByName = (list) => {
  const seen = new Set();
  return list.filter((item) => {
    const key = String(item.name || "").trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

/* ------------------------------------------------------------------ */
/* New Drops / Trending tabs                                           */
/* "Trending" = products the admin marked as trending. There is no      */
/* sales data on the storefront, so it is not labelled "Best Sellers".  */
/* ------------------------------------------------------------------ */
export function ProductTabs({ products = [], loading = false, onQuickView }) {
  const newDrops = useMemo(() => {
    const addedAt = (p) => Date.parse(p.createdAt || p.created_at || "") || 0;
    return uniqueByName([...products].sort((a, b) => addedAt(b) - addedAt(a))).slice(0, 8);
  }, [products]);

  const trending = useMemo(() => {
    const flagged = products
      .filter((p) => p.isTrending)
      .sort((a, b) => (Number(a.trendingPosition) || 99) - (Number(b.trendingPosition) || 99));
    return uniqueByName(flagged).slice(0, 8);
  }, [products]);

  const tabs = [
    { key: "new", label: "New Drops", items: newDrops, href: "/collection/all?sort=newest" },
    ...(trending.length > 0 ? [{ key: "trending", label: "Trending", items: trending, href: "/collection/all" }] : []),
  ];
  const [active, setActive] = useState("new");
  const current = tabs.find((tab) => tab.key === active) || tabs[0];

  return (
    <section className="hs-section site-container" aria-labelledby="hs-products-title">
      <SectionHead
        kicker="Just landed"
        title="Fresh from the studio"
        id="hs-products-title"
        action={<Link className="hs-link" to={current.href}>View all</Link>}
      />
      {tabs.length > 1 && (
        <div className="hs-tabs" role="tablist" aria-label="Product lists">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              id={`hs-tab-${tab.key}`}
              aria-selected={tab.key === current.key}
              aria-controls={`hs-panel-${tab.key}`}
              tabIndex={tab.key === current.key ? 0 : -1}
              className={`hs-tab${tab.key === current.key ? " is-active" : ""}`}
              onClick={() => setActive(tab.key)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
                const index = tabs.findIndex((t) => t.key === current.key);
                const next = tabs[(index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
                setActive(next.key);
                document.getElementById(`hs-tab-${next.key}`)?.focus();
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}
      <div
        role={tabs.length > 1 ? "tabpanel" : undefined}
        id={`hs-panel-${current.key}`}
        aria-labelledby={tabs.length > 1 ? `hs-tab-${current.key}` : undefined}
      >
      <ul className="hs-grid">
        {loading && current.items.length === 0
          ? Array.from({ length: 4 }).map((_, i) => (
            <li key={i} className="hs-card hs-card-skel" aria-hidden="true">
              <span className="hs-card-media skel" />
              <span className="skel hs-skel-line" />
              <span className="skel hs-skel-line hs-skel-short" />
            </li>
          ))
          : current.items.map((product) => (
            <li key={product.id} className="hs-card">
              <Link to={`/product/${encodeURIComponent(product.id)}`} className="hs-card-link">
                <span className="hs-card-media">
                  <img
                    src={getOptimizedImageUrl(product.image, { width: 480, height: 600 })}
                    srcSet={`${getOptimizedImageUrl(product.image, { width: 320, height: 400 })} 320w, ${getOptimizedImageUrl(product.image, { width: 480, height: 600 })} 480w, ${getOptimizedImageUrl(product.image, { width: 720, height: 900 })} 720w`}
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    alt={product.name}
                    width="480"
                    height="600"
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className="hs-card-cat">{product.category}</span>
                <span className="hs-card-name">{product.name}</span>
                <span className="hs-card-price">₹{product.price}</span>
              </Link>
              {onQuickView && (
                <button type="button" className="hs-card-quick" onClick={() => onQuickView(product)}>
                  Quick view<span className="visually-hidden">: {product.name}</span>
                </button>
              )}
            </li>
          ))}
      </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Spiritual highlight                                                 */
/* ------------------------------------------------------------------ */
export function SpiritualHighlight({ image }) {
  return (
    <section className="hs-section site-container" aria-labelledby="hs-spirit-title">
      <div className="hs-spirit">
        {image && (
          <div className="hs-spirit-media">
            <img
              src={getOptimizedImageUrl(image, { width: 900, height: 1100 })}
              alt="LeosTrend graphic design printed on a black garment"
              width="900"
              height="1100"
              loading="lazy"
              decoding="async"
            />
          </div>
        )}
        <div className="hs-spirit-copy">
          <p className="hs-kicker hs-kicker-invert">Sacred designs · Modern wear</p>
          <h2 className="hs-title hs-title-invert" id="hs-spirit-title">Wear what you believe in</h2>
          <p>
            Symbols that mean something deserve more than a cheap print. LeosTrend puts bold graphics and
            spiritual motifs on clean black and white streetwear, cut oversized for everyday wear.
          </p>
          <div className="hs-actions">
            <Link className="hs-btn hs-btn-light" to="/collection/all">Shop the collection</Link>
            <Link className="hs-btn hs-btn-outline-light" to="/about">Read our story</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Reviews: only real, approved reviews from the API. Nothing invented. */
/* ------------------------------------------------------------------ */
export function RealReviews({ products = [] }) {
  const [reviews, setReviews] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const reviewed = useMemo(
    () => products.filter((p) => Number(p.reviewCount) > 0).slice(0, 4),
    [products]
  );
  const reviewedKey = reviewed.map((p) => p.id).join(",");

  useEffect(() => {
    let cancelled = false;
    if (reviewed.length === 0) {
      setReviews([]);
      setLoaded(true);
      return undefined;
    }
    Promise.all(
      reviewed.map((product) =>
        axios
          .get(getProductReviewsApiUrl(product.id), { params: { page: 1, limit: 3 } })
          .then((res) => (Array.isArray(res.data?.reviews) ? res.data.reviews : []).map((r) => ({ ...r, productName: product.name, productId: product.id })))
          .catch(() => [])
      )
    ).then((lists) => {
      if (cancelled) return;
      const all = lists.flat().filter((r) => r && r.comment);
      all.sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0));
      setReviews(all.slice(0, 6));
      setLoaded(true);
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reviewedKey]);

  return (
    <section className="hs-section site-container" aria-labelledby="hs-reviews-title">
      <SectionHead kicker="From customers" title="Reviews" id="hs-reviews-title" />
      {loaded && reviews.length === 0 ? (
        <div className="hs-empty">
          <p className="hs-empty-title">No reviews yet</p>
          <p>Bought something from us? Leave a review on the product page. It will show up here.</p>
          <Link className="hs-btn hs-btn-dark" to="/orders">Find your order</Link>
        </div>
      ) : (
        <ul className="hs-reviews">
          {reviews.map((review) => {
            const rating = Math.max(0, Math.min(5, Math.trunc(Number(review.rating) || 0)));
            return (
              <li key={review.id} className="hs-review">
                <p className="hs-review-stars" aria-label={`${rating} out of 5 stars`}>
                  <span aria-hidden="true">{"★".repeat(rating)}{"☆".repeat(5 - rating)}</span>
                </p>
                {review.title && <p className="hs-review-title">{review.title}</p>}
                <p className="hs-review-text">{review.comment}</p>
                <p className="hs-review-meta">
                  {review.customerName}
                  {review.isVerifiedBuyer && <span className="hs-review-badge">Verified buyer</span>}
                  <span> · on </span>
                  <Link to={`/product/${encodeURIComponent(review.productId)}`}>{review.productName}</Link>
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Instagram: placeholder grid built from catalogue photos.            */
/* TODO(owner): set VITE_INSTAGRAM_URL; swap for real posts if wanted.  */
/* ------------------------------------------------------------------ */
export function InstagramStrip({ products = [] }) {
  const tiles = useMemo(() => uniqueByName(products).slice(0, 6), [products]);
  if (tiles.length === 0) return null;
  const Wrapper = ({ children, product }) =>
    INSTAGRAM_URL ? (
      <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="hs-insta-tile" aria-label={`${product.name} – view on Instagram (opens in a new tab)`}>
        {children}
      </a>
    ) : (
      <Link to={`/product/${encodeURIComponent(product.id)}`} className="hs-insta-tile" aria-label={product.name}>
        {children}
      </Link>
    );

  return (
    <section className="hs-section site-container" aria-labelledby="hs-insta-title">
      <SectionHead
        kicker="@leostrend"
        title="On the feed"
        id="hs-insta-title"
        action={INSTAGRAM_URL ? (
          <a className="hs-link" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Follow on Instagram</a>
        ) : null}
      />
      <ul className="hs-insta">
        {tiles.map((product) => (
          <li key={product.id}>
            <Wrapper product={product}>
              <img
                src={getOptimizedImageUrl(product.image, { width: 400, height: 400 })}
                alt=""
                width="400"
                height="400"
                loading="lazy"
                decoding="async"
              />
            </Wrapper>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ: answers match the policies on the product, cart and Terms pages */
/* ------------------------------------------------------------------ */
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

export function HomeFAQ() {
  return (
    <section className="hs-section site-container hs-faq-wrap" aria-labelledby="hs-faq-title">
      <SectionHead kicker="Help" title="Frequently asked questions" id="hs-faq-title" />
      <div className="hs-faq">
        {HOME_FAQ.map((item) => (
          <details key={item.q} className="hs-faq-item">
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Stay in touch: WhatsApp / Instagram. No fake email signup: there is  */
/* no newsletter backend yet.                                           */
/* ------------------------------------------------------------------ */
export function StayInTouch() {
  const waLink = buildWhatsAppLink("Hi LeosTrend, please add me to drop alerts.");
  if (!WHATSAPP_NUMBER && !INSTAGRAM_URL) return null;
  return (
    <section className="hs-section site-container" aria-labelledby="hs-touch-title">
      <div className="hs-touch">
        <div>
          <p className="hs-kicker hs-kicker-invert">Drop alerts</p>
          <h2 className="hs-title hs-title-invert" id="hs-touch-title">Be first to new drops</h2>
          <p>Limited pieces sell out. Message us and we will let you know when the next drop lands.</p>
        </div>
        <div className="hs-actions">
          {WHATSAPP_NUMBER && (
            <a className="hs-btn hs-btn-light" href={waLink} target="_blank" rel="noopener noreferrer">Get alerts on WhatsApp</a>
          )}
          {INSTAGRAM_URL && (
            <a className="hs-btn hs-btn-outline-light" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Follow on Instagram</a>
          )}
        </div>
      </div>
    </section>
  );
}
