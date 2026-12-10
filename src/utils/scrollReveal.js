/* ==========================================================================
   Scroll reveal: elements fade + rise in as they enter the viewport.

   - Site-wide: watches the DOM, so elements that render later (lazy pages,
     products arriving from the API) are picked up automatically.
   - Only opacity/transform are animated (cheap, no layout shift).
   - Elements already on screen when found are shown immediately with the
     same short animation; nothing stays hidden if JS is slow.
   - Disabled entirely for prefers-reduced-motion.
   - Siblings get a small stagger (--rv-delay) so grids ripple in.
   ========================================================================== */

export const REVEAL_SELECTOR = [
  ".hs-head",
  ".hs-tabs",
  ".hs-card",
  ".hs-spirit",
  ".hs-review",
  ".hs-empty",
  ".hs-insta > li",
  ".hs-faq-item",
  ".hs-touch",
  ".home-section-head",
  ".ts-grid > li",
  ".collection-hero",
  ".collection-grid > *",
  ".related-products-title",
  ".related-card",
  ".details-foot-grid > article",
  ".details-specs-block",
  ".product-reviews-block",
  ".about-page section",
  ".ft__inner > *",
].join(",");

const STAGGER_MS = 70;
const MAX_STAGGER_STEPS = 4;

export function startScrollReveal(root = document.body) {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) return () => {};
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const seen = new WeakSet();
  const siblingCount = new WeakMap(); // parent -> revealable children so far
  const pendingSelector = REVEAL_SELECTOR.split(",").map((s) => `${s}:not(.rv)`).join(",");

  const hidden = new Set();
  const reveal = (el) => {
    el.classList.add("rv-in");
    io.unobserve(el);
    hidden.delete(el);
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        // A fast fling can jump over small items without them ever
        // intersecting; reveal anything above this one that was skipped.
        hidden.forEach((el) => {
          if (el.compareDocumentPosition(entry.target) & Node.DOCUMENT_POSITION_FOLLOWING) reveal(el);
        });
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  // First-pass probe: elements already on screen when the reveal starts are
  // left as they are (no blink); off-screen ones are hidden and revealed later.
  // Uses an observer instead of getBoundingClientRect to avoid forced layout.
  const probe = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      probe.unobserve(entry.target);
      if (entry.isIntersecting || entry.boundingClientRect.top < 0) return;
      hide(entry.target);
    });
  });

  const hide = (el) => {
    // Stagger by order among revealable siblings (wraps every 4).
    const parent = el.parentElement;
    const index = parent ? (siblingCount.get(parent) || 0) : 0;
    if (parent) siblingCount.set(parent, index + 1);
    el.style.setProperty("--rv-delay", `${(index % MAX_STAGGER_STEPS) * STAGGER_MS}ms`);
    el.classList.add("rv");
    hidden.add(el);
    io.observe(el);
  };

  const prepare = (el, probeFirst) => {
    if (seen.has(el)) return;
    seen.add(el);
    if (probeFirst) probe.observe(el);
    else hide(el);
  };

  // Safety net for big jumps (anchor links, fast flings): every ~250ms while
  // scrolling, reveal hidden items that are already above the viewport.
  let lastSweep = 0;
  let sweepFrame = 0;
  const sweep = () => {
    sweepFrame = 0;
    hidden.forEach((el) => {
      if (el.getBoundingClientRect().bottom < 0) reveal(el);
    });
  };
  const onScroll = () => {
    if (hidden.size === 0 || sweepFrame) return;
    const now = performance.now();
    if (now - lastSweep < 250) return;
    lastSweep = now;
    sweepFrame = requestAnimationFrame(sweep);
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  // One query per batch (not per added node): React adds many nodes at once.
  const scan = (skipIfVisible = false) =>
    root.querySelectorAll(pendingSelector).forEach((el) => prepare(el, skipIfVisible));

  let scheduled = false;
  const mo = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      scan();
    });
  });

  // Start after the first load settles so it never competes with first paint.
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    scan(true);
    mo.observe(root, { childList: true, subtree: true });
  };
  const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 300));
  const handle = document.readyState === "complete"
    ? idle(start, { timeout: 1500 })
    : (window.addEventListener("load", () => idle(start, { timeout: 1500 }), { once: true }), 0);

  return () => {
    if (handle && window.cancelIdleCallback) window.cancelIdleCallback(handle);
    started = true;
    mo.disconnect();
    io.disconnect();
    probe.disconnect();
    window.removeEventListener("scroll", onScroll);
    if (sweepFrame) cancelAnimationFrame(sweepFrame);
  };
}
