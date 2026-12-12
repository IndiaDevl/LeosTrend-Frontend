import React, { useMemo, useState } from "react";
import { Link, useParams, useNavigate, useSearchParams } from "react-router-dom";
import { FaChevronDown, FaHeart, FaRegHeart } from "react-icons/fa";
import ProductTilt from "../components/ProductTilt";
import { getOptimizedImageUrl } from "../utils/api";
import { navigateToPageStart } from "../utils/navigation";
import "./Collection.css";
import { collectionFromParam, productPath } from "../seo/content";
import { breadcrumbLd, faqLd, itemListLd } from "../seo/schema";
import Seo from "../seo/Seo";
import NotFound from "./NotFound";
import ProductBadges from "../components/ProductBadges";
import { getNewProductIds, isSoldOut, soldOutLast } from "../utils/productStatus";

const isInteractiveTarget = (target) => {
	return Boolean(target?.closest("button, a, input, select, textarea, label, [data-prevent-card-nav='true']"));
};

function Collection({
	tshirts = [],
	addToCart,
	wishlist = [],
	toggleWishlist,
	isWishlistLoading,
	productsLoading = false,
}) {

const { collection: collectionParam } = useParams();
const collectionEntry = collectionFromParam(collectionParam);
const navigate = useNavigate();
const SORT_OPTIONS = ["featured", "newest", "price-asc", "price-desc", "discount"];
const [searchParams, setSearchParams] = useSearchParams();
const sortParam = searchParams.get("sort");
const sortBy = SORT_OPTIONS.includes(sortParam) ? sortParam : "featured";
// Sort lives in the URL (?sort=newest) so "New Drops" links and shared links work.
const setSortBy = (value) => {
  const next = new URLSearchParams(searchParams);
  if (value === "featured") next.delete("sort");
  else next.set("sort", value);
  setSearchParams(next, { replace: true });
};
const [priceFilters, setPriceFilters] = useState([]);
const [sizeFilters, setSizeFilters] = useState([]);
const [inStockOnly, setInStockOnly] = useState(false);
const toggleIn = (setter, value) => setter((prev) => prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]);
const activeFilterCount = priceFilters.length + sizeFilters.length + (inStockOnly ? 1 : 0);
const clearFilters = () => { setPriceFilters([]); setSizeFilters([]); setInStockOnly(false); };
const [filtersPanelOpen, setFiltersPanelOpen] = useState(true);
const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
const [priceFilterOpen, setPriceFilterOpen] = useState(false);

// /collections/<slug> → internal category (see src/seo/content.js).
const activeCategory = collectionEntry?.category || "all";
// ?q= search (also the target of the WebSite SearchAction in the home JSON-LD).
const searchQuery = (searchParams.get("q") || "").trim();
const clearSearch = () => {
  const next = new URLSearchParams(searchParams);
  next.delete("q");
  setSearchParams(next, { replace: true });
};

const categoryLabels = {
all: "All",
oversized: "Oversized",
sweatshirts: "Sweatshirts",
hoodies: "Hoodies",
zip: "Raw Edge Sweatshirts"
};

const categoryLabel = categoryLabels[activeCategory] || "Collection";

// Ranges chosen to match the current catalogue (₹300 items) and leave room above.
const PRICE_RANGES = [
{ value: "0-499", label: "Under ₹500", test: (price) => price < 500 },
{ value: "500-999", label: "₹500 – ₹999", test: (price) => price >= 500 && price < 1000 },
{ value: "1000+", label: "₹1000 and above", test: (price) => price >= 1000 },
];
const priceFilterLabels = Object.fromEntries(PRICE_RANGES.map((range) => [range.value, range.label]));
const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];
const availableSizes = useMemo(() => {
const all = new Set();
tshirts.forEach((product) => (Array.isArray(product.sizes) ? product.sizes : []).forEach((size) => all.add(String(size).toUpperCase())));
return [...all].sort((a, b) => (SIZE_ORDER.indexOf(a) + 1 || 99) - (SIZE_ORDER.indexOf(b) + 1 || 99));
}, [tshirts]);
const sizeInStock = (product, size) => {
const stockMap = product.sizeStock || {};
const key = Object.keys(stockMap).find((k) => k.toUpperCase() === size);
if (key !== undefined) return Number(stockMap[key]) > 0;
return typeof product.stock !== "number" || product.stock > 0;
};

const isWishlisted = (productId) => wishlist.some((item) => String(item.id) === String(productId));

const priceFilterSummary = priceFilters.length === 0
? "All ranges"
: priceFilters.length === 1
? priceFilterLabels[priceFilters[0]]
: `${priceFilters.length} ranges selected`;

const renderFiltersContent = (panelIdPrefix) => (
<>
<p className="active-category-chip">{categoryLabel}</p>

<div className="filter-box">
<button
type="button"
className={`filter-toggle${priceFilterOpen ? " open" : ""}`}
onClick={() => setPriceFilterOpen((prev) => !prev)}
aria-expanded={priceFilterOpen}
aria-controls={`${panelIdPrefix}-price-filter-options`}
>
<span className="filter-toggle-copy">
<span className="filter-toggle-title">Price</span>
<span className="filter-toggle-summary">{priceFilterSummary}</span>
</span>
<FaChevronDown className="filter-toggle-icon" aria-hidden="true" />
</button>

{priceFilterOpen && (
<div id={`${panelIdPrefix}-price-filter-options`} className="filter-options">
{PRICE_RANGES.map((range) => (
<label key={range.value}>
<input
	type="checkbox"
	checked={priceFilters.includes(range.value)}
	onChange={() => toggleIn(setPriceFilters, range.value)}
	autoComplete="off"
/>
 {range.label}
</label>
))}
</div>
)}
</div>

{availableSizes.length > 0 && (
<fieldset className="filter-box filter-fieldset">
<legend className="filter-legend">Size</legend>
<div className="filter-size-list">
{availableSizes.map((size) => (
<button
	key={size}
	type="button"
	className={`filter-size-chip${sizeFilters.includes(size) ? " active" : ""}`}
	aria-pressed={sizeFilters.includes(size)}
	onClick={() => toggleIn(setSizeFilters, size)}
>
{size}
</button>
))}
</div>
</fieldset>
)}

<label className="filter-box filter-switch">
<input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
<span>In stock only</span>
</label>

{activeFilterCount > 0 && (
<button type="button" className="filter-clear-btn" onClick={clearFilters}>
Clear filters ({activeFilterCount})
</button>
)}
</>
);

/* CATEGORY FILTER */

const sortedProducts = useMemo(() => {
const categoryProducts = activeCategory === "all"
? tshirts
: tshirts.filter((p) => String(p.category || "").trim().toLowerCase() === activeCategory);
const terms = searchQuery.toLowerCase().split(/\s+/).filter(Boolean);
const baseProducts = terms.length === 0
? categoryProducts
: categoryProducts.filter((p) => {
  const haystack = `${p.name || ""} ${p.category || ""} ${(p.colors || []).join(" ")}`.toLowerCase();
  return terms.every((term) => haystack.includes(term));
});

const withFilters = baseProducts.filter((product) => {
const price = Number(product.price || 0);
const matchesPrice = priceFilters.length === 0
|| PRICE_RANGES.some((range) => priceFilters.includes(range.value) && range.test(price));
const productSizes = (Array.isArray(product.sizes) ? product.sizes : []).map((size) => String(size).toUpperCase());
const matchesSize = sizeFilters.length === 0
|| sizeFilters.some((size) => productSizes.includes(size) && (!inStockOnly || sizeInStock(product, size)));
const matchesStock = !inStockOnly || typeof product.stock !== "number" || product.stock > 0;

return matchesPrice && matchesSize && matchesStock;
});

if (sortBy === "price-asc") {
return [...withFilters].sort((a, b) => a.price - b.price);
}

if (sortBy === "price-desc") {
return [...withFilters].sort((a, b) => b.price - a.price);
}

if (sortBy === "discount") {
const discountOf = (p) => (Number(p.mrp) > Number(p.price) ? (p.mrp - p.price) / p.mrp : 0);
return [...withFilters].sort((a, b) => discountOf(b) - discountOf(a));
}

if (sortBy === "newest") {
const addedAt = (p) => Date.parse(p.createdAt || p.created_at || "") || 0;
return [...withFilters].sort((a, b) => addedAt(b) - addedAt(a) || (Number(b.id) || 0) - (Number(a.id) || 0));
}

return withFilters;
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [activeCategory, searchQuery, sortBy, priceFilters, sizeFilters, inStockOnly, tshirts]);

// Sold-out products always go to the end; NEW is worked out from the whole catalogue.
const filteredProducts = useMemo(() => soldOutLast(sortedProducts), [sortedProducts]);
const newIds = useMemo(() => getNewProductIds(tshirts), [tshirts]);

const seoProducts = useMemo(
() => (activeCategory === "all" ? tshirts : tshirts.filter((p) => String(p.category || "").trim().toLowerCase() === activeCategory)),
[activeCategory, tshirts]
);

if (!collectionEntry) {
return <NotFound title="Collection not found" message="We couldn't find that collection. Browse everything we have instead." />;
}

const collectionUrl = `/collections/${collectionEntry.slug}`;

return(

<div className="collection-page">
<Seo
title={searchQuery ? `Search results for “${searchQuery}” | LeosTrend` : collectionEntry.title}
description={collectionEntry.description}
path={collectionUrl}
image={seoProducts[0]?.imageUrl || seoProducts[0]?.image}
noindex={Boolean(searchQuery) || (!productsLoading && seoProducts.length === 0)}
jsonLd={[
breadcrumbLd([{ name: "Home", path: "/" }, { name: collectionEntry.label, path: collectionUrl }]),
...(seoProducts.length > 0 ? [itemListLd(seoProducts)] : []),
...(collectionEntry.faq?.length ? [faqLd(collectionEntry.faq)] : []),
]}
/>

<div className="container collection-shell">

<section className="collection-hero">
<nav className="collection-breadcrumb" aria-label="Breadcrumb">
<Link to="/">Home</Link>
<span aria-hidden="true">/</span>
<span aria-current="page">{collectionEntry.label}</span>
</nav>
<p className="collection-kicker">Curated Drop</p>

<h1 className="collection-title">
{collectionEntry.label}
</h1>

<p className="collection-subtitle">
{collectionEntry.intro}
</p>
{searchQuery && (
<p className="collection-search-note">
Results for “{searchQuery}”{" "}
<button type="button" className="collection-search-clear" onClick={clearSearch}>Clear search</button>
</p>
)}
{!productsLoading && (
<p className="collection-count" aria-live="polite">
{filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}
</p>
)}
</section>

<div className="collection-top">

<select
className="sort-select"
aria-label="Sort products"
value={sortBy}
onChange={(e) => setSortBy(e.target.value)}
>
<option value="featured">Featured</option>
<option value="newest">Newest</option>
<option value="price-asc">Price Low to High</option>
<option value="price-desc">Price High to Low</option>
<option value="discount">Discount</option>
</select>

<button
type="button"
className={`mobile-filters-trigger${mobileFiltersOpen ? " open" : ""}`}
onClick={() => setMobileFiltersOpen((prev) => !prev)}
aria-expanded={mobileFiltersOpen}
aria-controls="mobile-collection-filters-panel"
>
<span className="mobile-filters-trigger-copy">
<span className="mobile-filters-trigger-title">Filters</span>
<span className="mobile-filters-trigger-summary">{activeFilterCount > 0 ? `${activeFilterCount} active` : categoryLabel}</span>
</span>
<FaChevronDown className="mobile-filters-trigger-icon" aria-hidden="true" />
</button>

</div>

{mobileFiltersOpen && (
<div id="mobile-collection-filters-panel" className="mobile-filters-panel">
{renderFiltersContent("mobile")}
</div>
)}

<div className="collection-layout">

{/* FILTER SIDEBAR */}

<div className="collection-sidebar">
<button
type="button"
className={`filters-panel-toggle${filtersPanelOpen ? " open" : ""}`}
onClick={() => setFiltersPanelOpen((prev) => !prev)}
aria-expanded={filtersPanelOpen}
aria-controls="collection-filters-panel"
>
<span className="filters-panel-copy">
<span className="filters-panel-title">Filters</span>
<span className="filters-panel-summary">{categoryLabel}</span>
</span>
<FaChevronDown className="filters-panel-icon" aria-hidden="true" />
</button>

{filtersPanelOpen && (
<div id="collection-filters-panel" className="filters-panel-body">
{renderFiltersContent("desktop")}
</div>
)}

</div>

{/* PRODUCT GRID */}

<div className="collection-grid">

{productsLoading && filteredProducts.length === 0 && (
[...Array(6)].map((_,i) => (
<div key={i} className="collection-skeleton-card">
<div className="skel skel-image" />
<div className="skel-body">
<div className="skel skel-line skel-brand" />
<div className="skel skel-line skel-title" />
<div className="skel skel-line skel-price" />
<div className="skel skel-line skel-btn" />
</div>
</div>
))
)}

{!productsLoading && filteredProducts.length===0 && (
<div className="collection-empty" role="status">
<h2>Nothing matches yet</h2>
<p>{searchQuery ? `Nothing matches “${searchQuery}”. Try a shorter word, or browse everything.` : activeFilterCount > 0 ? "No products match these filters. Try removing one." : `There are no ${categoryLabel.toLowerCase()} pieces in stock right now. New drops land often.`}</p>
<div className="collection-empty-actions">
{activeFilterCount > 0 && (
<button type="button" className="add-cart-btn" onClick={clearFilters}>Clear filters</button>
)}
<Link className="collection-empty-link" to="/collections/all">Browse all products</Link>
</div>
</div>
)}

{filteredProducts.map(product=>{

// Only show a discount when a real MRP above the selling price exists.
const hasDiscount = Number(product.mrp) > Number(product.price);
const discount = hasDiscount
? Math.round((1 - Number(product.price) / Number(product.mrp)) * 100)
: 0;

return(

<ProductTilt key={product.id}>

<div
className="collection-card"
data-wishlist-anchor-id={product.id}
style={{cursor:"pointer"}}
onClick={(event) => {
	if (isInteractiveTarget(event.target)) return;
	navigateToPageStart(navigate, productPath(product));
}}
>

<div className={`collection-image${isSoldOut(product) ? " is-sold-out" : ""}`}>

<ProductBadges product={product} isNew={newIds.has(String(product.id))} discount={hasDiscount ? discount : 0} />

<button
type="button"
className={`collection-wishlist ${isWishlisted(product.id) ? "active" : ""}`}
data-prevent-card-nav="true"
onPointerDown={(event) => {
	event.preventDefault();
	event.stopPropagation();
}}
onClick={async (event) => {
	event.preventDefault();
	event.stopPropagation();
	event.currentTarget.blur();

	if (isWishlistLoading?.(product)) return;

	await toggleWishlist?.(product, {
		anchorElement: event.currentTarget.closest("[data-wishlist-anchor-id]"),
		triggerElement: event.currentTarget,
	});
}}
disabled={isWishlistLoading?.(product)}
aria-label={isWishlisted(product.id) ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
aria-pressed={isWishlisted(product.id)}
>
{isWishlisted(product.id) ? <FaHeart/> : <FaRegHeart/>}
</button>

<div className="collection-image-link">
<img src={getOptimizedImageUrl(product.image, { width: 600, height: 750, dpr: 1 })} srcSet={[360, 600, 900].map((w) => `${getOptimizedImageUrl(product.image, { width: w, height: Math.round(w * 1.25), dpr: 1 })} ${w}w`).join(", ")} sizes="(min-width: 1024px) 25vw, 50vw" alt={product.name} loading="lazy" decoding="async" width="760" height="950"/>
</div>

</div>

<div className="collection-info">

<div className="brand">
{product.brand}
</div>

<Link className="product-name" to={productPath(product)}>
{product.name}
</Link>

<div className="price-row">

<span className="price">
₹{product.price}
</span>

{hasDiscount && (
<span className="mrp">
₹{product.mrp}
</span>
)}

</div>

{product.rating && product.rating !== "New" && (
<div className="rating">
{product.rating}
</div>
)}

<button
type="button"
className="add-cart-btn"
data-prevent-card-nav="true"
onClick={(e) => { e.stopPropagation(); addToCart(product); }}
disabled={typeof product.stock === "number" && product.stock <= 0}
>
{isSoldOut(product) ? "Sold Out" : "Add to Cart"}
</button>

</div>

</div>

</ProductTilt>

);

})}

</div>

</div>

{Boolean(collectionEntry.body?.length || collectionEntry.faq?.length) && (
<section className="collection-guide" aria-labelledby="collection-guide-title">
{collectionEntry.body?.length > 0 && (
<div className="collection-guide-copy">
<h2 id="collection-guide-title">About {collectionEntry.slug === "all" ? "LeosTrend" : collectionEntry.label.toLowerCase()}</h2>
{collectionEntry.body.map((paragraph) => <p key={paragraph.slice(0, 32)}>{paragraph}</p>)}
</div>
)}
{collectionEntry.faq?.length > 0 && (
<div className="collection-guide-faq">
<h2 id={collectionEntry.body?.length ? undefined : "collection-guide-title"}>Questions</h2>
{collectionEntry.faq.map((item) => (
<details key={item.q} className="collection-faq-item">
<summary>{item.q}</summary>
<p>{item.a}</p>
</details>
))}
</div>
)}
<p className="collection-guide-links">
{collectionEntry.slug !== "oversized-t-shirts" && <Link to="/collections/oversized-t-shirts">Oversized t-shirts</Link>}
{collectionEntry.slug !== "sweatshirts" && <Link to="/collections/sweatshirts">Sweatshirts</Link>}
{collectionEntry.slug !== "all" && <Link to="/collections/all">All products</Link>}
<Link to="/about">Our story</Link>
</p>
</section>
)}

</div>

</div>

);

}

export default Collection;