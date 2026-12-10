import React from "react";

const ROW_1_ITEMS = [
  "✦ Free Shipping on 1 Item",
  "✦ Secure Razorpay Checkout",
  "✦ Dispatch in 24–48 Hrs",
  "✦ Easy Replacement on Damage",
  "✦ Oversized Fits",
  "✦ Ships Across India",
];

const ROW_2_ITEMS = [
  "★ Black & White Streetwear",
  "★ Oversized Tees",
  "★ Sweatshirts",
  "★ Limited Drops",
  "★ Spiritual Graphics",
  "★ Wear Your Identity",
];

function TrustTicker() {
  return (
    <div className="trust-ticker" aria-label="Our promises">
      <div className="trust-ticker-row">
        <div className="trust-ticker-track" aria-hidden="true">
          {[...ROW_1_ITEMS, ...ROW_1_ITEMS].map((item, i) => (
            <span key={i} className="trust-ticker-item">{item}</span>
          ))}
        </div>
      </div>
      <div className="trust-ticker-row" aria-hidden="true">
        <div className="trust-ticker-track trust-ticker-track--reverse">
          {[...ROW_2_ITEMS, ...ROW_2_ITEMS].map((item, i) => (
            <span key={i} className="trust-ticker-item">{item}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default TrustTicker;
