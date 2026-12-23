import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Search, ChevronDown, X, Heart, ArrowLeft, SlidersHorizontal } from "lucide-react";
import api from "../../services/api";
import {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
} from "../../features/wishlist/wishlistSlice";

const styles = `
@import url("https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Manrope:wght@600;800&display=swap");

.shop-page {
  --navy: #172b3a;
  --tan: #b58b55;
  --tan-light: #e2c49b;
  --bg: #fbf9f5;
  --soft: #f1ece4;
  --line: #e5ded3;
  --muted: #687278;
  min-height: 100vh;
  background: var(--bg);
  color: var(--navy);
  font-family: "DM Sans", sans-serif;
  padding-bottom: 80px;
}
.shop-page * { box-sizing: border-box; }
.shop-page :focus-visible { outline: 2px solid var(--tan); outline-offset: 3px; }
.shop-wrap { width: min(1280px, 100% - 48px); margin-inline: auto; }

/* Page header */
.shop-head { padding: 18px 0; border-bottom: 1px solid var(--line); }
.shop-back { display: inline-flex; align-items: center; gap: 6px; padding: 0; border: 0; background: none; color: var(--navy); font: 700 13px "DM Sans", sans-serif; cursor: pointer; }
.shop-head h1 { margin: 12px 0 0; font: 800 24px "Manrope", sans-serif; text-transform: capitalize; }
.shop-head h1 span { color: var(--muted); font: 400 15px "DM Sans", sans-serif; text-transform: none; }

/* Two columns: filters on the left, products on the right */
.shop-layout { display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: 28px; align-items: start; }
.shop-filters { position: sticky; top: 16px; max-height: calc(100vh - 32px); overflow-y: auto; padding: 18px 20px 18px 0; border-right: 1px solid var(--line); }
.shop-filter-head { display: flex; justify-content: space-between; align-items: center; font-weight: 700; }
.shop-filter-head button { border: 0; background: none; padding: 4px; color: #8c6b3f; font: 700 12px "DM Sans", sans-serif; cursor: pointer; }
.shop-filters fieldset { margin: 0; padding: 18px 0; border: 0; border-bottom: 1px solid var(--line); }
.shop-filters legend { float: left; width: 100%; margin-bottom: 10px; padding: 0; font-weight: 700; font-size: 14px; }
.shop-filters label { clear: both; display: flex; align-items: center; gap: 10px; padding: 5px 0; font-size: 14px; cursor: pointer; }
.shop-filters label small { color: var(--muted); }
.shop-filters input { width: 16px; height: 16px; margin: 0; accent-color: var(--navy); }
.shop-main { padding-top: 16px; }
.shop-toolbar { display: flex; gap: 12px; margin-bottom: 20px; }
.shop-search, .shop-sort { display: flex; align-items: center; height: 44px; background: #fff; border: 1px solid var(--line); border-radius: 4px; }
.shop-search { flex: 1; min-width: 0; gap: 10px; padding: 0 14px; }
.shop-search:focus-within { border-color: var(--tan); }
.shop-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; font: inherit; color: var(--navy); }
.shop-search input::-webkit-search-cancel-button { display: none; }
.shop-search button { display: grid; border: 0; background: none; padding: 4px; cursor: pointer; color: var(--muted); }
.shop-sort { position: relative; }
.shop-sort select { appearance: none; height: 100%; min-width: 200px; border: 0; background: none; padding: 0 40px 0 14px; font: inherit; color: var(--navy); cursor: pointer; }
.shop-sort svg { position: absolute; right: 13px; pointer-events: none; }
.shop-filter-open { display: none; }

/* Price slider: two range inputs on one track */
.shop-range-values { clear: both; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px; font-size: 13px; font-weight: 700; }
.shop-range { position: relative; height: 28px; margin-top: 8px; }
.shop-range::before, .shop-range-fill { content: ""; position: absolute; top: 12px; height: 4px; border-radius: 4px; }
.shop-range::before { left: 0; right: 0; background: var(--line); }
.shop-range-fill { background: var(--tan); }
.shop-filters .shop-range input { position: absolute; top: 0; left: 0; width: 100%; height: 28px; margin: 0; appearance: none; -webkit-appearance: none; background: none; pointer-events: none; }
.shop-range input::-webkit-slider-thumb { -webkit-appearance: none; width: 22px; height: 22px; border: 3px solid var(--navy); border-radius: 50%; background: #fff; cursor: grab; pointer-events: auto; }
.shop-range input::-moz-range-thumb { width: 16px; height: 16px; border: 3px solid var(--navy); border-radius: 50%; background: #fff; cursor: grab; pointer-events: auto; }

/* Size buttons */
.shop-size-options { clear: both; display: flex; flex-wrap: wrap; gap: 8px; }
.shop-size-btn { min-width: 42px; padding: 9px 12px; border: 1px solid var(--line); border-radius: 4px; background: #fff; color: var(--navy); font: 700 13px "DM Sans", sans-serif; cursor: pointer; }
.shop-size-btn:hover { border-color: var(--navy); }
.shop-size-btn.active { border-color: var(--navy); background: var(--navy); color: #fff; }

/* Products */
.shop-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 44px 22px; }
.shop-card { position: relative; min-width: 0; }
.shop-product {
  display: block;
  width: 100%;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.shop-image {
  display: block;
  position: relative;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border-radius: 4px;
  background: var(--soft);
}
.shop-image img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .6s ease; }
.shop-product:hover img { transform: scale(1.05); }
.shop-image::after {
  content: "";
  position: absolute;
  inset: 10px;
  border: 1.5px dashed #fff;
  opacity: 0;
  transition: opacity .25s;
  pointer-events: none;
}
.shop-product:hover .shop-image::after,
.shop-product:focus-visible .shop-image::after { opacity: .9; }
.shop-off {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 2;
  padding: 6px 10px;
  border-radius: 2px;
  background: var(--navy);
  color: var(--tan-light);
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
}
.shop-name {
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  margin: 14px 0 5px;
  font: 600 15px "Manrope", sans-serif;
}
.shop-price { display: flex; flex-wrap: wrap; gap: 8px; align-items: baseline; font-size: 16px; font-weight: 700; }
.shop-price del { color: var(--muted); font-size: 13px; font-weight: 400; }

/* Wishlist heart */
.shop-wishlist-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 3;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: #fff;
  color: var(--navy);
  box-shadow: 0 2px 8px #0002;
  cursor: pointer;
}
.shop-wishlist-btn:hover { background: var(--soft); }
.shop-wishlist-btn.active { color: #e11d48; }
.shop-wishlist-btn:disabled { opacity: .6; cursor: wait; }
.shop-alert { margin: 0 0 16px; color: #b3261e; font-size: 14px; }

/* Out of stock */
.shop-product.out-of-stock .shop-image { opacity: .65; }
.shop-product.out-of-stock img { filter: grayscale(70%); }
.shop-product.out-of-stock:hover img { transform: none; }
.shop-out-of-stock {
  position: absolute;
  bottom: 62px;
  left: 12px;
  z-index: 2;
  padding: 7px 12px;
  background: #171717;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
}
.shop-stock-message { display: block; margin-top: 7px; color: #c0392b; font-size: 12px; font-weight: 700; }

/* Quick view button: an overlay the same size as the image */
.shop-image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  aspect-ratio: 3 / 4;
  z-index: 2;
  pointer-events: none;
}
.shop-quick-view-btn {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 12px;
  padding: 11px;
  border: 0;
  border-radius: 4px;
  background: #fff;
  color: var(--navy);
  font: 700 12px "DM Sans", sans-serif;
  text-transform: uppercase;
  cursor: pointer;
  opacity: 0;
  transition: opacity .25s;
  pointer-events: auto;
}
.shop-card:hover .shop-quick-view-btn,
.shop-quick-view-btn:focus-visible { opacity: 1; }
@media (hover: none) { .shop-quick-view-btn { opacity: 1; } }

/* Quick view popup */
.shop-modal {
  width: min(720px, 100% - 28px);
  max-height: 90vh;
  margin: auto;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: var(--bg);
  color: var(--navy);
  overflow-y: auto;
}
.shop-modal::backdrop { background: #121f27b3; }
.shop-modal-body { display: grid; grid-template-columns: 1fr 1fr; }
.shop-modal img { display: block; width: 100%; aspect-ratio: 3 / 4; object-fit: cover; }
.shop-modal-info { display: flex; flex-direction: column; gap: 14px; padding: 28px; }
.shop-modal-info h2 { margin: 0; font: 800 24px "Manrope", sans-serif; }
.shop-modal-info p { margin: 0; color: var(--muted); }
.shop-modal-info button {
  padding: 13px;
  border: 1px solid var(--navy);
  border-radius: 4px;
  background: var(--navy);
  color: #fff;
  font: 700 14px "DM Sans", sans-serif;
  cursor: pointer;
}
.shop-modal-info .shop-modal-close { background: none; color: var(--navy); }
@media (max-width: 600px) {
  .shop-modal-body { grid-template-columns: 1fr; }
  .shop-modal img { aspect-ratio: 1; }
  .shop-modal-info { padding: 20px; }
}

/* Image slider on cards and in quick view */
.shop-image-arrow, .shop-modal-arrow { position: absolute; z-index: 4; display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: #fff; color: var(--navy); font-size: 24px; line-height: 1; box-shadow: 0 2px 8px #0002; cursor: pointer; }
.shop-image-arrow { top: 45%; pointer-events: auto; opacity: 0; transition: opacity .2s; }
.shop-image-prev { left: 8px; }
.shop-image-next { right: 8px; }
.shop-card:hover .shop-image-arrow, .shop-image-arrow:focus-visible { opacity: 1; }
@media (hover: none) { .shop-image-arrow { opacity: 1; width: 28px; height: 28px; } }
/* counters sit above the Quick view button */
.shop-image-counter { position: absolute; right: 10px; bottom: 62px; z-index: 3; padding: 4px 8px; border-radius: 3px; background: #171717b8; color: #fff; font-size: 11px; }
.shop-modal-gallery { position: relative; min-width: 0; align-self: start; }
.shop-modal-info .shop-price + p { margin-top: 0; }
.shop-modal-arrow { top: 50%; transform: translateY(-50%); }
.shop-modal-arrow.prev { left: 10px; }
.shop-modal-arrow.next { right: 10px; }
.shop-modal-counter { position: absolute; right: 12px; bottom: 12px; padding: 5px 10px; border-radius: 4px; background: #171717b8; color: #fff; font-size: 12px; }

/* States */
.shop-empty { text-align: center; padding: 70px 15px; color: var(--muted); }
.shop-empty h2 { color: var(--navy); font-family: "Manrope", sans-serif; margin: 0 0 8px; }
.shop-empty button {
  margin-top: 12px;
  padding: 13px 26px;
  border: 0;
  border-radius: 4px;
  background: var(--navy);
  color: #fff;
  font: 700 14px "DM Sans", sans-serif;
  cursor: pointer;
}
.shop-skeleton { aspect-ratio: 3 / 4; border-radius: 4px; background: var(--soft); }

@media (max-width: 1100px) {
  .shop-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 900px) {
  .shop-layout { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .shop-layout.filters-open { grid-template-columns: 138px minmax(0, 1fr); }
  .shop-filters { display: none; top: 8px; max-height: calc(100vh - 16px); padding: 16px 10px 16px 0; }
  .shop-filters.open { display: block; }
  .shop-filter-head { flex-wrap: wrap; }
  .shop-filters label { gap: 7px; font-size: 12px; }
  .shop-filters input { flex: none; }
  .shop-filter-open { display: flex; align-items: center; justify-content: center; gap: 8px; height: 44px; padding: 0 14px; border: 1px solid var(--line); border-radius: 4px; background: #fff; color: var(--navy); font: 700 13px "DM Sans", sans-serif; cursor: pointer; }
  .shop-layout.filters-open .shop-toolbar { flex-wrap: wrap; }
  .shop-layout.filters-open .shop-search,
  .shop-layout.filters-open .shop-filter-open,
  .shop-layout.filters-open .shop-sort { flex: 1 0 100%; }
}
@media (max-width: 600px) {
  .shop-wrap { width: calc(100% - 28px); }
  .shop-toolbar { flex-wrap: wrap; }
  .shop-search { flex: 1 0 100%; }
  .shop-filter-open, .shop-sort { flex: 1; justify-content: center; }
  .shop-search input, .shop-sort select { font-size: 16px; }
  .shop-sort select { width: 100%; min-width: 0; }
  .shop-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 10px; }
  .shop-name { font-size: 13px; }
  .shop-price { font-size: 14px; }
}
@media (max-width: 600px) {
  .shop-layout.filters-open .shop-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .shop-page * { transition: none !important; }
}
`;

const API_BASE_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1"
).replace(/\/api\/v1\/?$/, "");

const PLACEHOLDER = "/images/product-placeholder.png";

const getImageUrl = (image) => {
    if (!image) return PLACEHOLDER;
    if (/^https?:\/\//i.test(image)) return image;
    return `${API_BASE_URL}/${image.replace(/^\/+/, "")}`;
};

// All pictures of a product, without repeats
const getProductImages = (product) => {
    const images = [
        ...(Array.isArray(product.imageUrls) ? product.imageUrls : []),
        product.imageUrl,
    ].filter(Boolean);
    return [...new Set(images)];
};

// Swap in the placeholder once, so a missing placeholder can't loop
const showPlaceholder = (e) => {
    if (!e.currentTarget.src.endsWith(PLACEHOLDER)) {
        e.currentTarget.src = PLACEHOLDER;
    }
};

const toList = (data) =>
    Array.isArray(data) ? data : data?.content || data?.data || [];

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

// Price slider limits
const PRICE_MIN = 99;
const PRICE_MAX = 9999;

const DISCOUNTS = [10, 30, 50];

const discountOf = (p) => {
    const price = Number(p.price);
    const old = Number(p.compareAtPrice);
    return old > price ? Math.round(((old - price) / old) * 100) : 0;
};

const toggleIn = (list, value) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

// Letter sizes in wearing order; number sizes (28, 30, 32) sort numerically
const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

const sizeRank = (size) => SIZE_ORDER.indexOf(String(size).toUpperCase());

const compareSizes = (a, b) =>
    sizeRank(a) - sizeRank(b) ||
    String(a).localeCompare(String(b), undefined, { numeric: true });

export default function Shop() {
    const { department } = useParams();
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [search, setSearch] = useState("");
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedSizes, setSelectedSizes] = useState([]);
    const [priceRange, setPriceRange] = useState(null); // null = any price
    const [minDiscount, setMinDiscount] = useState(0);
    const [availability, setAvailability] = useState("all");
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [sort, setSort] = useState("featured");

    const [quickViewProduct, setQuickViewProduct] = useState(null);
    const [imageIndexes, setImageIndexes] = useState({});
    const dispatch = useDispatch();
    const token = useSelector((state) => state.auth.token);
    const wishlistItems = useSelector((state) => state.wishlist?.items ?? []);
    const [savingId, setSavingId] = useState(null);
    const [wishlistError, setWishlistError] = useState("");

    useEffect(() => {
        if (token) {
            dispatch(getWishlist());
        } else {
            dispatch(clearWishlist());
        }
    }, [dispatch, token]);

    // Wishlist items can arrive in different shapes from the backend
    const findSaved = (productId) =>
        wishlistItems.find(
            (item) =>
                Number(item.productId ?? item.product?.id ?? item.product?.productId) ===
                Number(productId)
        );

    const changeImage = (productId, step, total) => {
        setImageIndexes((prev) => ({
            ...prev,
            [productId]: ((prev[productId] || 0) + step + total) % total,
        }));
    };

    const toggleWishlist = async (productId) => {
        if (!token) {
            navigate("/login");
            return;
        }

        const saved = findSaved(productId);

        try {
            setSavingId(productId);
            setWishlistError("");
            await dispatch(
                saved ? removeFromWishlist(saved.id) : addToWishlist(productId)
            ).unwrap();
        } catch (error) {
            console.error("Unable to update wishlist:", error);
            setWishlistError("Couldn’t update your wishlist. Please try again.");
        } finally {
            setSavingId(null);
        }
    };

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            setFailed(false);
            const [productResponse, categoryResponse] = await Promise.all([
                api.get("/products"),
                api.get("/categories"),
            ]);
            setProducts(toList(productResponse.data));
            setCategories(toList(categoryResponse.data));
        } catch (error) {
            console.error("Unable to load shop products:", error);
            setFailed(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // A new department starts with no filters
    useEffect(() => {
        setSelectedCategories([]);
        setPriceRange(null);
        setSelectedSizes([]);
        setMinDiscount(0);
        setAvailability("all");
        setSearch("");
        setFiltersOpen(false);
    }, [department]);

    const departmentCategories = useMemo(
        () =>
            categories.filter(
                (c) =>
                    (c.department || "").toLowerCase() ===
                    (department || "").toLowerCase()
            ),
        [categories, department]
    );

    const availableSizes = useMemo(() => {
        const ids = new Set(departmentCategories.map((c) => String(c.id)));
        const sizes = products
            .filter((p) => ids.has(String(p.categoryId)))
            .flatMap((p) => (p.variants || []).map((v) => v.size))
            .filter(Boolean);
        return [...new Set(sizes)].sort(compareSizes);
    }, [products, departmentCategories]);

    const [low, high] = priceRange ?? [PRICE_MIN, PRICE_MAX];
    const percent = (value) => ((value - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;

    const filteredProducts = useMemo(() => {
        const ids = new Set(departmentCategories.map((c) => String(c.id)));
        const query = search.trim().toLowerCase();

        const result = products.filter(
            (p) =>
                ids.has(String(p.categoryId)) &&
                (p.name || "").toLowerCase().includes(query) &&
                (selectedCategories.length === 0 ||
                    selectedCategories.includes(String(p.categoryId))) &&
                (selectedSizes.length === 0 ||
                    (p.variants || []).some(
                        (v) =>
                            selectedSizes.includes(v.size) &&
                            // a size with no stock figure is treated as available
                            (availability !== "in" || Number(v.stockQuantity ?? 1) > 0)
                    )) &&
                (!priceRange ||
                    (Number(p.price) >= priceRange[0] && Number(p.price) <= priceRange[1])) &&
                discountOf(p) >= minDiscount &&
                !(availability === "in" && Number(p.stockQuantity) <= 0) &&
                !(availability === "out" && Number(p.stockQuantity) > 0)
        );

        if (sort === "price-low") {
            result.sort((a, b) => Number(a.price) - Number(b.price));
        } else if (sort === "price-high") {
            result.sort((a, b) => Number(b.price) - Number(a.price));
        } else if (sort === "newest") {
            result.sort(
                (a, b) =>
                    new Date(b.createdAt || b.createdDate || 0) -
                    new Date(a.createdAt || a.createdDate || 0)
            );
        } else {
            result.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
        }

        return result;
    }, [
        products,
        departmentCategories,
        search,
        selectedCategories,
        selectedSizes,
        priceRange,
        minDiscount,
        availability,
        sort,
    ]);

    const clearFilters = () => {
        setSearch("");
        setSelectedCategories([]);
        setPriceRange(null);
        setSelectedSizes([]);
        setMinDiscount(0);
        setAvailability("all");
    };

    const renderResults = () => {
        if (loading) {
            return (
                <div className="shop-grid" aria-label="Loading products" style={{ marginTop: 24 }}>
                    {[1, 2, 3, 4].map((n) => (
                        <div className="shop-skeleton" key={n} />
                    ))}
                </div>
            );
        }

        if (failed) {
            return (
                <div className="shop-empty">
                    <h2>Products didn’t load</h2>
                    <p>Check your connection and try again.</p>
                    <button onClick={fetchData}>Try again</button>
                </div>
            );
        }

        return (
            <>
                {wishlistError && (
                    <p className="shop-alert" role="alert">{wishlistError}</p>
                )}

                {filteredProducts.length === 0 ? (
                    <div className="shop-empty">
                        <h2>No products found</h2>
                        <p>Try another search or category.</p>
                        <button onClick={clearFilters}>Clear filters</button>
                    </div>
                ) : (
                    <div className="shop-grid">
                        {filteredProducts.map((product) => {
                            const price = Number(product.price);
                            const oldPrice = Number(product.compareAtPrice);
                            const off =
                                oldPrice > price
                                    ? Math.round(((oldPrice - price) / oldPrice) * 100)
                                    : 0;

                            const saved = Boolean(findSaved(product.id));
                            const soldOut = Number(product.stockQuantity) <= 0;
                            const images = getProductImages(product);
                            const index = (imageIndexes[product.id] || 0) % (images.length || 1);

                            return (
                                <div className="shop-card" key={product.id}>
                                    <button
                                        type="button"
                                        className={`shop-product ${soldOut ? "out-of-stock" : ""}`}
                                        onClick={() => navigate(`/product/${product.id}`)}
                                    >
                                        <span className="shop-image">
                                            <img
                                                src={getImageUrl(images[index])}
                                                alt={product.name}
                                                loading="lazy"
                                                onError={showPlaceholder}
                                            />
                                            {images.length > 1 && (
                                                <span className="shop-image-counter">
                                                    {index + 1}/{images.length}
                                                </span>
                                            )}
                                            {off > 0 && <span className="shop-off">{off}% off</span>}
                                            {soldOut && <span className="shop-out-of-stock">Out of stock</span>}
                                        </span>
                                        <span className="shop-name">{product.name}</span>
                                        <span className="shop-price">
                                            {formatPrice(price)}
                                            {off > 0 && <del>{formatPrice(oldPrice)}</del>}
                                        </span>
                                        {soldOut && (
                                            <span className="shop-stock-message">Currently unavailable</span>
                                        )}
                                    </button>
                                    <div className="shop-image-overlay">
                                        <button
                                            type="button"
                                            className="shop-quick-view-btn"
                                            onClick={() => setQuickViewProduct(product)}
                                        >
                                            Quick view
                                        </button>
                                        {images.length > 1 &&
                                            [
                                                [-1, "prev", "‹", "Previous image"],
                                                [1, "next", "›", "Next image"],
                                            ].map(([step, side, icon, label]) => (
                                                <button
                                                    type="button"
                                                    key={side}
                                                    className={`shop-image-arrow shop-image-${side}`}
                                                    onClick={() => changeImage(product.id, step, images.length)}
                                                    aria-label={label}
                                                >
                                                    {icon}
                                                </button>
                                            ))}
                                    </div>
                                    <button
                                        type="button"
                                        className={`shop-wishlist-btn ${saved ? "active" : ""}`}
                                        onClick={() => toggleWishlist(product.id)}
                                        disabled={savingId === product.id}
                                        aria-pressed={saved}
                                        aria-label={`${saved ? "Remove" : "Add"} ${product.name} ${saved ? "from" : "to"} wishlist`}
                                    >
                                        <Heart size={18} fill={saved ? "currentColor" : "none"} />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </>
        );
    };

    return (
        <main className="shop-page">
            <style>{styles}</style>

            <div className="shop-wrap">
                <header className="shop-head">
                    <button type="button" className="shop-back" onClick={() => navigate(-1)}>
                        <ArrowLeft size={16} /> Back
                    </button>
                    <h1>
                        {department} collection{" "}
                        {!loading && !failed && (
                            <span aria-live="polite">
                                {filteredProducts.length} {filteredProducts.length === 1 ? "item" : "items"}
                            </span>
                        )}
                    </h1>
                </header>

                <div className={`shop-layout ${filtersOpen ? "filters-open" : ""}`}>
                    <aside className={`shop-filters ${filtersOpen ? "open" : ""}`} aria-label="Filters">
                        <div className="shop-filter-head">
                            Filters
                            <button type="button" onClick={clearFilters}>Clear all</button>
                        </div>

                        <fieldset>
                            <legend>Categories</legend>
                            {departmentCategories.map((c) => (
                                <label key={c.id}>
                                    <input
                                        type="checkbox"
                                        checked={selectedCategories.includes(String(c.id))}
                                        onChange={() =>
                                            setSelectedCategories((list) => toggleIn(list, String(c.id)))
                                        }
                                    />
                                    {c.name}
                                    <small>
                                        ({products.filter((p) => String(p.categoryId) === String(c.id)).length})
                                    </small>
                                </label>
                            ))}
                        </fieldset>

                        <fieldset>
                            <legend>Price</legend>
                            <div className="shop-range-values">
                                <span>{formatPrice(low)}</span>
                                <span>{formatPrice(high)}</span>
                            </div>
                            <div className="shop-range">
                                <div
                                    className="shop-range-fill"
                                    style={{ left: `${percent(low)}%`, right: `${100 - percent(high)}%` }}
                                />
                                <input
                                    type="range"
                                    aria-label="Minimum price"
                                    min={PRICE_MIN}
                                    max={PRICE_MAX}
                                    step={10}
                                    value={low}
                                    style={{ zIndex: percent(low) > 50 ? 3 : 1 }}
                                    onChange={(e) =>
                                        setPriceRange([Math.min(Number(e.target.value), high), high])
                                    }
                                />
                                <input
                                    type="range"
                                    aria-label="Maximum price"
                                    min={PRICE_MIN}
                                    max={PRICE_MAX}
                                    step={10}
                                    value={high}
                                    style={{ zIndex: 2 }}
                                    onChange={(e) =>
                                        setPriceRange([low, Math.max(Number(e.target.value), low)])
                                    }
                                />
                            </div>
                        </fieldset>

                        <fieldset>
                            <legend>Discount</legend>
                            {[0, ...DISCOUNTS].map((d) => (
                                <label key={d}>
                                    <input
                                        type="radio"
                                        name="discount"
                                        checked={minDiscount === d}
                                        onChange={() => setMinDiscount(d)}
                                    />
                                    {d ? `${d}% and above` : "Any"}
                                </label>
                            ))}
                        </fieldset>

                        <fieldset>
                            <legend>Availability</legend>
                            {[
                                ["all", "All products"],
                                ["in", "In stock"],
                                ["out", "Out of stock"],
                            ].map(([value, label]) => (
                                <label key={value}>
                                    <input
                                        type="radio"
                                        name="availability"
                                        checked={availability === value}
                                        onChange={() => setAvailability(value)}
                                    />
                                    {label}
                                </label>
                            ))}
                        </fieldset>

                        {availableSizes.length > 0 && (
                            <fieldset>
                                <legend>Sizes</legend>
                                <div className="shop-size-options">
                                    {availableSizes.map((size) => (
                                        <button
                                            key={size}
                                            type="button"
                                            className={`shop-size-btn ${selectedSizes.includes(size) ? "active" : ""}`}
                                            onClick={() => setSelectedSizes((list) => toggleIn(list, size))}
                                            aria-pressed={selectedSizes.includes(size)}
                                        >
                                            {size}
                                        </button>
                                    ))}
                                </div>
                            </fieldset>
                        )}
                    </aside>

                    <section className="shop-main">
                        <div className="shop-toolbar">
                            <div className="shop-search">
                                <Search size={18} />
                                <input
                                    type="search"
                                    placeholder="Search products"
                                    aria-label="Search products"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                                {search && (
                                    <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                                        <X size={16} />
                                    </button>
                                )}
                            </div>

                            <button
                                type="button"
                                className="shop-filter-open"
                                onClick={() => setFiltersOpen((open) => !open)}
                                aria-expanded={filtersOpen}
                            >
                                <SlidersHorizontal size={16} /> {filtersOpen ? "Hide filters" : "Filters"}
                            </button>

                            <div className="shop-sort">
                                <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
                                    <option value="featured">Sort: Featured</option>
                                    <option value="newest">Sort: Newest</option>
                                    <option value="price-low">Price: low to high</option>
                                    <option value="price-high">Price: high to low</option>
                                </select>
                                <ChevronDown size={17} />
                            </div>
                        </div>

                        {renderResults()}
                    </section>
                </div>
            </div>

            {quickViewProduct && (
                <dialog
                    className="shop-modal"
                    aria-label={quickViewProduct.name}
                    ref={(el) => {
                        if (el && !el.open) el.showModal();
                    }}
                    onClose={() => setQuickViewProduct(null)}
                    onClick={(e) => {
                        // a click on the dark backdrop closes the popup
                        if (e.target === e.currentTarget) setQuickViewProduct(null);
                    }}
                >
                    <div className="shop-modal-body">
                        <div className="shop-modal-gallery">
                            {(() => {
                                const images = getProductImages(quickViewProduct);
                                const index =
                                    (imageIndexes[quickViewProduct.id] || 0) % (images.length || 1);

                                return (
                                    <>
                                        <img
                                            src={getImageUrl(images[index])}
                                            alt={quickViewProduct.name}
                                            onError={showPlaceholder}
                                        />
                                        {images.length > 1 && (
                                            <>
                                                <button
                                                    type="button"
                                                    className="shop-modal-arrow prev"
                                                    onClick={() => changeImage(quickViewProduct.id, -1, images.length)}
                                                    aria-label="Previous image"
                                                >
                                                    ‹
                                                </button>
                                                <button
                                                    type="button"
                                                    className="shop-modal-arrow next"
                                                    onClick={() => changeImage(quickViewProduct.id, 1, images.length)}
                                                    aria-label="Next image"
                                                >
                                                    ›
                                                </button>
                                                <span className="shop-modal-counter">
                                                    {index + 1} / {images.length}
                                                </span>
                                            </>
                                        )}
                                    </>
                                );
                            })()}
                        </div>
                        <div className="shop-modal-info">
                            <h2>{quickViewProduct.name}</h2>
                            <div className="shop-price">
                                {formatPrice(quickViewProduct.price)}
                                {Number(quickViewProduct.compareAtPrice) > Number(quickViewProduct.price) && (
                                    <del>{formatPrice(quickViewProduct.compareAtPrice)}</del>
                                )}
                            </div>
                            {quickViewProduct.shortDescription && (
                                <p>{quickViewProduct.shortDescription}</p>
                            )}
                            {Number(quickViewProduct.stockQuantity) <= 0 && (
                                <span className="shop-stock-message">Currently unavailable</span>
                            )}
                            <button type="button" onClick={() => navigate(`/product/${quickViewProduct.id}`)}>
                                View details
                            </button>
                            <button type="button" className="shop-modal-close" onClick={() => setQuickViewProduct(null)}>
                                Close
                            </button>
                        </div>
                    </div>
                </dialog>
            )}
        </main>
    );
}