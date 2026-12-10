import React, { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BrowserRouter as Router, Routes, Route, Link, NavLink, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { FaShoppingCart, FaHeart, FaHome, FaTshirt, FaBoxOpen, FaInfoCircle, FaPhoneAlt, FaChevronRight, FaChevronDown, FaSearch } from "react-icons/fa";
import { FiSearch, FiHome, FiShoppingBag, FiPackage, FiHeart, FiShoppingCart } from "react-icons/fi";
import axios from "axios";

import Home from "./pages/Home";
import { CheckoutProvider } from "./context/CheckoutContext";

// Route-level code splitting: only the home page ships in the main bundle.
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Collection = lazy(() => import("./pages/Collection"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const OrderSuccess = lazy(() => import("./pages/OrderSuccess"));
const Orders = lazy(() => import("./pages/Orders"));
const OrderDetails = lazy(() => import("./pages/OrderDetails"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const NotFound = lazy(() => import("./pages/NotFound"));
const BlogList = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/Blog").then((module) => ({ default: module.BlogPost })));
import { STATIC_PAGES, collectionPath, privatePageFor, productPath } from "./seo/content";
import Seo from "./seo/Seo";

// Head tags for pages that don't set their own (home, collections, products
// and 404 do). Private pages get noindex.
function PageSeo() {
  const { pathname } = useLocation();
  const staticPage = STATIC_PAGES[pathname.replace(/\/+$/, "")];
  if (staticPage) {
    return <Seo title={staticPage.title} description={staticPage.description} path={pathname.replace(/\/+$/, "")} />;
  }
  const privatePage = privatePageFor(pathname);
  if (privatePage) {
    return <Seo title={privatePage.title} path={pathname} noindex />;
  }
  return null;
}

// Old URLs (/collection/<key>, /product/<id>) → new SEO URLs. The server sends
// a 301 for these on a full page load; this covers links inside the app.
function LegacyCollectionRedirect() {
  const { category = "" } = useParams();
  const { search } = useLocation();
  return <Navigate to={`${collectionPath(category)}${search}`} replace />;
}

function LegacyProductRedirect() {
  const { id = "" } = useParams();
  return <Navigate to={`/products/${encodeURIComponent(id)}`} replace />;
}
import { scrollToPageStart } from "./utils/navigation";
import DesktopNavbar from "./components/DesktopNavbar";
import MobileNavbar from "./components/MobileNavbar";
import useRipple from "./utils/useRipple";
import AdminRoute from "./components/AdminRoute";
const AdminLogin = lazy(() => import("./pages/Admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/Admin/AdminDashboard"));
const AddProduct = lazy(() => import("./pages/Admin/AddProduct"));
const ManageProducts = lazy(() => import("./pages/Admin/ManageProducts"));
const AdminOrders = lazy(() => import("./pages/Admin/AdminOrders"));
const AdminReviews = lazy(() => import("./pages/Admin/AdminReviews"));
const AdminBogo = lazy(() => import("./pages/Admin/AdminBogo"));

// Warm up the most likely next pages once the browser is idle.
const prefetchCommonRoutes = () => {
  import("./pages/Collection");
  import("./pages/ProductDetails");
  import("./pages/Cart");
};

function RouteFallback() {
  return (
    <div className="route-fallback" role="status" aria-live="polite">
      <span className="visually-hidden">Loading page…</span>
    </div>
  );
}
import { API_BASE_URL, normalizeProduct, PRODUCTS_API_URL, PRODUCTS_UPDATED_EVENT } from "./utils/api";

import Loader from "./components/Loader";
import CartDrawer from "./components/CartDrawer";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import ScrollManager from "./components/ScrollManager";
import ScrollUpButton from "./components/ScrollUpButton";
import TopProgressBar from "./components/TopProgressBar";
import Layout from "./layout/Layout";
import useBodyScrollLock from "./utils/useBodyScrollLock";
import { startScrollReveal } from "./utils/scrollReveal";
import { initAnalytics, trackAddToCart, trackContact, trackPageView } from "./utils/analytics";

import "./styles/fonts.css";
import "./App.css";
import "./styles/layout.css";

const CART_STORAGE_KEY = "leostrend_cart";
const SEARCH_STORAGE_KEY = "leostrend_recent_searches";
const NAVBAR_MOBILE_MEDIA_QUERY = "(max-width: 767.98px)";

const getIsMobileNavbarViewport = () => {
  if (typeof window === "undefined") return false;
  return window.matchMedia(NAVBAR_MOBILE_MEDIA_QUERY).matches;
};

const formatCategoryLabel = (category = "") => {
  if (category === "RAW_EDGE_SWEATSHIRTS") return "Raw Edge Sweatshirts";

  return String(category)
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getProductId = (product) => {
  const rawId = product?.id ?? product?._id;
  return rawId == null ? "" : String(rawId);
};

const normalizeSizeKey = (value) => String(value || "").trim().toUpperCase();

const getAvailableStock = (product, size = "") => {
  const normalizedSize = normalizeSizeKey(size);
  const sizeStock = product?.sizeStock;
  const hasSizeStock = Boolean(
    sizeStock &&
    typeof sizeStock === "object" &&
    !Array.isArray(sizeStock) &&
    Object.keys(sizeStock).length > 0
  );

  if (normalizedSize && hasSizeStock) {
    if (Object.prototype.hasOwnProperty.call(sizeStock, normalizedSize)) {
      return Math.max(0, Math.trunc(Number(sizeStock[normalizedSize]) || 0));
    }

    return 0;
  }

  if (typeof product?.stock !== "number") return Number.POSITIVE_INFINITY;
  return product.stock;
};

const calculateCartSubtotal = (items = [], isBogoActive = false) => {
  const normalizedItems = (Array.isArray(items) ? items : []).map((item, index) => ({
    index,
    price: Number(item?.price || 0),
    quantity: Math.max(1, Math.trunc(Number(item?.quantity) || 1)),
  }));

  if (!isBogoActive) {
    return normalizedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  const units = [];
  normalizedItems.forEach((item) => {
    for (let unitIndex = 0; unitIndex < item.quantity; unitIndex += 1) {
      units.push({ index: item.index, price: item.price });
    }
  });

  units.sort((left, right) => right.price - left.price || left.index - right.index);

  const chargedCounts = new Array(normalizedItems.length).fill(0);

  units.forEach((unit, unitIndex) => {
    if (unitIndex % 2 === 0) {
      chargedCounts[unit.index] += 1;
    }
  });

  return normalizedItems.reduce((sum, item, index) => sum + (item.price * chargedCounts[index]), 0);
};

const getStoredArray = (key) => {
	try {
		const rawValue = sessionStorage.getItem(key);
		if (!rawValue) return [];
		const parsedValue = JSON.parse(rawValue);
		return Array.isArray(parsedValue) ? parsedValue : [];
	} catch {
		return [];
	}
};


// LocalStorage-based wishlist helpers
const WISHLIST_STORAGE_KEY = "leostrend_wishlist";
const getStoredWishlist = () => {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
};
const setStoredWishlist = (items) => {
  localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
};


const normalizeStoredCartItem = (item) => {
  const normalizedProduct = normalizeProduct(item);
  if (!normalizedProduct) return null;

  const size = item.size || "M";
  const quantity = Math.max(1, Number(item.quantity) || 1);

  return {
    ...normalizedProduct,
    size,
    quantity,
    cartKey: item.cartKey || `${normalizedProduct.id}-${size}`,
  };
};

const getStoredRecentSearches = () => {
  try {
    const rawValue = sessionStorage.getItem(SEARCH_STORAGE_KEY);
    if (!rawValue) return [];
    const parsedValue = JSON.parse(rawValue);
    return Array.isArray(parsedValue) ? parsedValue.filter(Boolean).slice(0, 6) : [];
  } catch {
    return [];
  }
};

const reconcileCartItems = (items, products) => {
	if (!Array.isArray(items) || items.length === 0) return [];

  const productMap = new Map(products.map((product) => [getProductId(product), normalizeProduct(product)]));

	return items.flatMap((item) => {
    const storedItem = normalizeStoredCartItem(item);
    if (!storedItem) return [];

    const latestProduct = productMap.get(getProductId(storedItem));
    const baseProduct = latestProduct || storedItem;

    const itemSize = storedItem.size || "M";
    const maxQuantity = getAvailableStock(baseProduct, itemSize);
    const nextQuantity = Math.max(1, Number(storedItem.quantity) || 1);
		const finalQuantity = maxQuantity === Number.POSITIVE_INFINITY
			? nextQuantity
			: Math.min(nextQuantity, Math.max(maxQuantity, 1));

    return [{
      ...storedItem,
      ...baseProduct,
      size: itemSize,
      quantity: finalQuantity,
      cartKey: storedItem.cartKey || `${baseProduct.id}-${storedItem.size || "M"}`,
    }];
  });
};


const reconcileWishlistItems = (items, products) => {
  if (!Array.isArray(items) || items.length === 0) return [];

  const productMap = new Map(products.map((product) => [getProductId(product), normalizeProduct(product)]));

  return items.flatMap((item) => {
    const storedItem = normalizeProduct(item);
    if (!storedItem) return [];

    const latestProduct = productMap.get(getProductId(storedItem));
    return [{
      ...storedItem,
      ...(latestProduct || {}),
      wishlistId: storedItem.wishlistId,
      userId: storedItem.userId,
      productId: storedItem.productId || storedItem.id,
    }];
  });
};

/* ── Cart-add toast ─────────────────────────────────────────────── */
function CartToast({ toast, onDismiss, onView }) {
  if (!toast) return null;
  return (
    <div className="cart-toast" role="status" aria-live="polite">
      <div className="cart-toast-inner">
        {toast.image && (
          <img src={toast.image} alt="" className="cart-toast-img" loading="eager" />
        )}
        <div className="cart-toast-body">
          <span className="cart-toast-label">Added to cart</span>
          <span className="cart-toast-name">{toast.name}</span>
          <span className="cart-toast-price">₹{toast.price}</span>
        </div>
        {onView && (
          <button type="button" className="cart-toast-view" onClick={onView}>View cart</button>
        )}
        <button type="button" className="cart-toast-close" onClick={onDismiss} aria-label="Dismiss">✕</button>
      </div>
      <div className="cart-toast-progress" />
    </div>
  );
}

function SearchOverlay({
  open,
  onClose,
  products,
  searchTerm,
  onSearchTermChange,
  recentSearches,
  onSearchSelect,
  onClearRecent,
}) {
  const inputRef = useRef(null);
  const normalizedQuery = searchTerm.trim().toLowerCase();

  useBodyScrollLock(open, "search-open");

  const matchingProducts = useMemo(() => {
    if (!normalizedQuery) return [];

    return products
      .filter((product) => {
        const haystack = [
          product.name,
          product.brand,
          product.category,
          product.description,
          product.material,
          product.fitType,
          Array.isArray(product.colors) ? product.colors.join(" ") : "",
          Array.isArray(product.sizes) ? product.sizes.join(" ") : "",
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return haystack.includes(normalizedQuery);
      })
      .slice(0, 8);
  }, [normalizedQuery, products]);

  const quickCategories = useMemo(() => {
    return [...new Set(products.map((product) => String(product.category || "").trim()).filter(Boolean))].slice(0, 4);
  }, [products]);

  const spotlightProducts = useMemo(() => {
    return [...products]
      .sort((first, second) => parseFloat(second.rating || 0) - parseFloat(first.rating || 0))
      .slice(0, 4);
  }, [products]);

  useEffect(() => {
    if (!open) return undefined;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 40);

    return () => window.clearTimeout(timer);
  }, [open]);

  if (!open) return null;

  return (
    <div className="search-overlay" role="dialog" aria-modal="true" aria-labelledby="mobile-search-title">
      <button type="button" className="search-overlay-backdrop" onClick={onClose} aria-label="Close search" />
      <div className="search-panel">
        <div className="search-panel-head">
          <div>
            <p className="search-panel-kicker">Search the drop</p>
            <h2 id="mobile-search-title">Find your next fit</h2>
          </div>
          <button type="button" className="search-panel-close" onClick={onClose} aria-label="Close search">
            ✕
          </button>
        </div>

        <div className="search-input-shell">
          <FaSearch className="search-input-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            className="search-input"
            placeholder="Search..."
          />
        </div>

        <div className="search-panel-body">
          {normalizedQuery ? (
            <>
              <div className="search-section-head">
                <p className="search-section-title">Results</p>
                <span className="search-section-meta">{matchingProducts.length} matches</span>
              </div>

              {matchingProducts.length > 0 ? (
                <div className="search-results-grid">
                  {matchingProducts.map((product) => (
                    <Link
                      key={product.id}
                      to={productPath(product)}
                      className="search-result-card"
                      onClick={() => {
                        scrollToPageStart();
                        onSearchSelect(searchTerm);
                        onClose();
                      }}
                    >
                      <img src={product.image} alt={product.name} className="search-result-image" loading="lazy" />
                      <div className="search-result-copy">
                        <span className="search-result-category">{formatCategoryLabel(product.category)}</span>
                        <h3>{product.name}</h3>
                        <p>{product.description || `${product.brand || "LeosTrend"} premium essential`}</p>
                        <strong>₹{product.price}</strong>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="search-empty-state">
                  <p>No products matched that search yet.</p>
                  <div className="search-chip-row">
                    {quickCategories.map((category) => (
                      <Link
                        key={category}
                        to={collectionPath(category)}
                        className="search-chip"
                        onClick={onClose}
                      >
                        {formatCategoryLabel(category)}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="search-discovery-grid">
                <div className="search-discovery-card search-discovery-card-primary">
                  <p className="search-section-title">Popular categories</p>
                  <div className="search-chip-row">
                    {quickCategories.map((category) => (
                      <Link
                        key={category}
                        to={collectionPath(category)}
                        className="search-chip"
                        onClick={onClose}
                      >
                        {formatCategoryLabel(category)}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="search-discovery-card">
                  <div className="search-section-head">
                    <p className="search-section-title">Recent</p>
                    {recentSearches.length > 0 && (
                      <button type="button" className="search-text-btn" onClick={onClearRecent}>
                        Clear all
                      </button>
                    )}
                  </div>
                  {recentSearches.length > 0 ? (
                    <div className="search-chip-row">
                      {recentSearches.map((term) => (
                        <button
                          key={term}
                          type="button"
                          className="search-chip search-chip-button"
                          onClick={() => onSearchTermChange(term)}
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="search-empty-copy">Your recent searches will show here.</p>
                  )}
                </div>
              </div>

              <div className="search-section-head">
                <p className="search-section-title">Spotlight picks</p>
                <span className="search-section-meta">Fresh shortcuts</span>
              </div>
              <div className="search-results-grid search-results-grid-compact">
                {spotlightProducts.map((product) => (
                  <Link
                    key={product.id}
                    to={productPath(product)}
                    className="search-result-card"
                    onClick={() => {
                      scrollToPageStart();
                      onClose();
                    }}
                  >
                    <img src={product.image} alt={product.name} className="search-result-image" loading="lazy" />
                    <div className="search-result-copy">
                      <span className="search-result-category">{formatCategoryLabel(product.category)}</span>
                      <h3>{product.name}</h3>
                      <p>{product.brand || "LeosTrend"}</p>
                      <strong>₹{product.price}</strong>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Mobile Bottom Navigation ───────────────────────────────────── */
function BottomNav({ cartCount, wishlistCount, onCartClick, onWishlistClick }) {
  const { pathname } = useLocation();
  const ripple = useRipple();

  const isActive = (path) => {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  };

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <NavLink to="/" className={() => `bnav-item${isActive("/") ? " bnav-active" : ""}`} aria-label="Home" onPointerDown={ripple}>
        <span className="bnav-icon"><FiHome /></span>
        <span className="bnav-label">Home</span>
      </NavLink>

      <NavLink to="/collections/all" className={() => `bnav-item${isActive("/collections") ? " bnav-active" : ""}`} aria-label="Shop" onPointerDown={ripple}>
        <span className="bnav-icon"><FiShoppingBag /></span>
        <span className="bnav-label">Shop</span>
      </NavLink>

      <NavLink to="/orders" className={() => `bnav-item${isActive("/orders") ? " bnav-active" : ""}`} aria-label="Orders" onPointerDown={ripple}>
        <span className="bnav-icon"><FiPackage /></span>
        <span className="bnav-label">Orders</span>
      </NavLink>

      <button
        type="button"
        className={`bnav-item${isActive("/wishlist") ? " bnav-active" : ""}`}
        onClick={onWishlistClick}
        onPointerDown={ripple}
        aria-label={`Wishlist, ${wishlistCount} items`}
      >
        <span className="bnav-icon"><FiHeart /></span>
        <span className="bnav-label">Wishlist</span>
        {wishlistCount > 0 && <span className="bnav-cart-badge">{wishlistCount > 9 ? "9+" : wishlistCount}</span>}
      </button>

      <button type="button" className={`bnav-item bnav-cart-btn${isActive("/cart") ? " bnav-active" : ""}`} onClick={onCartClick} onPointerDown={ripple} aria-label={`Cart, ${cartCount} items`}>
        <span className="bnav-icon"><FiShoppingCart /></span>
        <span className="bnav-label">Cart</span>
        {cartCount > 0 && <span className="bnav-cart-badge">{cartCount > 9 ? "9+" : cartCount}</span>}
      </button>
    </nav>
  );
}

// AppShell is declared inside App and closes over its state. Rendering it as
// <AppShell /> created a new component type on every App render, which
// remounted every page (losing scroll, selected size, form input) each time
// the cart or wishlist changed. ShellHost is a stable component that runs the
// same render function, so React keeps the tree mounted.
function ShellHost({ render }) {
  return render();
}

function App() {

const loading = false; // the forced 2s intro screen was removed (it delayed first paint)
const [productsLoading,setProductsLoading]=useState(true);
// Starts empty: the old placeholder products (fake names, ₹799 prices,
// ratings) could show while loading or be added to the cart if the API failed.
const [tshirts,setTshirts]=useState([]);
const [cart,setCart]=useState(()=>getStoredArray(CART_STORAGE_KEY).map(normalizeStoredCartItem).filter(Boolean));
const [wishlist, setWishlist] = useState(getStoredWishlist());
const [isBogoOfferActive, setIsBogoOfferActive] = useState(false);

const [menuOpen,setMenuOpen]=useState(false);
const [searchOpen,setSearchOpen]=useState(false);
const [searchTerm,setSearchTerm]=useState("");
const [recentSearches,setRecentSearches]=useState(()=>getStoredRecentSearches());
const [mobileMenuTab, setMobileMenuTab] = useState("menu");
const [megaOpen, setMegaOpen] = useState(false);
const [cartToast, setCartToast] = useState(null);
const [badgePulse, setBadgePulse] = useState(false);
const cartToastTimer = useRef(null);
const megaTriggerRef = useRef(null);
const pendingWishlistRestoreRef = useRef(null);
const wishlistRestoreFrameRef = useRef(0);
const wishlistRestoreTimeoutRef = useRef(0);

const resolveWishlistAnchorSelector = (productId) => {
  const normalizedId = String(productId || "").trim();
  if (!normalizedId) return "";

  const escapedId = typeof CSS !== "undefined" && typeof CSS.escape === "function"
    ? CSS.escape(normalizedId)
    : normalizedId.replace(/(["\\])/g, "\\$1");

  return `[data-wishlist-anchor-id="${escapedId}"]`;
};

useBodyScrollLock(menuOpen, "mobile-menu-open");

useEffect(() => {
  const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1500));
  const handle = idle(prefetchCommonRoutes);
  return () => (window.cancelIdleCallback ? window.cancelIdleCallback(handle) : clearTimeout(handle));
}, []);

useEffect(() => {
  let isMounted = true;

  const fetchBogoOffer = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/bogo-offer`, {
        params: { _ts: Date.now() },
      });

      if (isMounted) {
        setIsBogoOfferActive(Boolean(response.data?.is_active));
      }
    } catch {
      if (isMounted) {
        setIsBogoOfferActive(false);
      }
    }
  };

  fetchBogoOffer();
  window.addEventListener("focus", fetchBogoOffer);

  return () => {
    isMounted = false;
    window.removeEventListener("focus", fetchBogoOffer);
  };
}, []);

useEffect(() => {
  const fetchProducts = async ({ forceFresh = false } = {}) => {
    try {
      const response = await axios.get(PRODUCTS_API_URL, {
        params: forceFresh ? { _ts: Date.now() } : undefined,
      });
      if (Array.isArray(response.data)) {
        setTshirts(response.data.map(normalizeProduct));
      }
    } catch (error) {
      console.error("Product fetch failed:", error.message);
    } finally {
      setProductsLoading(false);
    }
  };

  const handleProductsUpdated = () => {
    fetchProducts({ forceFresh: true });
  };

  fetchProducts({ forceFresh: true });
  window.addEventListener(PRODUCTS_UPDATED_EVENT, handleProductsUpdated);

  return () => {
    window.removeEventListener(PRODUCTS_UPDATED_EVENT, handleProductsUpdated);
  };
}, []);


// Customer session logic removed: no customer session or token needed.

useEffect(() => {
	sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}, [cart]);

useEffect(() => {
  setStoredWishlist(wishlist);
}, [wishlist]);

const cancelWishlistRestore = () => {
  if (wishlistRestoreFrameRef.current) {
    cancelAnimationFrame(wishlistRestoreFrameRef.current);
    wishlistRestoreFrameRef.current = 0;
  }

  if (wishlistRestoreTimeoutRef.current) {
    clearTimeout(wishlistRestoreTimeoutRef.current);
    wishlistRestoreTimeoutRef.current = 0;
  }
};

const restoreWishlistViewportPosition = () => {
  const restoreState = pendingWishlistRestoreRef.current;
  if (!restoreState) return false;

  if (restoreState.selector && typeof restoreState.viewportTop === "number") {
    const anchorElement = document.querySelector(restoreState.selector);
    if (anchorElement) {
      const anchorDocumentTop = anchorElement.getBoundingClientRect().top + window.scrollY;
      const targetScrollY = Math.max(0, anchorDocumentTop - restoreState.viewportTop);

      if (Math.abs(window.scrollY - targetScrollY) > 1) {
        window.scrollTo({ top: targetScrollY, left: 0, behavior: "auto" });
      }

      return true;
    }
  }

  if (typeof restoreState.scrollY === "number") {
    if (Math.abs(window.scrollY - restoreState.scrollY) > 1) {
      window.scrollTo({ top: restoreState.scrollY, left: 0, behavior: "auto" });
    }

    return true;
  }

  return false;
};

useLayoutEffect(() => {
  if (!pendingWishlistRestoreRef.current) return;

  cancelWishlistRestore();
  restoreWishlistViewportPosition();

  wishlistRestoreFrameRef.current = requestAnimationFrame(() => {
    restoreWishlistViewportPosition();
    wishlistRestoreFrameRef.current = requestAnimationFrame(() => {
      restoreWishlistViewportPosition();
      wishlistRestoreFrameRef.current = 0;
    });
  });

  wishlistRestoreTimeoutRef.current = window.setTimeout(() => {
    restoreWishlistViewportPosition();
    pendingWishlistRestoreRef.current = null;
    wishlistRestoreTimeoutRef.current = 0;
  }, 160);
}, [wishlist]);

useEffect(() => () => {
  cancelWishlistRestore();
}, []);

useEffect(() => {
  sessionStorage.setItem(SEARCH_STORAGE_KEY, JSON.stringify(recentSearches));
}, [recentSearches]);

// No wishlist fetch needed; localStorage only

useEffect(() => {
	if (productsLoading) return;

	setCart((prev) => reconcileCartItems(prev, tshirts));
	setWishlist((prev) => reconcileWishlistItems(prev, tshirts));
}, [productsLoading, tshirts]);

useEffect(() => {
const onPointerDown = (event) => {
if (megaTriggerRef.current && !megaTriggerRef.current.contains(event.target)) {
setMegaOpen(false);
}
};

const onKeyDown = (event) => {
if (event.key === "Escape") {
setMegaOpen(false);
setSearchOpen(false);
}
};

document.addEventListener("pointerdown", onPointerDown);
document.addEventListener("keydown", onKeyDown);

return () => {
document.removeEventListener("pointerdown", onPointerDown);
document.removeEventListener("keydown", onKeyDown);
};
}, []);

if(loading){
return <Loader/>
}

/* ADD TO CART */

const addToCart=(product,size="",quantity=1)=>{
trackAddToCart(product, size || product?.sizes?.[0] || "", quantity);
// Show toast
clearTimeout(cartToastTimer.current);
setCartToast({ name: product.name, image: product.image, price: product.price });
setBadgePulse(true);
cartToastTimer.current = setTimeout(() => {
  setCartToast(null);
  setBadgePulse(false);
}, 2800);

setCart(prev=>{
const quantityToAdd = Math.max(1, Number(quantity) || 1);
const resolvedSize = normalizeSizeKey(size) || normalizeSizeKey(product?.sizes?.[0] || "M");
const availableStock = getAvailableStock(product, resolvedSize);
if (availableStock <= 0) {
return prev;
}

const cartKey = `${product.id}-${resolvedSize}`;
const existingItem = prev.find((item)=>item.cartKey===cartKey);

if(existingItem){
if (existingItem.quantity >= availableStock) {
return prev;
}

const nextQuantity = existingItem.quantity + quantityToAdd;
const finalQuantity = availableStock === Number.POSITIVE_INFINITY
? nextQuantity
: Math.min(nextQuantity, availableStock);

if (finalQuantity === existingItem.quantity) {
return prev;
}

return prev.map((item)=>
item.cartKey===cartKey
? {...item,quantity:finalQuantity}
: item
);
}

const initialQuantity = availableStock === Number.POSITIVE_INFINITY
? quantityToAdd
: Math.min(quantityToAdd, availableStock);

return [...prev,{...product,size:resolvedSize,quantity:initialQuantity,cartKey}];
});
};

/* REMOVE FROM CART */

const removeFromCart=(cartKey)=>{
setCart((prev)=>prev.filter((item)=>item.cartKey!==cartKey));
};

const updateCartQuantity=(cartKey,delta)=>{
setCart((prev)=>prev
.map((item)=>{
if (item.cartKey !== cartKey) return item;

const nextQuantity = item.quantity + delta;
const maxQuantity = getAvailableStock(item, item.size);

if (maxQuantity === Number.POSITIVE_INFINITY) {
return { ...item, quantity: nextQuantity };
}

return { ...item, quantity: Math.min(nextQuantity, maxQuantity) };
})
.filter((item)=>item.quantity>0)
);
};

/* TOTAL */

const calculateTotal=()=>{
return calculateCartSubtotal(cart, isBogoOfferActive);
};

const cartItemsCount = cart.reduce((total,item)=>total+item.quantity,0);
const navBrandTicker = [
"LeosTrend",
"Premium Fits",
"Fast Dispatch",
"Limited Drops",
"New Arrivals",
"Shop Now",
];

const toggleMegaMenu = () => {
setMegaOpen((prev) => !prev);
};

const closeMobileMenu = () => {
setMenuOpen(false);
setMegaOpen(false);
setMobileMenuTab("menu");
};

const openMobileMenu = () => {
setMenuOpen(true);
setMobileMenuTab("menu");
setMegaOpen(false);
};

const openSearchOverlay = () => {
  setSearchOpen(true);
  closeMobileMenu();
  setMegaOpen(false);
};

const closeSearchOverlay = () => {
  setSearchOpen(false);
};

const commitRecentSearch = (value) => {
  const normalizedValue = value.trim();
  if (!normalizedValue) return;

  setRecentSearches((prev) => [normalizedValue, ...prev.filter((item) => item.toLowerCase() !== normalizedValue.toLowerCase())].slice(0, 6));
};




// LocalStorage-based wishlist toggle
const toggleWishlist = (product, options = {}) => {
  const productId = getProductId(product);
  if (!productId) return;
	options.triggerElement?.blur?.();
  const selector = options.anchorSelector || resolveWishlistAnchorSelector(productId);
  const anchorElement = options.anchorElement || (selector ? document.querySelector(selector) : null);
	pendingWishlistRestoreRef.current = anchorElement
    ? {
      selector,
      viewportTop: anchorElement.getBoundingClientRect().top,
      scrollY: window.scrollY,
      }
    : {
      selector,
      viewportTop: null,
      scrollY: window.scrollY,
      };
  setWishlist((prev) => {
    const exists = prev.some((item) => getProductId(item) === productId);
    if (exists) {
      return prev.filter((item) => getProductId(item) !== productId);
    } else {
      return [product, ...prev];
    }
  });
};
const isWishlistPending = () => false;

const AppShell = () => {
  const [checkoutStep, setCheckoutStep] = useState(2);
  const hasNavigatedRef = useRef(false);
  const firstPathRef = useRef(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [isMobileNavbarViewport, setIsMobileNavbarViewport] = useState(getIsMobileNavbarViewport);

  useEffect(() => {
    const mediaQuery = window.matchMedia(NAVBAR_MOBILE_MEDIA_QUERY);
    const handleViewportChange = (event) => {
      setIsMobileNavbarViewport(event.matches);
    };

    setIsMobileNavbarViewport(mediaQuery.matches);
    mediaQuery.addEventListener("change", handleViewportChange);

    return () => {
      mediaQuery.removeEventListener("change", handleViewportChange);
    };
  }, []);

  const handleOrderSuccess = () => {
    setCart([]);
    setCheckoutStep(2);
  };
const location = useLocation();
// Page fade runs only after the first client-side navigation, so the first
// paint (and the Largest Contentful Paint) is never delayed by it.
if (firstPathRef.current === null) firstPathRef.current = location.pathname;
else if (location.pathname !== firstPathRef.current) hasNavigatedRef.current = true;

useEffect(() => startScrollReveal(document.getElementById("root") || document.body), []);

// Analytics (GA4 / Meta Pixel, only when their IDs are set): load lazily,
// report each page view, and count WhatsApp / Instagram taps site-wide.
useEffect(() => {
  initAnalytics();
  const onClick = (event) => {
    const link = event.target.closest?.("a[href]");
    if (!link) return;
    if (/wa\.me|whatsapp\.com/i.test(link.href)) trackContact("whatsapp");
    else if (/instagram\.com/i.test(link.href)) trackContact("instagram");
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}, []);

useEffect(() => {
  // Small delay so the page's <title> (set by its Seo component) is current.
  const timer = setTimeout(() => trackPageView(location.pathname + location.search), 400);
  return () => clearTimeout(timer);
}, [location.pathname, location.search]);
const navigate = useNavigate();
// The home page now has its own pausable <Marquee /> under the header, so the
// header ticker is switched off to avoid two scrolling strips.
const showHomeTicker = false;
const overlayRoot = typeof document !== "undefined" ? document.body : null;

useEffect(() => {
  const root = document.documentElement;
  let ticking = false;
  const update = () => {
    ticking = false;
    root.classList.toggle("header-scrolled", window.scrollY > 24);
  };
  const onScroll = () => {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  };
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => window.removeEventListener("scroll", onScroll);
}, []);



const openWishlistPage = () => {
  setMegaOpen(false);
  setMenuOpen(false);
  navigate("/wishlist");
};

const openCartPage = () => {
setMegaOpen(false);
setMenuOpen(false);
navigate("/cart");
};

// Header cart icons open the drawer; on cart/checkout pages go straight to the page.
const openCartDrawer = () => {
setMegaOpen(false);
setMenuOpen(false);
if (location.pathname === "/cart" || location.pathname === "/checkout") {
navigate("/cart");
return;
}
setCartDrawerOpen(true);
};

return(

<>
<ScrollManager />
<PageSeo />
<TopProgressBar />
<ScrollUpButton />
<a href="#main-content" className="skip-link">Skip to content</a>
<CartToast
  toast={cartToast}
  onDismiss={() => { clearTimeout(cartToastTimer.current); setCartToast(null); setBadgePulse(false); }}
  onView={() => { clearTimeout(cartToastTimer.current); setCartToast(null); setBadgePulse(false); openCartDrawer(); }}
/>
<CartDrawer
  open={cartDrawerOpen}
  onClose={() => setCartDrawerOpen(false)}
  cart={cart}
  subtotal={calculateTotal()}
  itemsCount={cartItemsCount}
  isBogoOfferActive={isBogoOfferActive}
  onIncrease={(key) => updateCartQuantity(key, 1)}
  onDecrease={(key) => updateCartQuantity(key, -1)}
  onRemove={removeFromCart}
/>
<WhatsAppButton hidden={location.pathname.startsWith("/admin") || location.pathname === "/checkout"} />

<div className="app">

<header className={`navbar${showHomeTicker ? " navbar-with-ticker" : ""}`}>

{showHomeTicker && (
<div className="nav-premium-strip" aria-label="LeosTrend brand ticker">
<div className="nav-strip-glow" aria-hidden="true" />
<div className="nav-strip-track" aria-hidden="true">
{[...navBrandTicker, ...navBrandTicker, ...navBrandTicker, ...navBrandTicker].map((item, idx)=>(
<span key={`${item}-${idx}`} className="nav-strip-item">{item}</span>
))}
</div>
</div>
)}

<div className="navbar-top">
  {isMobileNavbarViewport ? (
    <MobileNavbar
      menuOpen={menuOpen}
      openMobileMenu={openMobileMenu}
      closeMobileMenu={closeMobileMenu}
      mobileMenuTab={mobileMenuTab}
      setMobileMenuTab={setMobileMenuTab}
      megaOpen={megaOpen}
      toggleMegaMenu={toggleMegaMenu}
      setMegaOpen={setMegaOpen}
      megaTriggerRef={megaTriggerRef}
      cartItemsCount={cartItemsCount}
      badgePulse={badgePulse}
      openCartPage={openCartDrawer}
      openSearchOverlay={openSearchOverlay}
      openWishlistPage={openWishlistPage}
    />
  ) : (
    <DesktopNavbar
      cartItemsCount={cartItemsCount}
      badgePulse={badgePulse}
      openCartPage={openCartDrawer}
      openSearchOverlay={openSearchOverlay}
      wishlistCount={wishlist.length}
      openWishlistPage={openWishlistPage}
    />
  )}
</div>

</header>

{overlayRoot && createPortal(
  <SearchOverlay
    open={searchOpen}
    onClose={closeSearchOverlay}
    products={tshirts}
    searchTerm={searchTerm}
    onSearchTermChange={setSearchTerm}
    recentSearches={recentSearches}
    onSearchSelect={commitRecentSearch}
    onClearRecent={() => setRecentSearches([])}
  />,
  overlayRoot
)}

{/* ROUTES */}


{/* Main + footer share one Suspense boundary: while a lazy page loads, the
    footer stays hidden instead of showing and then being pushed down (CLS). */}
<Suspense fallback={<main className="main" id="main-content" tabIndex={-1}><RouteFallback /></main>}>
<main className="main" id="main-content" tabIndex={-1}>
  {/* Keyed by path so each new page fades in; skipped on the first load. */}
  <div key={location.pathname} className={hasNavigatedRef.current ? "page-fade" : undefined}>
  <Routes>
    <Route
      path="/"
      element={
        <Home
          tshirts={tshirts}
          addToCart={addToCart}
          wishlist={wishlist}
          toggleWishlist={toggleWishlist}
          isWishlistPending={isWishlistPending}
          isBogoOfferActive={isBogoOfferActive}
          productsLoading={productsLoading}
        />
      }
    />

<Route path="/collection" element={<Navigate to="/collections/all" replace />} />
<Route path="/collection/:category" element={<LegacyCollectionRedirect />} />
<Route path="/collections" element={<Navigate to="/collections/all" replace />} />
<Route
path="/collections/:collection"
element={
<Collection
tshirts={tshirts}
addToCart={addToCart}
wishlist={wishlist}
toggleWishlist={toggleWishlist}
isWishlistLoading={isWishlistPending}
productsLoading={productsLoading}
/>
}
/>

<Route path="/product/:id" element={<LegacyProductRedirect />} />
<Route
path="/products/:slug"
element={
<ProductDetails
tshirts={tshirts}
addToCart={addToCart}
wishlist={wishlist}
toggleWishlist={toggleWishlist}
isWishlistPending={isWishlistPending}
productsLoading={productsLoading}
isBogoOfferActive={isBogoOfferActive}
/>
}
/>

<Route path="/about" element={<About/>}/>
<Route path="/contact" element={<Contact/>}/>

<Route
path="/cart"
element={
<Cart
cart={cart}
removeFromCart={removeFromCart}
updateCartQuantity={updateCartQuantity}
calculateTotal={calculateTotal}
/>
}
/>

<Route
path="/wishlist"
element={
<Wishlist
  wishlist={wishlist}
  toggleWishlist={toggleWishlist}
  addToCart={addToCart}
  isWishlistPending={isWishlistPending}
/>
}
/>

<Route
  path="/checkout"
  element={
    <Checkout
      cart={cart}
      calculateTotal={calculateTotal}
      onOrderSuccess={handleOrderSuccess}
    />
  }
/>

<Route path="/order-success" element={<OrderSuccess/>}/>
<Route path="/orders" element={<Orders/>}/>
<Route path="/orders/:id" element={<OrderDetails/>}/>

<Route path="/admin/login" element={<AdminLogin/>}/>

<Route
path="/admin"
element={
<AdminRoute>
<AdminDashboard/>
</AdminRoute>
}
/>

<Route
path="/admin/add-product"
element={
<AdminRoute>
<AddProduct/>
</AdminRoute>
}
/>

<Route
path="/admin/manage-products"
element={
<AdminRoute>
<ManageProducts/>
</AdminRoute>
}
/>

<Route
path="/admin/orders"
element={
<AdminRoute>
<AdminOrders/>
</AdminRoute>
}
/>

<Route
path="/admin/reviews"
element={
<AdminRoute>
<AdminReviews/>
</AdminRoute>
}
/>

<Route
path="/admin/bogo-offer"
element={
<AdminRoute>
<AdminBogo/>
</AdminRoute>
}
/>

<Route path="/blog" element={<BlogList />} />
<Route path="/blog/:slug" element={<BlogPost />} />
<Route path="*" element={<NotFound />} />

    </Routes>
  </div>

  </main>

  {/* FOOTER (site-wide; hidden in admin and checkout) */}
  {!location.pathname.startsWith("/admin") && location.pathname !== "/checkout" && <Footer />}
</Suspense>

  {/* MOBILE BOTTOM NAV */}
  <BottomNav
    cartCount={cartItemsCount}
    wishlistCount={wishlist.length}
    onCartClick={openCartPage}
    onWishlistClick={openWishlistPage}
  />


</div>

</>

);

};

return (
  <Router>
    <CheckoutProvider>
      <ShellHost render={AppShell} />
    </CheckoutProvider>
  </Router>
);

}

export default App;