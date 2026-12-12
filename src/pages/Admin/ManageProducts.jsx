import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import AdminSidebar from "../../components/AdminSidebar";
import {
  getAdminAuthHeaders,
  normalizeProduct,
  notifyProductsUpdated,
  PRODUCTS_API_URL,
  resolveImageUrl,
} from "../../utils/api";
import "./Admin.css";

const parseSizesValue = (value) =>
  String(value || "")
    .split(",")
    .map((size) => size.trim().toUpperCase())
    .filter(Boolean);

const parseSizeStockValue = (value) => {
  if (!value) return {};

  if (typeof value === "object" && !Array.isArray(value)) {
    return Object.entries(value).reduce((accumulator, [rawSize, rawQty]) => {
      const size = String(rawSize || "").trim().toUpperCase();
      const quantity = Math.trunc(Number(rawQty));
      if (!size || !Number.isInteger(quantity) || quantity < 0) return accumulator;
      accumulator[size] = quantity;
      return accumulator;
    }, {});
  }

  const raw = String(value || "").trim();
  if (!raw) return {};

  try {
    return parseSizeStockValue(JSON.parse(raw));
  } catch {
    return raw.split(/[\n,]/).reduce((accumulator, entry) => {
      const [rawSize, rawQty] = String(entry || "").split(":");
      const size = String(rawSize || "").trim().toUpperCase();
      const quantity = Math.trunc(Number(rawQty));
      if (!size || !Number.isInteger(quantity) || quantity < 0) return accumulator;
      accumulator[size] = quantity;
      return accumulator;
    }, {});
  }
};

const serializeSizeStockValue = (sizeStockMap, sizes) => {
  const allowedSizes = new Set((Array.isArray(sizes) ? sizes : []).map((size) => String(size).toUpperCase()));
  const normalized = Object.entries(sizeStockMap || {}).reduce((accumulator, [rawSize, rawQty]) => {
    const size = String(rawSize || "").trim().toUpperCase();
    const quantity = Math.trunc(Number(rawQty));

    if (!size || !allowedSizes.has(size) || !Number.isInteger(quantity) || quantity < 0) {
      return accumulator;
    }

    accumulator[size] = quantity;
    return accumulator;
  }, {});

  return Object.keys(normalized).length > 0 ? JSON.stringify(normalized) : "";
};

const sumSizeStockValue = (sizeStockMap) =>
  Object.values(sizeStockMap || {}).reduce((sum, qty) => sum + Math.max(0, Math.trunc(Number(qty) || 0)), 0);

const parseSizeChartValue = (value) => {
  if (!value) return {};

  if (typeof value === "object" && !Array.isArray(value)) {
    return Object.entries(value).reduce((accumulator, [rawSize, rawValue]) => {
      const size = String(rawSize || "").trim().toUpperCase();
      const measurement = Number(rawValue);
      if (!size || !Number.isFinite(measurement) || measurement <= 0) return accumulator;
      accumulator[size] = Number(measurement.toFixed(2));
      return accumulator;
    }, {});
  }

  const raw = String(value || "").trim();
  if (!raw) return {};

  try {
    return parseSizeChartValue(JSON.parse(raw));
  } catch {
    return raw.split(/[\n,]/).reduce((accumulator, entry) => {
      const [rawSize, rawValue] = String(entry || "").split(":");
      const size = String(rawSize || "").trim().toUpperCase();
      const measurement = Number(rawValue);
      if (!size || !Number.isFinite(measurement) || measurement <= 0) return accumulator;
      accumulator[size] = Number(measurement.toFixed(2));
      return accumulator;
    }, {});
  }
};

const serializeSizeChartValue = (sizeChartMap, sizes) => {
  const allowedSizes = new Set((Array.isArray(sizes) ? sizes : []).map((size) => String(size).toUpperCase()));
  const normalized = Object.entries(sizeChartMap || {}).reduce((accumulator, [rawSize, rawValue]) => {
    const size = String(rawSize || "").trim().toUpperCase();
    const measurement = Number(rawValue);

    if (!size || !allowedSizes.has(size) || !Number.isFinite(measurement) || measurement <= 0) {
      return accumulator;
    }

    accumulator[size] = Number(measurement.toFixed(2));
    return accumulator;
  }, {});

  return Object.keys(normalized).length > 0 ? JSON.stringify(normalized) : "";
};

const initialDraft = {
  name: "",
  price: "",
  mrp: "",
  brand: "LeosTrend",
  category: "oversized",
  description: "",
  sizes: "",
  sizeStock: "",
  sizeChart: "",
  colors: "",
  stock: "",
  material: "",
  fit: "",
  careInstructions: "",
  sku: "",
  rating: "New",
  galleryImages: "",
  isTrending: false,
  trendingPosition: "1",
};

function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState("");
  const [draft, setDraft] = useState(initialDraft);
  const [imageFile, setImageFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [imagePreview, setImagePreview] = useState("");
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [searchTerm, setSearchTerm] = useState(() => localStorage.getItem("admin_searchTerm") || "");
  const [categoryFilter, setCategoryFilter] = useState(() => localStorage.getItem("admin_categoryFilter") || "all");

  const draftSizes = useMemo(() => parseSizesValue(draft.sizes), [draft.sizes]);
  const draftSizeStock = useMemo(() => parseSizeStockValue(draft.sizeStock), [draft.sizeStock]);
  const draftSizeChart = useMemo(() => parseSizeChartValue(draft.sizeChart), [draft.sizeChart]);
  const draftHasSizeStockEntries = Object.keys(draftSizeStock).length > 0;

  useEffect(() => {
    localStorage.setItem("admin_searchTerm", searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    localStorage.setItem("admin_categoryFilter", categoryFilter);
  }, [categoryFilter]);

  const getTrendingSortValue = (product) => {
    const position = Number(product.trendingPosition);
    return Number.isInteger(position) && position > 0 ? position : Number.MAX_SAFE_INTEGER;
  };

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return products
      .map((product, index) => ({ product, index }))
      .filter(({ product }) => {
        const matchesCategory = categoryFilter === "all" || product.category === categoryFilter;
        const matchesSearch =
          !query ||
          product.name.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
      })
      .sort((left, right) => {
        if (left.product.category === right.product.category) {
          if (left.product.isTrending !== right.product.isTrending) {
            return left.product.isTrending ? -1 : 1;
          }

          if (left.product.isTrending && right.product.isTrending) {
            const positionDifference = getTrendingSortValue(left.product) - getTrendingSortValue(right.product);
            if (positionDifference !== 0) {
              return positionDifference;
            }
          }
        }

        return left.index - right.index;
      })
      .map(({ product }) => product);
  }, [products, searchTerm, categoryFilter]);

  const metrics = useMemo(() => {
    const outOfStock = products.filter((product) => product.stock === 0).length;
    const lowStock = products.filter((product) => product.stock > 0 && product.stock <= 10).length;

    return {
      total: products.length,
      visible: filteredProducts.length,
      outOfStock,
      lowStock,
    };
  }, [products, filteredProducts]);

  const formatList = (items) => {
    if (!Array.isArray(items) || items.length === 0) {
      return "Not set";
    }

    return items.join(", ");
  };

  const formatTrendingPosition = (value) => {
    const position = Number(value);
    if (!Number.isInteger(position) || position < 1) {
      return "";
    }

    if (position === 1) return "1st card";
    if (position === 2) return "2nd card";
    if (position === 3) return "3rd card";
    return `${position}th card`;
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(PRODUCTS_API_URL, {
        // _ts skips the browser cache so stock changes show at once.
        params: { view: "full", _ts: Date.now() },
      });
      setProducts(response.data.map(normalizeProduct));
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // ---- Quick stock actions (Sold out / Restock) ----
  const [restockId, setRestockId] = useState("");
  const [restockValues, setRestockValues] = useState({});
  const [stockBusyId, setStockBusyId] = useState("");
  const [stockNotice, setStockNotice] = useState("");

  const productSizeList = (product) => {
    const sizes = (Array.isArray(product.sizes) ? product.sizes : [])
      .map((size) => String(size).trim().toUpperCase())
      .filter(Boolean);
    return sizes.length ? sizes : Object.keys(product.sizeStock || {});
  };

  const saveQuickStock = async (product, sizeStockMap, successText) => {
    const sizes = productSizeList(product);
    const cleaned = sizes.reduce((accumulator, size) => {
      const qty = Math.max(0, Math.trunc(Number(sizeStockMap[size]) || 0));
      accumulator[size] = qty;
      return accumulator;
    }, {});
    const total = sumSizeStockValue(cleaned);

    try {
      setStockBusyId(product._id);
      setError("");
      const formData = new FormData();
      formData.append("sizes", sizes.join(","));
      if (sizes.length) {
        formData.append("sizeStock", JSON.stringify(cleaned));
      }
      formData.append("stock", String(sizes.length ? total : Math.max(0, Math.trunc(Number(sizeStockMap.__total) || 0))));

      await axios.put(`${PRODUCTS_API_URL}/${product._id}`, formData, {
        headers: { ...getAdminAuthHeaders() },
      });

      await loadProducts();
      notifyProductsUpdated();
      setRestockId("");
      setStockNotice(successText);
      window.setTimeout(() => setStockNotice(""), 4000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update stock");
    } finally {
      setStockBusyId("");
    }
  };

  const markSoldOut = (product) => {
    if (!window.confirm(`Mark "${product.name}" as SOLD OUT? Stock for every size becomes 0.`)) return;
    const zeros = productSizeList(product).reduce((accumulator, size) => ({ ...accumulator, [size]: 0 }), { __total: 0 });
    saveQuickStock(product, zeros, `${product.name} is now sold out.`);
  };

  const openRestock = (product) => {
    const current = product.sizeStock || {};
    const values = productSizeList(product).reduce((accumulator, size) => {
      const key = Object.keys(current).find((k) => k.toUpperCase() === size);
      accumulator[size] = key !== undefined ? String(current[key]) : "";
      return accumulator;
    }, {});
    if (!productSizeList(product).length) values.__total = String(product.stock || 0);
    setRestockValues(values);
    setRestockId(product._id);
  };

  const fillRestock = (amount) => {
    setRestockValues((prev) =>
      Object.keys(prev).reduce((accumulator, key) => ({ ...accumulator, [key]: String(amount) }), {})
    );
  };

  const handleDelete = async (id) => {
    const target = products.find((item) => item._id === id);
    if (!window.confirm(`Delete "${target?.name || "this product"}" permanently? This cannot be undone.`)) return;
    try {
      await axios.delete(`${PRODUCTS_API_URL}/${id}`, {
        headers: {
          ...getAdminAuthHeaders(),
        },
      });

      setProducts((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete product");
    }
  };

  const startEdit = (product) => {
    setEditingId(product._id);
    setDraft({
      name: product.name,
      price: String(product.price),
      mrp: String(product.mrp || ""),
      brand: product.brand || "LeosTrend",
      category: product.category,
      description: product.description || "",
      sizes: Array.isArray(product.sizes) ? product.sizes.join(",") : "",
      sizeStock: serializeSizeStockValue(product.sizeStock || {}, parseSizesValue(product.sizes?.join(",") || "")),
      sizeChart: serializeSizeChartValue(product.sizeChart || {}, parseSizesValue(product.sizes?.join(",") || "")),
      colors: Array.isArray(product.colors) ? product.colors.join(",") : "",
      stock: String(product.stock),
      material: product.material || "",
      fit: product.fit || "",
      careInstructions: product.careInstructions || "",
      sku: product.sku || "",
      rating: product.rating || "New",
      galleryImages: Array.isArray(product.galleryImages) ? product.galleryImages.join("\n") : "",
      isTrending: Boolean(product.isTrending),
      trendingPosition: String(product.trendingPosition || 1),
    });
    setImageFile(null);
    setImagePreview(product.image || "");
    setGalleryFiles([]);
    setGalleryPreviews(Array.isArray(product.galleryImages) ? product.galleryImages : []);
  };

  const cancelEdit = () => {
    setEditingId("");
    setDraft(initialDraft);
    setImageFile(null);
    setGalleryFiles([]);
    setImagePreview("");
    setGalleryPreviews([]);
  };

  const handleDraftChange = (event) => {
    const { name, value, type, checked } = event.target;
    setDraft((prev) => {
      const nextValue = type === "checkbox" ? checked : value;

      if (name !== "sizes") {
        return { ...prev, [name]: nextValue };
      }

      const nextSizes = parseSizesValue(nextValue);
      const nextSizeStock = serializeSizeStockValue(parseSizeStockValue(prev.sizeStock), nextSizes);
      const nextSizeChart = serializeSizeChartValue(parseSizeChartValue(prev.sizeChart), nextSizes);

      return {
        ...prev,
        sizes: nextValue,
        sizeStock: nextSizeStock,
        sizeChart: nextSizeChart,
      };
    });
  };

  const updateDraftSizeStock = (size, rawValue) => {
    setDraft((prev) => {
      const nextMap = { ...parseSizeStockValue(prev.sizeStock) };
      const normalizedSize = String(size || "").trim().toUpperCase();

      if (!normalizedSize) {
        return prev;
      }

      if (rawValue === "") {
        delete nextMap[normalizedSize];
      } else {
        nextMap[normalizedSize] = Math.max(0, Math.trunc(Number(rawValue) || 0));
      }

      const normalizedSizeStock = serializeSizeStockValue(nextMap, parseSizesValue(prev.sizes));
      const normalizedMap = parseSizeStockValue(normalizedSizeStock);
      const totalFromSizes = sumSizeStockValue(normalizedMap);

      return {
        ...prev,
        sizeStock: normalizedSizeStock,
        stock: Object.keys(normalizedMap).length > 0 ? String(totalFromSizes) : prev.stock,
      };
    });
  };

  const updateDraftSizeChart = (size, rawValue) => {
    setDraft((prev) => {
      const nextMap = { ...parseSizeChartValue(prev.sizeChart) };
      const normalizedSize = String(size || "").trim().toUpperCase();

      if (!normalizedSize) {
        return prev;
      }

      if (rawValue === "") {
        delete nextMap[normalizedSize];
      } else {
        const nextValue = Number(rawValue);
        if (!Number.isFinite(nextValue) || nextValue <= 0) {
          return prev;
        }
        nextMap[normalizedSize] = Number(nextValue.toFixed(2));
      }

      return {
        ...prev,
        sizeChart: serializeSizeChartValue(nextMap, parseSizesValue(prev.sizes)),
      };
    });
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleGalleryChange = (event) => {
    const files = Array.from(event.target.files || []);
    setGalleryFiles(files);
    setGalleryPreviews(files.map((file) => URL.createObjectURL(file)));
  };

  const saveEdit = async () => {
    try {
      const normalizedSizeStock = serializeSizeStockValue(draftSizeStock, draftSizes);
      const normalizedSizeStockMap = parseSizeStockValue(normalizedSizeStock);
      const totalFromSizes = sumSizeStockValue(normalizedSizeStockMap);
      const normalizedSizeChart = serializeSizeChartValue(draftSizeChart, draftSizes);

      const formData = new FormData();
      formData.append("name", draft.name);
      formData.append("price", draft.price);
      formData.append("mrp", draft.mrp);
      formData.append("brand", draft.brand);
      formData.append("category", draft.category);
      formData.append("description", draft.description);
      formData.append("sizes", draft.sizes);
      formData.append("sizeStock", normalizedSizeStock);
      formData.append("sizeChart", normalizedSizeChart);
      formData.append("colors", draft.colors);
      formData.append("stock", Object.keys(normalizedSizeStockMap).length > 0 ? String(totalFromSizes) : draft.stock);
      formData.append("material", draft.material);
      formData.append("fit", draft.fit);
      formData.append("careInstructions", draft.careInstructions);
      formData.append("sku", draft.sku);
      formData.append("rating", draft.rating);
      formData.append("galleryImages", draft.galleryImages);
      formData.append("isTrending", draft.isTrending ? "true" : "false");
      formData.append("trendingPosition", draft.isTrending ? draft.trendingPosition : "");

      if (imageFile) {
        formData.append("image", imageFile);
      }

      galleryFiles.forEach((file) => formData.append("galleryImages", file));

      const response = await axios.put(`${PRODUCTS_API_URL}/${editingId}`, formData, {
        headers: {
          ...getAdminAuthHeaders(),
        },
      });

      normalizeProduct(response.data);
      await loadProducts();
      notifyProductsUpdated();
      cancelEdit();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update product");
    }
  };

  const updateTrendingState = async (product, { isTrending, trendingPosition, errorMessage }) => {
    try {
      setError("");
      const formData = new FormData();
      formData.append("isTrending", isTrending ? "true" : "false");
      formData.append("trendingPosition", isTrending ? String(trendingPosition) : "");

      const response = await axios.put(`${PRODUCTS_API_URL}/${product._id}`, formData, {
        headers: {
          ...getAdminAuthHeaders(),
        },
      });

      normalizeProduct(response.data);
      await loadProducts();
      notifyProductsUpdated();
    } catch (err) {
      setError(err.response?.data?.message || errorMessage);
    }
  };

  const moveToTrendingCard = async (product, trendingPosition) => {
    await updateTrendingState(product, {
      isTrending: true,
      trendingPosition,
      errorMessage: "Failed to update Trending Now card",
    });
  };

  const removeFromTrending = async (product) => {
    await updateTrendingState(product, {
      isTrending: false,
      trendingPosition: "",
      errorMessage: "Failed to remove product from Trending Now",
    });
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-content">
        <header className="admin-head">
          <h1>Manage Products</h1>
          <p>Refine inventory, adjust pricing, and keep your catalog presentation sharp.</p>
        </header>

        <section className="manage-products-toolbar">
          <div className="admin-metrics-grid">
            <article className="admin-metric-card">
              <span>Total Products</span>
              <strong>{metrics.total}</strong>
            </article>
            <article className="admin-metric-card">
              <span>Visible Results</span>
              <strong>{metrics.visible}</strong>
            </article>
            <article className="admin-metric-card warning">
              <span>Low Stock (1-10)</span>
              <strong>{metrics.lowStock}</strong>
            </article>
            <article className="admin-metric-card danger">
              <span>Out of Stock</span>
              <strong>{metrics.outOfStock}</strong>
            </article>
          </div>

          <div className="admin-filters-row">
            <label>
              Search
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search by name or description"
              />
            </label>

            <label>
              Category
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
              >
                <option value="all">All categories</option>
                <option value="oversized">Oversized</option>
                <option value="sweatshirts">Sweatshirts</option>
                <option value="hoodies">Hoodies</option>
                <option value="zip">Zip Sweatshirts</option>
              </select>
            </label>
          </div>
        </section>

        {error && <p className="error-msg">{error}</p>}
        {stockNotice && <p className="quick-stock-notice" role="status">{stockNotice}</p>}

        {loading ? (
          <p>Loading products...</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table admin-table-mobile-cards">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const isEditing = editingId === product._id;

                  return (
                    <tr key={product._id}>
                      <td data-label="Name">
                        {isEditing ? (
                          <div className="edit-fields-grid">
                            <input
                              name="name"
                              value={draft.name}
                              onChange={handleDraftChange}
                              placeholder="Name"
                            />
                            <select
                              name="category"
                              value={draft.category}
                              onChange={handleDraftChange}
                            >
                              <option value="oversized">Oversized</option>
                              <option value="sweatshirts">Sweatshirts</option>
                              <option value="hoodies">Hoodies</option>
                              <option value="zip">Zip Sweatshirts</option>
                            </select>
                            <input
                              name="sizes"
                              value={draft.sizes}
                              onChange={handleDraftChange}
                              placeholder="Sizes (S,M,L)"
                            />
                            <div className="full-width">
                              <label style={{ display: "block", marginBottom: 8 }}>Size-wise Stock</label>
                              <div className="edit-fields-grid" style={{ marginBottom: 0 }}>
                                {draftSizes.map((size) => (
                                  <label key={`edit-size-stock-${size}`}>
                                    {size} Stock
                                    <input
                                      type="number"
                                      min="0"
                                      value={
                                        Object.prototype.hasOwnProperty.call(draftSizeStock, size)
                                          ? String(draftSizeStock[size])
                                          : ""
                                      }
                                      onChange={(event) => updateDraftSizeStock(size, event.target.value)}
                                      placeholder="0"
                                    />
                                  </label>
                                ))}
                              </div>
                            </div>
                            <div className="full-width">
                              <label style={{ display: "block", marginBottom: 8 }}>Size Chart (Chest in inches)</label>
                              <div className="edit-fields-grid" style={{ marginBottom: 0 }}>
                                {draftSizes.map((size) => (
                                  <label key={`edit-size-chart-${size}`}>
                                    {size} Chest
                                    <input
                                      type="number"
                                      min="1"
                                      step="0.5"
                                      value={
                                        Object.prototype.hasOwnProperty.call(draftSizeChart, size)
                                          ? String(draftSizeChart[size])
                                          : ""
                                      }
                                      onChange={(event) => updateDraftSizeChart(size, event.target.value)}
                                      placeholder="39"
                                    />
                                  </label>
                                ))}
                              </div>
                            </div>
                            <input
                              name="colors"
                              value={draft.colors}
                              onChange={handleDraftChange}
                              placeholder="Colors (Black,White)"
                            />
                            <textarea
                              name="description"
                              value={draft.description}
                              onChange={handleDraftChange}
                              placeholder="Description"
                              className="admin-edit-textarea"
                            />
                            <input
                              name="material"
                              value={draft.material}
                              onChange={handleDraftChange}
                              placeholder="Material (e.g. 100% Cotton)"
                            />
                            <select name="fit" value={draft.fit} onChange={handleDraftChange}>
                              <option value="">Fit type...</option>
                              <option value="Oversized">Oversized</option>
                              <option value="Relaxed">Relaxed</option>
                              <option value="Regular">Regular</option>
                              <option value="Slim">Slim</option>
                              <option value="Boxy">Boxy</option>
                            </select>
                            <input
                              name="careInstructions"
                              value={draft.careInstructions}
                              onChange={handleDraftChange}
                              placeholder="Care instructions"
                            />
                            <input
                              name="brand"
                              value={draft.brand}
                              onChange={handleDraftChange}
                              placeholder="Brand"
                            />
                            <input
                              type="number"
                              name="mrp"
                              value={draft.mrp}
                              onChange={handleDraftChange}
                              placeholder="MRP (original price)"
                            />
                            <input
                              name="sku"
                              value={draft.sku}
                              onChange={handleDraftChange}
                              placeholder="SKU (e.g. LT-OVR-001)"
                            />
                            <select name="rating" value={draft.rating} onChange={handleDraftChange}>
                              <option value="New">New</option>
                              <option value="Bestseller">Bestseller</option>
                              <option value="Hot">Hot</option>
                              <option value="Limited">Limited</option>
                              <option value="Sale">Sale</option>
                            </select>
                            {/* Main product image upload (keep for main image) */}
                            <input type="file" accept="image/*" onChange={handleImageChange} />
                            {/* Gallery image URLs only, no file upload */}
                            <label style={{fontWeight:600, marginTop:'1em'}}>Gallery Image URLs</label>
                            <textarea
                              name="galleryImages"
                              value={draft.galleryImages}
                              onChange={handleDraftChange}
                              placeholder="Paste extra image URLs separated by commas or new lines"
                              className="admin-edit-textarea"
                            />
                            <div className="trending-toggle-card">
                              <div className="trending-toggle-inner">
                                <div className="trending-toggle-info">
                                  <span className="trending-toggle-icon">🔥</span>
                                  <div>
                                    <p className="trending-toggle-title">Feature in Trending Now</p>
                                    <p className="trending-toggle-desc">Show this product in the Trending Now homepage section.</p>
                                  </div>
                                </div>
                                <label className="trending-switch" aria-label="Feature in Trending Now">
                                  <input
                                    type="checkbox"
                                    name="isTrending"
                                    checked={Boolean(draft.isTrending)}
                                    onChange={handleDraftChange}
                                  />
                                  <span className="trending-switch-track">
                                    <span className="trending-switch-thumb" />
                                  </span>
                                </label>
                              </div>
                              {draft.isTrending && (
                                <>
                                  <p className="trending-toggle-active-note">✦ Will appear in the selected Trending Now card on homepage.</p>
                                  <label>
                                    Trending card position
                                    <select
                                      name="trendingPosition"
                                      value={draft.trendingPosition}
                                      onChange={handleDraftChange}
                                    >
                                      <option value="1">1st card</option>
                                      <option value="2">2nd card</option>
                                      <option value="3">3rd card</option>
                                      <option value="4">4th card</option>
                                    </select>
                                  </label>
                                </>
                              )}
                            </div>
                            {imagePreview && (
                              <img
                                src={resolveImageUrl(imagePreview)}
                                alt="Product preview"
                                className="admin-edit-image-preview"
                              />
                            )}
                            {galleryPreviews.length > 0 && (
                              <div className="admin-edit-gallery-grid">
                                {galleryPreviews.map((preview, index) => (
                                  <img
                                    key={`${preview}-${index}`}
                                    src={resolveImageUrl(preview)}
                                    alt={`Gallery preview ${index + 1}`}
                                    className="admin-edit-image-preview"
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="admin-product-cell">
                            <img
                              src={resolveImageUrl(product.image)}
                              alt={product.name}
                              className="admin-product-thumb"
                            />
                            <div>
                              <p className="admin-product-title">
                                {product.name}
                                {product.isTrending && (
                                  <span className="trending-badge-pill">
                                    🔥 Trending {product.trendingPosition ? `• ${formatTrendingPosition(product.trendingPosition)}` : ""}
                                  </span>
                                )}
                              </p>
                              <p className="admin-product-meta">Sizes: {formatList(product.sizes)}</p>
                              <p className="admin-product-meta">Colors: {formatList(product.colors)}</p>
                              <p className="admin-product-meta">Gallery: {Array.isArray(product.galleryImages) ? product.galleryImages.length : 0} extra</p>
                              {product.isTrending && (
                                <p className="admin-product-meta admin-trending-meta">
                                  Removing this product from Trending Now will automatically show the previous collection item in that card.
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </td>
                      <td data-label="Category">
                        <span className="admin-category-pill">{product.category}</span>
                      </td>
                      <td data-label="Price">
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            name="price"
                            value={draft.price}
                            onChange={handleDraftChange}
                          />
                        ) : (
                          <span className="admin-price-value">Rs {product.price}</span>
                        )}
                      </td>
                      <td data-label="Stock">
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            name="stock"
                            value={draft.stock}
                            onChange={handleDraftChange}
                            readOnly={draftHasSizeStockEntries}
                          />
                        ) : restockId === product._id ? (
                          <div className="quick-stock-panel">
                            <p className="quick-stock-title">Restock – units per size</p>
                            <div className="quick-stock-inputs">
                              {Object.keys(restockValues).map((size) => (
                                <label key={`restock-${product._id}-${size}`}>
                                  <span>{size === "__total" ? "Total" : size}</span>
                                  <input
                                    type="number"
                                    min="0"
                                    inputMode="numeric"
                                    value={restockValues[size]}
                                    onChange={(event) =>
                                      setRestockValues((prev) => ({ ...prev, [size]: event.target.value }))
                                    }
                                  />
                                </label>
                              ))}
                            </div>
                            <div className="quick-stock-presets">
                              <span>Set all to:</span>
                              {[5, 10, 20, 30].map((amount) => (
                                <button key={amount} type="button" className="btn-slot" onClick={() => fillRestock(amount)}>
                                  {amount}
                                </button>
                              ))}
                            </div>
                            <div className="quick-stock-actions">
                              <button
                                type="button"
                                className="btn-primary"
                                disabled={stockBusyId === product._id}
                                onClick={() => saveQuickStock(product, restockValues, `${product.name} restocked.`)}
                              >
                                {stockBusyId === product._id ? "Saving..." : "Save stock"}
                              </button>
                              <button type="button" className="btn-ghost" onClick={() => setRestockId("")}>
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="quick-stock-cell">
                            <span
                              className={`admin-stock-badge ${
                                product.stock === 0 ? "danger" : product.stock <= 10 ? "warning" : "safe"
                              }`}
                            >
                              {product.stock === 0 ? "SOLD OUT" : product.stock}
                            </span>
                            {product.sizeStock && Object.keys(product.sizeStock).length > 0 && (
                              <div className="quick-stock-sizes">
                                {productSizeList(product).map((size) => {
                                  const key = Object.keys(product.sizeStock).find((k) => k.toUpperCase() === size);
                                  const qty = key !== undefined ? Number(product.sizeStock[key]) : 0;
                                  return (
                                    <span key={`${product._id}-chip-${size}`} className={`quick-size-chip ${qty === 0 ? "is-empty" : ""}`}>
                                      {size}: {qty}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                            <div className="quick-stock-buttons">
                              {product.stock > 0 && (
                                <button
                                  type="button"
                                  className="btn-soldout"
                                  disabled={stockBusyId === product._id}
                                  onClick={() => markSoldOut(product)}
                                >
                                  Mark sold out
                                </button>
                              )}
                              <button
                                type="button"
                                className="btn-restock"
                                disabled={stockBusyId === product._id}
                                onClick={() => openRestock(product)}
                              >
                                Restock
                              </button>
                            </div>
                          </div>
                        )}
                      </td>
                      <td data-label="Actions" className="table-actions">
                        {isEditing ? (
                          <>
                            <button type="button" className="btn-primary" onClick={saveEdit}>
                              Save
                            </button>
                            <button type="button" className="btn-ghost" onClick={cancelEdit}>
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn-primary"
                              onClick={() => startEdit(product)}
                            >
                              Edit
                            </button>
                            <div className="trending-card-actions" aria-label="Trending card position controls">
                              {[1, 2, 3, 4].map((position) => {
                                const isActiveCard = product.isTrending && Number(product.trendingPosition) === position;

                                return (
                                  <button
                                    key={`${product._id}-card-${position}`}
                                    type="button"
                                    className={`btn-slot ${isActiveCard ? "is-active" : ""}`}
                                    onClick={() => moveToTrendingCard(product, position)}
                                    disabled={isActiveCard}
                                    title={`Show in ${formatTrendingPosition(position)}`}
                                  >
                                    Card {position}
                                  </button>
                                );
                              })}
                            </div>
                            {product.isTrending && (
                              <button
                                type="button"
                                className="btn-warning"
                                onClick={() => removeFromTrending(product)}
                              >
                                Remove Trending
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn-danger"
                              onClick={() => handleDelete(product._id)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {!filteredProducts.length && (
                  <tr className="admin-empty-row">
                    <td colSpan="5" className="admin-empty-state">
                      No products matched your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

export default ManageProducts;
