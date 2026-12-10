import React from "react";
import "./TrustStrip.css";

// Store policies shown under the hero. Keep these in sync with the real rules:
//  - shipping: Checkout.jsx (free for 1 item, ₹50 for 2+ items)
//  - payments: Razorpay only. TODO: if Cash on Delivery is ever added, say so here.
//  - replacement: ProductDetails.jsx "Easy replacement on damaged delivery"
const POLICIES = [
  {
    title: "Secure payments",
    text: "Checkout is processed by Razorpay.",
    icon: (
      <>
        <rect x="3" y="11" width="18" height="10" rx="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </>
    ),
  },
  {
    title: "Free shipping on 1 item",
    text: "Flat ₹50 delivery for 2 or more items.",
    icon: (
      <>
        <rect x="1" y="3" width="15" height="13" rx="1" />
        <path d="M16 8h4l3 3v5h-7V8z" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </>
    ),
  },
  {
    title: "Dispatch in 24–48 hrs",
    text: "Quality checked and packed before it ships.",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
  },
  {
    title: "Easy replacement",
    text: "Damaged on delivery? We replace it.",
    icon: (
      <>
        <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" />
        <path d="M3 21v-5h5" />
      </>
    ),
  },
];

export default function TrustStrip() {
  return (
    <section className="ts-section" aria-label="Shopping with LeosTrend">
      <ul className="ts-grid site-container">
        {POLICIES.map((item) => (
          <li key={item.title} className="ts-item">
            <svg className="ts-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              {item.icon}
            </svg>
            <div>
              <p className="ts-title">{item.title}</p>
              <p className="ts-text">{item.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
