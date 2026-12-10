import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaLeaf, FaShippingFast, FaMedal, FaHandsHelping, FaTshirt, FaRulerHorizontal, FaTruck, FaLock } from "react-icons/fa";
import "./About.css";

// "Our story" page. Every fact here matches the live product data and the
// shop policies (no invented numbers or ratings).
// TODO (LeosTrend team): add the real founding story in your own words, e.g.
// who started LeosTrend, when, and why, in the "How it started" section.

const FACTS = [
  { icon: <FaTshirt className="metric-icon" />, value: "100% cotton", label: "Oversized tees" },
  { icon: <FaRulerHorizontal className="metric-icon" />, value: "S – XL", label: "Sizes" },
  { icon: <FaTruck className="metric-icon" />, value: "24–48h", label: "Dispatch" },
  { icon: <FaLock className="metric-icon" />, value: "Razorpay", label: "Secure checkout" },
];

const HIGHLIGHTS = [
  {
    title: "Fabric first",
    desc: "Oversized tees in heavy 100% cotton, and sweatshirts in cotton fleece with a soft brushed interior.",
    icon: <FaMedal className="icon-black" />,
  },
  {
    title: "Spiritual identity",
    desc: "A design language that draws on Indian culture and modern minimalism, mixed with bold street graphics.",
    icon: <FaLeaf className="icon-black" />,
  },
  {
    title: "Quick dispatch",
    desc: "Orders are packed and dispatched within 24–48 hours. Shipping is free when you order a single item.",
    icon: <FaShippingFast className="icon-black" />,
  },
  {
    title: "Help when you need it",
    desc: "If an order arrives damaged or defective, contact us and we will replace it.",
    icon: <FaHandsHelping className="icon-black" />,
  },
];

function About() {
  const navigate = useNavigate();

  return (
    <div className="about-premium container">
      <div className="page-nav premium-nav">
        <button onClick={() => navigate(-1)}>Back</button>
        <button onClick={() => navigate("/")}>Home</button>
      </div>

      <section className="about-hero-card">
        <div className="hero-copy">
          <p className="about-kicker">About LeosTrend</p>
          <h1 className="about-title">Our story</h1>

          <p className="about-lead">
            LeosTrend blends spirituality with contemporary streetwear. We make
            oversized t-shirts and sweatshirts that are simple to wear every day
            and bold enough to stand out.
          </p>

          <ul className="about-metrics about-metrics-premium" aria-label="LeosTrend at a glance">
            {FACTS.map((fact) => (
              <li key={fact.label} className="about-metric-card">
                {fact.icon}
                <strong className="about-metric-number">{fact.value}</strong>
                <span className="about-metric-label">{fact.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="about-visual-wrap">
          <img
            src="/dragon-embroidered.webp"
            alt="Black LeosTrend t-shirt with gold dragon embroidery on the sleeves and &quot;Unleash the Dragon&quot; across the chest"
            className="about-visual"
          />
        </div>
      </section>

      <section className="about-values">
        <h2>What we stand for</h2>

        <div className="about-grid">
          {HIGHLIGHTS.map((item) => (
            <article key={item.title} className="about-card">
              <div className="about-icon">{item.icon}</div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-values about-story">
        <h2>How we work</h2>
        <p>
          Every LeosTrend piece starts with the fit. Our tees are cut oversized,
          with dropped shoulders and a relaxed body, and our sweatshirts have a
          relaxed fit with room to layer. Each product page has a size guide with
          chest measurements, so you can choose with confidence.
        </p>
        <p>
          We keep the range focused: a small number of designs, each in a few
          colours, released in drops. When you order, our team packs and
          dispatches it within 24–48 hours, and payment is handled securely by
          Razorpay with UPI, cards and wallets.
        </p>
        <p className="about-story-links">
          <Link to="/collections/oversized-t-shirts">Shop oversized t-shirts</Link>
          <Link to="/collections/sweatshirts">Shop sweatshirts</Link>
          <Link to="/contact">Contact us</Link>
        </p>
      </section>

      <section className="about-signature">
        <p>
          Every drop follows one promise: keep it premium, keep it meaningful,
          and keep it wearable every day.
        </p>
      </section>
    </div>
  );
}

export default About;
