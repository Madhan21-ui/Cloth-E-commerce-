import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
    Search,
    ShoppingBag,
    UserRound,
    Heart,
    Menu,
    X,
    ArrowRight,
    Truck,
    ShieldCheck,
    RotateCcw,
    Scissors,
    Check,
    LogOut,
    ChevronDown,
    ArrowUp,
} from "lucide-react";
import logo from "../../assets/images/logo-4.png";
import Products from "../../components/products/Products"; // adjust if your folder differs
import api from "../../services/api";
import { getCart, addToCart as addProductToCart } from "../../features/cart/cartSlice";
import {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
} from "../../features/wishlist/wishlistSlice";
import { logout } from "../../features/auth/authSlice";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Home.css"; // replaces the old storefront styles in App.css

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700&q=85";
const API_BASE_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1"
).replace(/\/api\/v1\/?$/, "");

const getImageUrl = (image) => {
    if (!image) return FALLBACK_IMAGE;
    if (/^https?:\/\//i.test(image)) return image;
    return `${API_BASE_URL}/${image.replace(/^\/+/, "")}`;
};

const DEPARTMENTS = ["Men", "Women", "Kids", "Home"];
const PAGE_SIZE = 12;

// Keep this in sync with the header media query in Home.css (max-width: 1024px).
const MOBILE_BP = 1024;

const SORTS = {
    featured: "Featured",
    newest: "Newest",
    "price-asc": "Price: low to high",
    "price-desc": "Price: high to low",
    discount: "Biggest discount",
};

const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number(price) || 0);

const sameText = (a, b) => (a || "").toLowerCase() === (b || "").toLowerCase();

const discountOf = (p) =>
    p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;

const createdTime = (p) => {
    const t = p.createdAt ? new Date(p.createdAt).getTime() : 0;
    return Number.isNaN(t) ? 0 : t;
};

// Works with different shapes of wishlist items from the backend.
const wishlistProductId = (item) =>
    Number(item.productId ?? item.product?.id ?? item.product?.productId);

// Tracks the mobile breakpoint without reading window.innerWidth in handlers.
const useIsMobile = () => {
    const query = `(max-width: ${MOBILE_BP}px)`;
    const [mobile, setMobile] = useState(
        () => typeof window !== "undefined" && window.matchMedia(query).matches
    );
    useEffect(() => {
        const mq = window.matchMedia(query);
        const onChange = (e) => setMobile(e.matches);
        setMobile(mq.matches);
        mq.addEventListener("change", onChange);
        return () => mq.removeEventListener("change", onChange);
    }, [query]);
    return mobile;
};

function Home() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const dispatch = useDispatch();
    const isMobile = useIsMobile();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [categories, setCategories] = useState([]);

    const [department, setDepartment] = useState(() => {
        const requestedDepartment = searchParams.get("department");
        return DEPARTMENTS.find((dept) => sameText(dept, requestedDepartment)) || null;
    });
    const [category, setCategory] = useState("All");
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("featured");
    const [inStockOnly, setInStockOnly] = useState(false);
    const [visible, setVisible] = useState(PAGE_SIZE);

    const [mobileMenu, setMobileMenu] = useState(false);
    const [openMenu, setOpenMenu] = useState(null);
    const [profileOpen, setProfileOpen] = useState(false);
    const [searchFocus, setSearchFocus] = useState(false);
    const [showTop, setShowTop] = useState(false);

    const { token, user } = useSelector((state) => state.auth);
    const cartItems = useSelector((state) => state.cart?.items ?? []);
    const cartCount = cartItems.reduce((t, i) => t + Number(i.quantity || 0), 0);

    // Wishlist comes from the backend (Redux), as a list of product ids.
    const wishlistItems = useSelector((state) => state.wishlist?.items ?? []);
    const wishlist = useMemo(
        () => wishlistItems.map(wishlistProductId),
        [wishlistItems]
    );

    /* ---------- data ---------- */

    const loadProducts = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const { data } = await api.get("/products");
            const list = Array.isArray(data) ? data : data?.content || [];
            setProducts(
                list.map((p) => ({
                    id: p.id,
                    name: p.name,
                    category: p.categoryName || "Other",
                    categoryId: p.categoryId,
                    price: Number(p.price) || 0,
                    oldPrice: Number(p.compareAtPrice) || 0,
                    image: p.imageUrl || "",
                    // every uploaded picture of the product (first = main)
                    imageUrls: Array.isArray(p.imageUrls) ? p.imageUrls : [],
                    description: p.shortDescription || "",
                    featured: Boolean(p.featured),
                    stockQuantity: Number(p.stockQuantity) || 0,
                    active: p.active,
                    createdAt: p.createdAt || p.createdDate || null,
                }))
            );
        } catch (e) {
            console.error("Failed to fetch products:", e);
            setError(
                e.response?.data?.message ||
                "We couldn't load products. Check your connection and try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

    useEffect(() => {
        (async () => {
            try {
                const { data } = await api.get("/categories");
                const list = Array.isArray(data) ? data : data?.content || [];
                setCategories(list.filter((c) => c.active !== false));
            } catch (e) {
                console.error("Failed to fetch categories:", e);
                setCategories([]);
            }
        })();
    }, []);

    useEffect(() => {
        if (token) dispatch(getCart());
    }, [dispatch, token]);

    useEffect(() => {
        if (token) {
            dispatch(getWishlist());
        } else {
            dispatch(clearWishlist());
        }
    }, [dispatch, token]);

    useEffect(() => {
        const onScroll = () => setShowTop(window.scrollY > 900);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") {
                setOpenMenu(null);
                setProfileOpen(false);
                setMobileMenu(false);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    // Crossing the breakpoint (rotate / resize) resets any open menus.
    useEffect(() => {
        setOpenMenu(null);
        setProfileOpen(false);
        setMobileMenu(false);
    }, [isMobile]);

    // Lock page scrolling while the mobile menu is open.
    useEffect(() => {
        if (!mobileMenu) return undefined;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previous;
        };
    }, [mobileMenu]);

    // Any filter change starts the list from the top again.
    useEffect(() => setVisible(PAGE_SIZE), [department, category, search, sort, inStockOnly]);

    /* ---------- derived ---------- */

    const categoryById = useMemo(() => {
        const map = new Map();
        categories.forEach((c) => map.set(String(c.id), c));
        return map;
    }, [categories]);

    const menuGroups = (dept) => {
        const groups = {};
        categories
            .filter((c) => sameText(c.department, dept))
            .forEach((c) => {
                const g = c.menuGroup || "Shop";
                (groups[g] = groups[g] || []).push(c);
            });
        return Object.entries(groups);
    };

    const visibleCategories = useMemo(() => {
        const list = department
            ? categories.filter((c) => sameText(c.department, department))
            : categories;
        const seen = new Set();
        return list.filter((c) => (seen.has(c.name) ? false : seen.add(c.name)));
    }, [categories, department]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        // If categories failed to load we can't tell a product's department,
        // so skip that filter instead of hiding every product.
        const canFilterDepartment = categoryById.size > 0;

        const list = products.filter((p) => {
            if (category !== "All" && p.category !== category) return false;
            if (
                department &&
                canFilterDepartment &&
                !sameText(categoryById.get(String(p.categoryId))?.department, department)
            )
                return false;
            if (inStockOnly && (p.active === false || p.stockQuantity <= 0)) return false;
            if (q && !`${p.name} ${p.category}`.toLowerCase().includes(q)) return false;
            return true;
        });

        const sorted = [...list];
        if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
        else if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
        else if (sort === "discount") sorted.sort((a, b) => discountOf(b) - discountOf(a));
        else if (sort === "newest")
            sorted.sort(
                (a, b) => createdTime(b) - createdTime(a) || Number(b.id) - Number(a.id)
            );
        else sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
        return sorted;
    }, [products, categoryById, department, category, search, sort, inStockOnly]);

    const suggestions = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return [];
        return products
            .filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(q))
            .slice(0, 6);
    }, [products, search]);

    // Hero shows real products, so it always matches the catalogue.
    // Always 3 tiles so the grid never has an empty hole.
    const heroPicks = useMemo(() => {
        const live = products.filter((p) => p.image && p.active !== false);
        const featured = live.filter((p) => p.featured);
        const picks = [...featured, ...live.filter((p) => !p.featured)].slice(0, 3);
        while (picks.length < 3) picks.push(null);
        return picks;
    }, [products]);

    const filtersActive = Boolean(department || category !== "All" || search || inStockOnly);
    const overlayOn = openMenu !== null || profileOpen;

    /* ---------- actions ---------- */

    const addToCart = async (product) => {
        if (!token) {
            toast.info("Log in to add items to your bag");
            navigate("/login");
            return;
        }
        if (product.active === false)
            return toast.warning("This item isn't available yet. Check back soon.");
        if (product.stockQuantity <= 0) return toast.warning("This item is out of stock");

        try {
            await dispatch(addProductToCart({ productId: product.id, quantity: 1 })).unwrap();
            toast.success(`${product.name} added to your bag`);
        } catch (e) {
            toast.error(typeof e === "string" ? e : e?.message || "Couldn't add this item. Try again.");
        }
    };

    const toggleWishlist = async (product) => {
        if (!token) {
            toast.info("Please log in to use your wishlist");
            navigate("/login");
            return;
        }

        const existingItem = wishlistItems.find(
            (item) => wishlistProductId(item) === Number(product.id)
        );

        try {
            if (existingItem) {
                await dispatch(removeFromWishlist(existingItem.id)).unwrap();
                toast.success("Removed from wishlist");
            } else {
                await dispatch(addToWishlist(product.id)).unwrap();
                toast.success("Added to wishlist");
            }
        } catch (e) {
            toast.error(
                typeof e === "string" ? e : "Unable to update wishlist. Please try again."
            );
        }
    };

    const scrollToShop = () =>
        document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });

    const openProduct = (p) => navigate(`/product/${p.id}`);

    const pick = (dept, name = "All") => {
        setOpenMenu(null);
        setMobileMenu(false);

        if (dept) {
            navigate(`/shop/${dept.toLowerCase()}`);
            return;
        }

        setDepartment(null);
        setCategory(name);
        scrollToShop();
    };

    const resetFilters = () => {
        setDepartment(null);
        setCategory("All");
        setSearch("");
        setInStockOnly(false);
        setSort("featured");
    };

    const handleLogout = () => {
        dispatch(logout());
        setProfileOpen(false);
        navigate("/login");
    };

    const goAccount = (path) => {
        setProfileOpen(false);
        navigate(token ? path : "/login");
    };

    // Desktop opens on hover. On touch, a tap toggles the sub-menu.
    const toggleDept = (dept) => setOpenMenu((cur) => (cur === dept ? null : dept));

    /* ---------- render ---------- */

    return (
        <div className="sd">
            <div className="sd-notice">
                <b>WELCOME TO SNEHA'S DENIM</b> &nbsp; Fresh styles, everyday essentials and great value.
            </div>

            <header className="sd-header">
                <div className="sd-head-row">
                    <button
                        className="sd-icon-btn sd-burger"
                        onClick={() => setMobileMenu((v) => !v)}
                        aria-label="Toggle menu"
                        aria-expanded={mobileMenu}
                    >
                        {mobileMenu ? <X size={22} /> : <Menu size={22} />}
                    </button>


                    <a href="#home" className="sd-logo" aria-label="Sneha's Denim home">
                        <img
                            src={logo}
                            alt="Sneha's Denim"
                            className="sd-logo-image"
                        />
                    </a>
                    <nav className={`sd-nav ${mobileMenu ? "open" : ""}`} aria-label="Shop departments">
                        {DEPARTMENTS.map((dept) => (
                            <div
                                key={dept}
                                className={`sd-nav-item ${openMenu === dept ? "open" : ""}`}
                                onMouseEnter={() => !isMobile && setOpenMenu(dept)}
                                onMouseLeave={() => !isMobile && setOpenMenu(null)}
                            >
                                <div className="sd-nav-link-row">
                                    <button
                                        className="sd-nav-link"
                                        aria-label={`Shop ${dept} collection`}
                                        onClick={() => pick(dept)}
                                    >
                                        {dept}
                                    </button>
                                    <button
                                        type="button"
                                        className="sd-nav-expand"
                                        aria-label={`${openMenu === dept ? "Close" : "Open"} ${dept} categories`}
                                        aria-haspopup="true"
                                        aria-expanded={openMenu === dept}
                                        onClick={() => toggleDept(dept)}
                                    >
                                        <ChevronDown size={17} />
                                    </button>
                                </div>

                                <div className="sd-mega">
                                    {menuGroups(dept).length === 0 ? (
                                        <span style={{ color: "var(--muted)" }}>
                                            No {dept} categories yet.
                                        </span>
                                    ) : (
                                        menuGroups(dept).map(([group, items]) => (
                                            <div className="sd-mega-col" key={group}>
                                                <h5>{group}</h5>
                                                {items.map((c) => (
                                                    <button key={c.id} onClick={() => pick(dept, c.name)}>
                                                        {c.name}
                                                    </button>
                                                ))}
                                            </div>
                                        ))
                                    )}
                                    <div className="sd-mega-col">
                                        <h5>Explore</h5>
                                        <button onClick={() => pick(dept)}>See all {dept}</button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {["New Arrivals", "Trending"].map((item) => (
                            <div className="sd-nav-item" key={item}>
                                <button
                                    className="sd-nav-link"
                                    onClick={() => {
                                        resetFilters();
                                        setSort(item === "New Arrivals" ? "newest" : "discount");
                                        setOpenMenu(null);
                                        setMobileMenu(false);
                                        scrollToShop();
                                    }}
                                >
                                    {item}
                                    {item === "New Arrivals" && <span className="sd-tag-new">New</span>}
                                </button>
                            </div>
                        ))}
                    </nav>

                    <div className="sd-search">
                        <div className="sd-search-box">
                            <Search size={18} />
                            <input
                                type="search"
                                placeholder="Search products, categories and more"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onFocus={() => setSearchFocus(true)}
                                onBlur={() => setTimeout(() => setSearchFocus(false), 150)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        scrollToShop();
                                        e.currentTarget.blur();
                                    }
                                }}
                                enterKeyHint="search"
                                aria-label="Search products"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => setSearch("")}
                                    aria-label="Clear search"
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </div>

                        {searchFocus && suggestions.length > 0 && (
                            <ul
                                className="sd-suggest"
                                // keeps the input focused so a tap on a result isn't lost
                                onMouseDown={(e) => e.preventDefault()}
                            >
                                {suggestions.map((p) => (
                                    <li
                                        key={p.id}
                                        onClick={() => {
                                            setSearchFocus(false);
                                            openProduct(p);
                                        }}
                                    >
                                        <img
                                            src={getImageUrl(p.image)}
                                            alt=""
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = FALLBACK_IMAGE;
                                            }}
                                        />
                                        <div>
                                            <strong>{p.name}</strong>
                                            <span>{p.category}</span>
                                        </div>
                                        <em>{formatPrice(p.price)}</em>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="sd-actions">
                        <div
                            className="sd-profile"
                            onMouseEnter={() => !isMobile && setProfileOpen(true)}
                            onMouseLeave={() => !isMobile && setProfileOpen(false)}
                        >
                            <button
                                className="sd-icon-btn"
                                aria-label="Account"
                                onClick={() =>
                                    isMobile
                                        ? setProfileOpen((v) => !v)
                                        : navigate(token ? "/my-account" : "/login")
                                }
                            >
                                <UserRound size={22} />
                            </button>

                            {profileOpen && (
                                <div className="sd-profile-menu">
                                    {token ? (
                                        <>
                                            <p>Hi, {user?.firstName || "there"}</p>
                                            <button onClick={() => goAccount("/my-account")}>My account</button>
                                            <button onClick={() => goAccount("/my-orders")}>Orders</button>
                                            <button onClick={() => goAccount("/my-wishlist")}>Wishlist</button>
                                            <button onClick={() => goAccount("/my-profile")}>Edit profile</button>
                                            <button onClick={handleLogout}>
                                                <LogOut size={15} /> Log out
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <p>Welcome</p>
                                            <small>Log in to see your orders and bag.</small>
                                            <button className="sd-btn" onClick={() => navigate("/login")}>
                                                Log in or sign up
                                            </button>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>

                        <button
                            className="sd-icon-btn"
                            aria-label={`Wishlist, ${wishlist.length} saved`}
                            onClick={() => navigate(token ? "/my-wishlist" : "/login")}
                        >
                            <Heart size={22} />
                            {wishlist.length > 0 && <span className="sd-count">{wishlist.length}</span>}
                        </button>

                        <button
                            className="sd-icon-btn"
                            aria-label={`Bag, ${cartCount} items`}
                            onClick={() => navigate(token ? "/my-cart" : "/login")}
                        >
                            <ShoppingBag size={22} />
                            {cartCount > 0 && <span className="sd-count">{cartCount}</span>}
                        </button>
                    </div>
                </div>
            </header>

            {(overlayOn || mobileMenu) && (
                <div
                    className="sd-dim"
                    onClick={() => {
                        setOpenMenu(null);
                        setProfileOpen(false);
                        setMobileMenu(false);
                    }}
                />
            )}

            <main>
                <section className="sd-hero" id="home">
                    <div className="sd-wrap sd-hero-grid">
                        <div className="sd-hero-copy">
                            <h1>
                                Your style.
                                <br />
                                Your <em>everyday.</em>
                            </h1>
                            <p>
                                Discover clothing, essentials and handpicked finds for every day. Explore the latest styles and make every purchase count.
                            </p>
                            <div className="sd-hero-cta">
                                <button className="sd-btn" onClick={scrollToShop}>
                                    Explore products <ArrowRight size={18} />
                                </button>
                                <button className="sd-btn sd-btn-ghost" onClick={() => pick(null, "All")}>
                                    Shop by category
                                </button>
                            </div>
                            <div className="sd-hero-stats">
                                <div>
                                    <strong>{products.length || "New"}</strong>
                                    {products.length ? "styles in store" : "styles arriving"}
                                </div>
                                <div>
                                    <strong>{categories.length || "All"}</strong>
                                    categories
                                </div>
                                <div>
                                    <strong>Easy</strong>
                                    returns
                                </div>
                            </div>
                        </div>

                        <div className="sd-picks" aria-label="Featured products">
                            {heroPicks.map((p, i) => (
                                <button
                                    key={p?.id ?? `empty-${i}`}
                                    className="sd-pick"
                                    onClick={() => (p ? openProduct(p) : scrollToShop())}
                                    aria-label={p ? `View ${p.name}` : "Explore products"}
                                >
                                    <img
                                        src={getImageUrl(p?.image)}
                                        alt={p?.name || "Denim collection"}
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = FALLBACK_IMAGE;
                                        }}
                                    />
                                    {p && (
                                        <span className="sd-pick-label">
                                            <strong>{p.name}</strong>
                                            <span>{formatPrice(p.price)}</span>
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="sd-trust">
                    <div className="sd-wrap sd-trust-grid">
                        {[
                            [Truck, "Fast delivery", "Tracked from our store to you"],
                            [ShieldCheck, "Secure checkout", "Your payment details stay safe"],
                            [RotateCcw, "Easy returns", "Wrong size? Send it back"],
                            [Scissors, "Made to last", "Fabrics chosen for daily wear"],
                        ].map(([Icon, title, text]) => (
                            <div className="sd-trust-item" key={title}>
                                <Icon size={26} />
                                <div>
                                    <strong>{title}</strong>
                                    <span>{text}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="sd-shop" id="shop">
                    <div className="sd-wrap">
                        <div className="sd-shop-head">
                            <div>
                                <h2>{department ? `${department}'s collection` : "Shop all styles"}</h2>
                                <p>
                                    {department
                                        ? `Everything we have for ${department.toLowerCase()}.`
                                        : "Pick a department, then narrow it down by category."}
                                </p>
                            </div>
                            <div className="sd-controls">
                                <button
                                    className={`sd-switch ${inStockOnly ? "on" : ""}`}
                                    onClick={() => setInStockOnly((v) => !v)}
                                    aria-pressed={inStockOnly}
                                >
                                    {inStockOnly && <Check size={16} />} In stock only
                                </button>
                                <select
                                    className="sd-select"
                                    value={sort}
                                    onChange={(e) => setSort(e.target.value)}
                                    aria-label="Sort products"
                                >
                                    {Object.entries(SORTS).map(([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <hr className="sd-seam" />

                        <div className="sd-filterbar">
                            <div className="sd-depts" role="tablist" aria-label="Departments">
                                {[null, ...DEPARTMENTS].map((d) => (
                                    <button
                                        key={d || "all"}
                                        role="tab"
                                        aria-selected={department === d}
                                        className={department === d ? "on" : ""}
                                        onClick={() => {
                                            setDepartment(d);
                                            setCategory("All");
                                        }}
                                    >
                                        {d || "Everyone"}
                                    </button>
                                ))}
                            </div>
                            <div className="sd-chips">
                                {["All", ...visibleCategories.map((c) => c.name)].map((name) => (
                                    <button
                                        key={name}
                                        className={`sd-chip ${category === name ? "on" : ""}`}
                                        onClick={() => setCategory(name)}
                                    >
                                        {name === "All" ? "All categories" : name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {!loading && !error && (
                            <p className="sd-result-line" aria-live="polite">
                                {filtered.length} {filtered.length === 1 ? "item" : "items"}
                                {search && ` for "${search}"`}
                            </p>
                        )}

                        <Products
                            products={filtered}
                            wishlist={wishlist}
                            cartItems={cartItems}
                            onAddToBag={addToCart}
                            onToggleWishlist={toggleWishlist}
                            onOpenProduct={openProduct}
                            loading={loading}
                            error={error}
                            onRetry={loadProducts}
                            onClearFilters={resetFilters}
                            visible={visible}
                            onShowMore={() => setVisible((v) => v + PAGE_SIZE)}
                            filtersActive={filtersActive}
                        />
                    </div>
                </section>

                <section className="sd-story" id="about">
                    <div className="sd-wrap sd-story-grid">
                        <div className="sd-story-img">
                            <img
                                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1000&q=85"
                                alt="Styled outfits from the Sneha Denim collection"
                                loading="lazy"
                            />
                        </div>
                        <div>
                            <h2>A better way to shop, every day.</h2>
                            <p>
                                At Sneha's Denim, we bring together everyday essentials and fresh finds in one convenient place. Browse with ease, shop confidently and enjoy a smoother shopping experience.
                            </p>
                            <button className="sd-btn" onClick={scrollToShop}>
                                Discover your favourites <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                </section>

                <section className="sd-news">
                    <div className="sd-wrap sd-news-grid">
                        <div>
                            <h2>Be first to know</h2>
                            <p>Get updates about new arrivals, special offers and the latest from Sneha's Denim.</p>
                        </div>
                        <form
                            className="sd-news-form"
                            onSubmit={(e) => {
                                e.preventDefault();
                                toast.success("You're subscribed. Welcome to Sneha's Denim!");
                                e.currentTarget.reset();
                            }}
                        >
                            <input
                                type="email"
                                placeholder="Your email address"
                                required
                                aria-label="Email address"
                            />
                            <button className="sd-btn" type="submit">
                                Subscribe
                            </button>
                        </form>
                    </div>
                </section>
            </main>
            <footer className="sd-footer" id="footer">
                <div className="sd-footer-main sd-wrap">

                    {/* Brand section */}
                    <div className="sd-footer-brand">
                        <a href="#home" className="sd-footer-logo">
                            <img src={logo} alt="Sneha's Denim" />
                        </a>

                        <p>
                            Discover your everyday style with Sneha's Denim.
                            Quality products, great value and a shopping
                            experience made simple.
                        </p>

                        <div className="sd-footer-socials">
                            <a href="https://instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">IG</a>
                            <a href="https://facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook">FB</a>
                            <a href="https://youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube">YT</a>
                        </div>
                    </div>

                    {/* Shopping */}
                    <div className="sd-footer-column">
                        <h4>SHOP</h4>
                        <ul>
                            <li><a href="#shop">All Products</a></li>
                            <li><a href="#shop">Men</a></li>
                            <li><a href="#shop">Women</a></li>
                            <li><a href="#shop">Kids</a></li>
                            <li><a href="#shop">Home</a></li>
                        </ul>
                    </div>

                    {/* Customer service */}
                    <div className="sd-footer-column">
                        <h4>CUSTOMER SERVICE</h4>
                        <ul>
                            <li><a href="#footer">Contact Us</a></li>
                            <li><a href="#footer">Shipping Information</a></li>
                            <li><a href="#footer">Returns & Refunds</a></li>
                            <li><a href="#footer">Frequently Asked Questions</a></li>
                        </ul>
                    </div>

                    {/* Account */}
                    <div className="sd-footer-column">
                        <h4>MY ACCOUNT</h4>
                        <ul>
                            {[
                                ["/my-account", "My Account"],
                                ["/my-orders", "My Orders"],
                                ["/my-wishlist", "My Wishlist"],
                                ["/my-cart", "Shopping Bag"],
                            ].map(([path, label]) => (
                                <li key={path}>
                                    <a
                                        href={path}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            goAccount(path);
                                        }}
                                    >
                                        {label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Bottom footer */}
                <div className="sd-footer-bottom">
                    <div className="sd-wrap sd-footer-bottom-inner">
                        <span>
                            © {new Date().getFullYear()} Sneha's Denim. All rights reserved.
                        </span>

                        <span className="sd-footer-tagline">
                            SHOP SMART. LIVE BETTER.
                        </span>

                        <a href="#home" className="sd-footer-top">
                            Back to top ↑
                        </a>
                    </div>
                </div>
            </footer>

            {showTop && (
                <button
                    className="sd-top"
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    aria-label="Back to top"
                >
                    <ArrowUp size={20} />
                </button>
            )}

            <ToastContainer
                position={isMobile ? "bottom-center" : "bottom-right"}
                autoClose={2200}
                theme="light"
                newestOnTop
            />
        </div>
    );
}

export default Home;