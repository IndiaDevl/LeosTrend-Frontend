import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { getOptimizedImageUrl } from "../utils/api";
import "./HeroSlider.css";

const SLIDES = [
  // Hosted on the store's own Cloudinary account (folder leostrend/site), so
  // Cloudinary serves AVIF/WebP at the requested width (f_auto,q_auto).
  // TODO(owner): hero-1 is only 640px wide; upload a larger original to replace it.
  { img: "https://res.cloudinary.com/dzb32pohu/image/upload/v1796897060/leostrend/site/hero-1.png" },
  { img: "https://res.cloudinary.com/dzb32pohu/image/upload/v1796896952/leostrend/site/hero-2.jpg" },
  { img: "https://res.cloudinary.com/dzb32pohu/image/upload/v1796896953/leostrend/site/hero-3.jpg" },
  { img: "https://res.cloudinary.com/dzb32pohu/image/upload/v1796896954/leostrend/site/hero-4.jpg" },
];

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [isMobileViewport, setIsMobileViewport] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(max-width: 640px)").matches;
  });
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const [isDocumentVisible, setIsDocumentVisible] = useState(() => {
    if (typeof document === "undefined") return true;
    return document.visibilityState === "visible";
  });
  const sectionRef = useRef(null);
  const stripRef = useRef(null);
  const panelImgRef = useRef(null);
  const timerRef = useRef(null);
  const prefersReducedMotion = typeof window !== "undefined"
    && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const isAutoPlayEnabled = isHeroVisible && isDocumentVisible && !prefersReducedMotion;

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const mediaQuery = window.matchMedia("(max-width: 640px)");
    const handleChange = (event) => setIsMobileViewport(event.matches);

    setIsMobileViewport(mediaQuery.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return undefined;

    const handleVisibilityChange = () => {
      setIsDocumentVisible(document.visibilityState === "visible");
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || !sectionRef.current) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsHeroVisible(entry.isIntersecting);
      },
      { threshold: 0.2 }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const getHeroImage = (img, width) => getOptimizedImageUrl(img, { width, height: 1000, dpr: 1 });
  const HERO_WIDTHS = [480, 768, 1080, 1440, 1920];
  const getHeroSrcSet = (img) => HERO_WIDTHS.map((w) => `${getHeroImage(img, w)} ${w}w`).join(", ");

  const goTo = (n) => {
    const next = (n + SLIDES.length) % SLIDES.length;
    setCurrent(next);
    if (panelImgRef.current) {
      panelImgRef.current.style.opacity = "0";
      setTimeout(() => {
        if (panelImgRef.current) {
          panelImgRef.current.src = getHeroImage(SLIDES[next].img, 900);
          panelImgRef.current.style.opacity = "1";
        }
      }, 300);
    }
    resetStrip();
  };

  const resetStrip = () => {
    if (!stripRef.current) return;
    stripRef.current.style.transition = "none";
    stripRef.current.style.height = "0%";
    setTimeout(() => {
      if (stripRef.current) {
        stripRef.current.style.transition = "height 5s linear";
        stripRef.current.style.height = "100%";
      }
    }, 50);
  };

  const startAuto = () => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrent((p) => (p + 1) % SLIDES.length);
    }, 5000);
  };

  useEffect(() => {
    if (!isAutoPlayEnabled) {
      clearInterval(timerRef.current);
      return undefined;
    }

    resetStrip();
    startAuto();
    return () => clearInterval(timerRef.current);
  }, [isAutoPlayEnabled]);

  useEffect(() => {
    if (isAutoPlayEnabled) {
      resetStrip();
    }
  }, [current, isAutoPlayEnabled]);

  const handleNav = (dir) => {
    goTo(current + dir);
    if (isAutoPlayEnabled) startAuto();
  };

  const handleShopNow = () => {
    if (typeof document === "undefined") return;

    const categorySection = document.getElementById("shop-category-section");
    if (!categorySection) return;

    categorySection.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="hero" ref={sectionRef}>
      <div className="hero-bg-noise" aria-hidden="true" />
      <div className="hero-bg-grid" aria-hidden="true" />
      <div className="hero-bg-vignette" aria-hidden="true" />
      <div className="hero-bg-sheen" aria-hidden="true" />

      {/* ── Slides ── */}
      <div className="hero-slider">
        <div className="hero-slide active">
          <img
            src={getHeroImage(SLIDES[current].img, isMobileViewport ? 768 : 1440)}
            srcSet={getHeroSrcSet(SLIDES[current].img)}
            sizes="100vw"
            alt="Model wearing LeosTrend black and white streetwear"
            className="hero-image"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </div>

      {/* ── Vertical progress strip ── */}
      <div className="slide-strip">
        <div className="slide-strip-fill" ref={stripRef} />
      </div>

      {/* ── Content ── */}
      <div className="hero-content">
        <div className="hero-content-inner">

          <div className="hero-eyebrow">
            <div className="eyebrow-line" />
            {/* Keyword H1 styled as the small kicker; the big headline below is visual. */}
            <h1 className="hero-kicker">Premium Oversized T-Shirts &amp; Sweatshirts</h1>
          </div>

          <p className="hero-title">
            Black and White,<br /><em>Built for Everyday</em>
          </p>

          <p className="hero-subtitle">
            Clean silhouettes, premium fabric, and bold minimal energy.
          </p>

          <div className="hero-actions">
            <button type="button" className="hero-btn primary" onClick={handleShopNow}>
              <span>Shop Now</span>
              <span className="btn-arrow">→</span>
            </button>
            <Link to="/about" className="hero-btn secondary">Our Story</Link>
          </div>

          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-num">Free</span>
              <span className="stat-label">Shipping on 1 Item</span>
            </div>
            <div className="stat-item">
              <span className="stat-num">48hr</span>
              <span className="stat-label">Quick Dispatch</span>
            </div>
            <div className="stat-item">
              <span className="stat-num">S–XL</span>
              <span className="stat-label">Oversized Fits</span>
            </div>
          </div>

        </div>
      </div>

      {/* ── Right image panel ── */}
      {!isMobileViewport && (
        <div className="hero-image-panel">
          <img
            ref={panelImgRef}
            className="panel-img"
            src={getHeroImage(SLIDES[0].img, 900)}
            alt="Featured look"
            loading="eager"
            decoding="async"
            style={{ transition: "opacity 0.5s ease" }}
          />
          <div className="panel-overlay" />
        </div>
      )}

      {/* ── Nav: prev · dots · next ── */}
      <div className="hero-nav">
        <button className="hero-arrow" onClick={() => handleNav(-1)}>‹</button>
        <div className="hero-dots">
          {SLIDES.map((_, i) => (
            <span
              key={i}
              role="button"
              aria-label={`Go to slide ${i + 1}`}
              className={`dot${i === current ? " active" : ""}`}
              onClick={() => { goTo(i); startAuto(); }}
            />
          ))}
        </div>
        <button className="hero-arrow" onClick={() => handleNav(1)}>›</button>
      </div>

      {/* ── Slide counter ── */}
      <div className="hero-counter">
        <strong>{String(current + 1).padStart(2, "0")}</strong>
        <span className="counter-sep"> / </span>
        {String(SLIDES.length).padStart(2, "0")}
      </div>

      {/* ── Float tags ── */}
      <div className="hero-float-tags">
        <span className="float-tag">Mono Edition</span>
        <span className="float-tag">Sharp Fit</span>
        <span className="float-tag">Street Luxury</span>
      </div>

    </section>
  );
}