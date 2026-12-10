import React, { useEffect, useState } from "react";
import HeroSlider from "../components/HeroSlider";
import HeroSliderMobile from "../components/HeroSlider.mobile";
import TrustStrip from "../components/TrustStrip";
import CategoryItems from "../components/CategoryItems";
import CategoryItemsMobile from "../components/CategoryItems.mobile";
import ProductQuickViewModal from "../components/ProductQuickViewModal";
import BogoOfferBanner from "../components/BogoOfferBanner";
import BogoOfferPopup from "../components/BogoOfferPopup";
import {
  Marquee,
  ProductTabs,
  SpiritualHighlight,
  RealReviews,
  InstagramStrip,
  HomeFAQ,
  StayInTouch,
} from "../components/home/HomeSections";
import Seo from "../seo/Seo";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE } from "../seo/content";
import { faqLd, organizationLd, websiteLd } from "../seo/schema";
import "./Home.css";
import "./Home.mobile.css";

const HOME_JSON_LD = [organizationLd(), websiteLd(), faqLd()];

const MOBILE_BREAKPOINT = 640;

// Removed from the home page in the Phase 2 refresh because their content was
// not real: OfferBanner (₹999 → ₹499 offer), BrandImpactStats (made-up
// numbers), CustomerReviews / ReviewCarousel (made-up reviews) and
// TrustTicker (replaced by <Marquee />). The files are kept for reference.

const getIsMobileViewport = () => {
  if (typeof window === "undefined") {
    return false;
  }

  return window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches;
};

function Home({ tshirts = [], addToCart, wishlist = [], toggleWishlist, isWishlistPending, isBogoOfferActive = false, productsLoading = false }) {
  const [quickProduct, setQuickProduct] = useState(null);
  const [isMobileViewport, setIsMobileViewport] = useState(getIsMobileViewport);
  const isWishlisted = (product) =>
    wishlist.some((item) => String(item.id) === String(product?.id));

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const mediaQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    const handleChange = (event) => {
      setIsMobileViewport(event.matches);
    };

    setIsMobileViewport(mediaQuery.matches);
    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  // Image for the spiritual highlight: the newest sweatshirt, else any product.
  const highlightImage =
    (tshirts.find((p) => p.category === "sweatshirts") || tshirts[0])?.image || "";

  return (
    <div className="home-premium">
      <Seo
        title={DEFAULT_TITLE}
        description={DEFAULT_DESCRIPTION}
        path="/"
        jsonLd={HOME_JSON_LD}
      />
      <BogoOfferPopup />

      {/* 1. Marquee */}
      <Marquee />

      {/* 2. Hero */}
      {isMobileViewport ? <HeroSliderMobile /> : <HeroSlider />}
      <BogoOfferBanner />

      {/* 3. Trust strip */}
      <TrustStrip />

      {/* 4. Categories */}
      <section id="shop-category-section" className="home-section-block home-section-category" aria-labelledby="home-category-title">
        <div className="home-section-head text-center observe-reveal">
          <p className="home-section-kicker">Curated Collections</p>
          <h2 className="home-section-title" id="home-category-title">Shop by Category</h2>
        </div>
        {isMobileViewport ? <CategoryItemsMobile /> : <CategoryItems />}
      </section>

      {/* 5. New Drops / Trending */}
      <ProductTabs products={tshirts} loading={productsLoading} onQuickView={setQuickProduct} />

      {/* 6. Spiritual highlight */}
      <SpiritualHighlight image={highlightImage} />

      {/* 7. Real reviews (only from the reviews API) */}
      <RealReviews products={tshirts} />

      {/* 8. Instagram (placeholder grid until the real handle is set) */}
      <InstagramStrip products={tshirts} />

      {/* 9. FAQ */}
      <HomeFAQ />

      {/* 10. WhatsApp / Instagram drop alerts */}
      <StayInTouch />

      <ProductQuickViewModal
        product={quickProduct}
        onClose={() => setQuickProduct(null)}
        onAddToCart={(product) => addToCart(product, "M", 1)}
        isWishlisted={isWishlisted(quickProduct)}
        isWishlistLoading={Boolean(quickProduct && isWishlistPending?.(quickProduct))}
        onToggleWishlist={toggleWishlist}
        isBogoOfferActive={isBogoOfferActive}
      />

      {/* 11. Footer: rendered site-wide by App.jsx */}
    </div>
  );
}

export default Home;
