import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
    Heart,
    ShoppingBag,
    Truck,
    ShieldCheck,
    RotateCcw,
    Minus,
    Plus,
    ChevronLeft,
    ChevronRight,
    Check,
} from "lucide-react";

import api from "../../services/api";
import {
    addToCart as addProductToCart,
    getCart,
    updateCartQuantity,
} from "../../features/cart/cartSlice";
import {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
} from "../../features/wishlist/wishlistSlice";

import { toast } from "react-toastify";
import "./ProductDetails.css";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&q=85";

const API_BASE_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1"
).replace(/\/api\/v1\/?$/, "");

const getImageUrl = (image) => {
    if (!image) return FALLBACK_IMAGE;

    if (/^https?:\/\//i.test(image)) {
        return image;
    }

    return `${API_BASE_URL}/${image.replace(/^\/+/, "")}`;
};

// Collect every image of a product.

const getProductImages = (product) => {
    if (!product) return [];

    const normalizeImages = (value) => {
        if (!Array.isArray(value)) return [];

        return value
            .map((item) =>
                typeof item === "string"
                    ? item
                    : item?.url || item?.imageUrl
            )
            .filter(Boolean);
    };

    // Prefer the dedicated imageUrls array.
    // Avoid combining multiple fields containing the same photos.
    let images = normalizeImages(product.imageUrls);

    if (images.length === 0) {
        images = normalizeImages(product.images);
    }

    if (images.length === 0 && product.imageUrl) {
        images = [product.imageUrl];
    }

    // Remove exact duplicate image URLs.
    return [...new Set(images)];
};


const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number(price) || 0);

const getWishlistProductId = (item) =>
    Number(item.productId ?? item.product?.id ?? item.product?.productId);

function ProductDetails() {
    const { productId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    // Redux state
    const { token } = useSelector((state) => state.auth);

    const wishlistItems = useSelector(
        (state) => state.wishlist?.items ?? []
    );

    const cartItems = useSelector(
        (state) => state.cart?.items ?? []
    );

    // Local state
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedImage, setSelectedImage] = useState("");
    const [selectedSize, setSelectedSize] = useState("");
    const [quantity, setQuantity] = useState(1);

    const [addingToCart, setAddingToCart] = useState(false);
    const [cartAdded, setCartAdded] = useState(false);
    const [savingWishlist, setSavingWishlist] = useState(false);

    // Load product details.
    useEffect(() => {
        let cancelled = false;

        const loadProduct = async () => {
            try {
                setLoading(true);
                setError("");

                const { data } = await api.get("/products");

                const products = Array.isArray(data)
                    ? data
                    : data?.content || [];

                const found = products.find(
                    (item) => String(item.id) === String(productId)
                );

                if (!found) {
                    throw new Error("Product not found.");
                }

                if (cancelled) return;

                setProduct(found);
                setSelectedImage(getProductImages(found)[0] || "");
                setSelectedSize("");
                setQuantity(1);
                setCartAdded(false);

            } catch (err) {
                if (cancelled) return;

                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to load product details."
                );
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadProduct();

        return () => {
            cancelled = true;
        };
    }, [productId]);

    // Load existing cart when customer logs in.
    useEffect(() => {
        if (token) {
            dispatch(getCart());
        }
    }, [dispatch, token]);

    // Load wishlist.
    useEffect(() => {
        if (token) {
            dispatch(getWishlist());
        }
    }, [dispatch, token]);

    // Product gallery.
    const images = useMemo(
        () => getProductImages(product),
        [product]
    );

    const currentImage = images.includes(selectedImage)
        ? selectedImage
        : images[0] || "";

    const currentIndex = Math.max(
        0,
        images.indexOf(currentImage)
    );

    const showAdjacentImage = (step) => {
        if (images.length < 2) return;

        const next =
            (currentIndex + step + images.length) % images.length;

        setImageZoomed(false);
        setSelectedImage(images[next]);
    };

    // Product variants.
    const variants = useMemo(() => {
        if (!Array.isArray(product?.variants)) return [];

        return product.variants;
    }, [product]);

    const hasVariants = variants.length > 0;

    // Selected variant.
    const selectedVariant = useMemo(() => {
        if (!selectedSize) return null;

        return (
            variants.find(
                (variant) => variant.size === selectedSize
            ) || null
        );
    }, [variants, selectedSize]);

    // Product pricing.
    const price = Number(product?.price) || 0;
    const oldPrice = Number(product?.compareAtPrice) || 0;

    const discount =
        oldPrice > price
            ? Math.round(((oldPrice - price) / oldPrice) * 100)
            : 0;

    // Stock.
    const stock = hasVariants
        ? Number(selectedVariant?.stockQuantity) || 0
        : Number(product?.stockQuantity) || 0;

    const isAvailable =
        product?.active !== false &&
        (hasVariants
            ? Boolean(selectedVariant) && stock > 0
            : stock > 0);

    // Find the cart item for the currently selected product and size.
    const selectedCartItem = cartItems.find((item) => {
        const sameProduct =
            Number(item.productId) === Number(product?.id);

        const sameVariant = hasVariants
            ? Number(item.variantId) === Number(selectedVariant?.id)
            : item.variantId == null;

        return sameProduct && sameVariant;
    });

    const isSelectedSizeInCart = Boolean(selectedCartItem);

    // Wishlist status.
    const isWishlisted = wishlistItems.some(
        (item) =>
            getWishlistProductId(item) === Number(product?.id)
    );

    const imageUrl = getImageUrl(currentImage);

    // Select size and load its existing cart quantity.
    const handleSizeSelect = (variant) => {
        const variantStock = Number(variant.stockQuantity) || 0;

        if (variantStock <= 0) return;

        setSelectedSize(variant.size);

        const existingCartItem = cartItems.find(
            (item) =>
                Number(item.productId) === Number(product.id) &&
                Number(item.variantId) === Number(variant.id)
        );

        // If already in cart, show its current quantity.
        // Otherwise start with quantity 1.
        setQuantity(
            existingCartItem
                ? Number(existingCartItem.quantity)
                : 1
        );

        setCartAdded(false);
    };

    // Change quantity for the selected size.
    const changeQuantity = async (amount) => {
        const newQuantity = Math.min(
            stock,
            Math.max(1, quantity + amount)
        );

        if (newQuantity === quantity) return;

        // If this size is already in the cart,
        // update its existing cart item in the backend.
        if (selectedCartItem) {
            try {
                await dispatch(
                    updateCartQuantity({
                        itemId: selectedCartItem.id,
                        productId: product.id,
                        quantity: newQuantity,
                    })
                ).unwrap();

                setQuantity(newQuantity);
            } catch (err) {
                toast.error(
                    typeof err === "string"
                        ? err
                        : "Unable to update quantity."
                );
            }

            return;
        }

        // Otherwise update the quantity locally.
        setQuantity(newQuantity);
    };

    // Flying product animation.
    const animateProductToBag = () => {
        const source = document.querySelector(
            ".pd-main-image > img"
        );

        const target = document.getElementById(
            "sd-cart-target"
        );

        if (!source || !target) return;

        const sourceRect = source.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();

        const flyingImage = source.cloneNode(true);

        Object.assign(flyingImage.style, {
            position: "fixed",
            left: `${sourceRect.left}px`,
            top: `${sourceRect.top}px`,
            width: `${sourceRect.width}px`,
            height: `${sourceRect.height}px`,
            objectFit: "cover",
            borderRadius: "8px",
            zIndex: "99999",
            pointerEvents: "none",
            margin: "0",
            transformOrigin: "center center",
            boxShadow: "0 8px 30px rgba(0,0,0,0.25)",
        });

        document.body.appendChild(flyingImage);

        const moveX =
            targetRect.left + targetRect.width / 2 -
            (sourceRect.left + sourceRect.width / 2);

        const moveY =
            targetRect.top + targetRect.height / 2 -
            (sourceRect.top + sourceRect.height / 2);

        const animation = flyingImage.animate(
            [
                {
                    transform: "translate(0, 0) scale(1)",
                    opacity: 1,
                },
                {
                    transform: `translate(${moveX * 0.55}px, ${moveY * 0.55}px) scale(0.55)`,
                    opacity: 0.9,
                },
                {
                    transform: `translate(${moveX}px, ${moveY}px) scale(0.08)`,
                    opacity: 0.2,
                },
            ],
            {
                duration: 800,
                easing: "cubic-bezier(0.22, 0.8, 0.25, 1)",
                fill: "forwards",
            }
        );

        animation.onfinish = () => {
            flyingImage.remove();

            target.classList.remove("sd-cart-bounce");
            void target.offsetWidth;
            target.classList.add("sd-cart-bounce");
        };
    };
    // Product image zoom state (mobile tap-to-zoom).
    const [imageZoomed, setImageZoomed] = useState(false);
    // Add product to cart.
    const handleAddToCart = async () => {
        if (!token) {
            toast.info("Please log in to add products to your bag.");
            navigate("/login");
            return;
        }

        if (hasVariants && !selectedVariant) {
            toast.info("Please select a size first.");
            return;
        }

        // Do not add the same size again.
        if (isSelectedSizeInCart) {
            toast.info("This size is already in your bag.");
            return;
        }

        if (!isAvailable) {
            toast.warning(
                hasVariants
                    ? "This size is currently out of stock."
                    : "This product is currently unavailable."
            );
            return;
        }

        if (quantity > stock) {
            toast.warning(`Only ${stock} items are available.`);
            return;
        }

        try {
            setAddingToCart(true);
            setCartAdded(false);

            await dispatch(
                addProductToCart({
                    productId: product.id,
                    variantId: selectedVariant?.id ?? null,
                    quantity,
                })
            ).unwrap();

            // Refresh cart from backend.
            await dispatch(getCart()).unwrap();

            setCartAdded(true);

            // Fly product image to navbar bag.
            animateProductToBag();

            toast.success(
                `${product.name}${hasVariants ? ` (Size ${selectedSize})` : ""} added to your bag!`
            );

        } catch (err) {
            toast.error(
                typeof err === "string"
                    ? err
                    : err?.message || "Unable to add product to bag."
            );
        } finally {
            setAddingToCart(false);
        }
    };
    // Product image zoom: desktop follows the mouse; mobile toggles on tap.
    const handleImageMouseEnter = () => {
        if (window.innerWidth > 768) setImageZoomed(true);
    };

    const handleImageMouseMove = (e) => {
        if (window.innerWidth <= 768) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        const image = e.currentTarget.querySelector(".pd-zoom-image");

        if (image) image.style.transformOrigin = `${x}% ${y}%`;
    };

    const handleImageClick = () => {
        if (window.innerWidth <= 768) {
            setImageZoomed((previous) => !previous);
        }
    };

    const handleImageMouseLeave = (e) => {
        const image = e.currentTarget.querySelector(".pd-zoom-image");
        if (image) image.style.transformOrigin = "center center";
        setImageZoomed(false);
    };
    // Wishlist.
    const handleWishlist = async () => {
        if (!token) {
            toast.info("Please log in to use your wishlist.");
            navigate("/login");
            return;
        }

        try {
            setSavingWishlist(true);

            if (isWishlisted) {
                const existingItem = wishlistItems.find(
                    (item) =>
                        getWishlistProductId(item) === Number(product.id)
                );

                if (existingItem) {
                    await dispatch(
                        removeFromWishlist(existingItem.id)
                    ).unwrap();
                }

                toast.success("Removed from wishlist.");

            } else {
                await dispatch(
                    addToWishlist(product.id)
                ).unwrap();

                toast.success("Added to wishlist.");
            }

        } catch (err) {
            toast.error(
                typeof err === "string"
                    ? err
                    : err?.message || "Unable to update wishlist."
            );
        } finally {
            setSavingWishlist(false);
        }
    };

    // Loading state.
    if (loading) {
        return (
            <div className="pd-state">
                <div className="pd-loader" />
                <p>Loading product details...</p>
            </div>
        );
    }

    // Error state.
    if (error || !product) {
        return (
            <div className="pd-state">
                <h2>Product not available</h2>
                <p>{error || "We couldn't find this product."}</p>

                <button onClick={() => navigate("/shop")}>
                    <ChevronLeft size={17} />
                    Back to Shopping
                </button>
            </div>
        );
    }

    return (
        <main className="pd-page">
            <div className="pd-container">

                <button
                    className="pd-back"
                    onClick={() => navigate(-1)}
                >
                    <ChevronLeft size={17} />
                    Continue Shopping
                </button>

                <div className="pd-layout">

                    {/* PRODUCT IMAGE GALLERY */}
                    <section
                        className={
                            images.length > 1
                                ? "pd-gallery"
                                : "pd-gallery pd-gallery-single"
                        }
                    >
                        {images.length > 1 && (
                            <div className="pd-thumbnails">
                                {images.map((image, index) => (
                                    <button
                                        key={`${image}-${index}`}
                                        type="button"
                                        className={
                                            currentImage === image
                                                ? "pd-thumb active"
                                                : "pd-thumb"
                                        }
                                        onClick={() =>
                                            setSelectedImage(image)
                                        }
                                        aria-label={`Show image ${index + 1}`}
                                    >
                                        <img
                                            src={getImageUrl(image)}
                                            alt={`${product.name} ${index + 1}`}
                                            onError={(e) => {
                                                e.currentTarget.src = FALLBACK_IMAGE;
                                            }}
                                        />
                                    </button>
                                ))}
                            </div>
                        )}

                        <div
                            className={`pd-main-image ${imageZoomed ? "pd-image-zoomed" : ""}`}
                            onMouseEnter={handleImageMouseEnter}
                            onMouseMove={handleImageMouseMove}
                            onMouseLeave={handleImageMouseLeave}
                        >

                            {discount > 0 && (
                                <span className="pd-discount-badge">
                                    {discount}% OFF
                                </span>
                            )}

                            <button
                                className={
                                    isWishlisted
                                        ? "pd-image-heart active"
                                        : "pd-image-heart"
                                }
                                onClick={handleWishlist}
                                disabled={savingWishlist}
                                aria-label="Toggle wishlist"
                            >
                                <Heart
                                    size={22}
                                    fill={
                                        isWishlisted
                                            ? "currentColor"
                                            : "none"
                                    }
                                />
                            </button>

                            <img
                                src={imageUrl}
                                alt={product.name}
                                className="pd-zoom-image"
                                onClick={handleImageClick}
                                onError={(e) => {
                                    e.currentTarget.src = FALLBACK_IMAGE;
                                }}
                            />

                            {images.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        className="pd-arrow pd-arrow-prev"
                                        onClick={() =>
                                            showAdjacentImage(-1)
                                        }
                                        aria-label="Previous image"
                                    >
                                        <ChevronLeft size={22} />
                                    </button>

                                    <button
                                        type="button"
                                        className="pd-arrow pd-arrow-next"
                                        onClick={() =>
                                            showAdjacentImage(1)
                                        }
                                        aria-label="Next image"
                                    >
                                        <ChevronRight size={22} />
                                    </button>

                                    <span className="pd-image-counter">
                                        {currentIndex + 1} / {images.length}
                                    </span>
                                </>
                            )}
                        </div>
                    </section>

                    {/* PRODUCT INFORMATION */}
                    <section className="pd-info">

                        <div className="pd-category">
                            {product.categoryName || "SNEHA'S DENIM"}
                        </div>

                        <h1>{product.name}</h1>

                        <p className="pd-subtitle">
                            {product.shortDescription ||
                                "Discover style and comfort with SNEHA'S DENIM."}
                        </p>

                        <div className="pd-price-row">
                            <strong>{formatPrice(price)}</strong>

                            {oldPrice > price && (
                                <>
                                    <del>{formatPrice(oldPrice)}</del>

                                    <span className="pd-price-discount">
                                        ({discount}% OFF)
                                    </span>
                                </>
                            )}
                        </div>

                        <p className="pd-tax-note">
                            Inclusive of all taxes
                        </p>

                        <div className="pd-divider" />

                        {/* SIZE SELECTOR */}
                        {hasVariants && (
                            <div className="pd-size-section">

                                <div className="pd-section-heading">
                                    <h3>SELECT SIZE</h3>

                                    <span>
                                        {selectedSize
                                            ? `Selected: ${selectedSize}`
                                            : "Please select your size"}
                                    </span>
                                </div>

                                <div className="pd-size-list">
                                    {variants.map((variant) => {
                                        const outOfStock =
                                            Number(variant.stockQuantity) <= 0;

                                        const variantInCart = cartItems.some(
                                            (item) =>
                                                Number(item.productId) ===
                                                Number(product.id) &&
                                                Number(item.variantId) ===
                                                Number(variant.id)
                                        );

                                        return (
                                            <button
                                                key={variant.id}
                                                type="button"
                                                disabled={
                                                    outOfStock &&
                                                    !variantInCart
                                                }
                                                title={
                                                    variantInCart
                                                        ? "Already added to your bag"
                                                        : outOfStock
                                                            ? "Out of stock"
                                                            : `${variant.stockQuantity} available`
                                                }
                                                className={[
                                                    "pd-size",
                                                    selectedSize === variant.size
                                                        ? "active"
                                                        : "",
                                                    outOfStock && !variantInCart
                                                        ? "pd-size-disabled"
                                                        : "",
                                                    variantInCart
                                                        ? "pd-size-in-cart"
                                                        : "",
                                                ].join(" ")}
                                                onClick={() =>
                                                    handleSizeSelect(variant)
                                                }
                                            >
                                                {variant.size}

                                                {variantInCart && (
                                                    <Check
                                                        size={13}
                                                        className="pd-size-check"
                                                    />
                                                )}

                                                {outOfStock && !variantInCart && (
                                                    <span className="pd-size-sold">
                                                        ×
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* QUANTITY */}
                        <div className="pd-quantity-section">
                            <h3>QUANTITY</h3>

                            <div className="pd-quantity-control">
                                <button
                                    onClick={() => changeQuantity(-1)}
                                    disabled={quantity <= 1}
                                    aria-label="Decrease quantity"
                                >
                                    <Minus size={16} />
                                </button>

                                <span>{quantity}</span>

                                <button
                                    onClick={() => changeQuantity(1)}
                                    disabled={
                                        !isAvailable || quantity >= stock
                                    }
                                    aria-label="Increase quantity"
                                >
                                    <Plus size={16} />
                                </button>
                            </div>
                        </div>

                        {/* STOCK STATUS */}
                        <div className="pd-stock">
                            {hasVariants && !selectedVariant ? (
                                <span>
                                    Please select a size to check availability.
                                </span>
                            ) : isSelectedSizeInCart ? (
                                <span>
                                    <Check size={17} />
                                    This size is already in your bag.
                                </span>
                            ) : isAvailable ? (
                                <>
                                    <Check size={17} />
                                    {stock <= 5
                                        ? `Only ${stock} left in stock`
                                        : "In stock and ready to ship"}
                                </>
                            ) : (
                                <span className="pd-out-stock">
                                    Currently out of stock
                                </span>
                            )}
                        </div>

                        {/* ACTION BUTTONS */}
                        <div className="pd-divider" />

                        {/* ACTION BUTTONS */}
                        <div className="pd-actions">

                            <button
                                className={`pd-add-cart ${cartAdded || isSelectedSizeInCart
                                        ? "cart-added"
                                        : ""
                                    }`}
                                onClick={handleAddToCart}
                                disabled={
                                    !product.active ||
                                    addingToCart ||
                                    isSelectedSizeInCart ||
                                    (hasVariants &&
                                        variants.every(
                                            (variant) =>
                                                Number(variant.stockQuantity) <= 0
                                        ))
                                }
                            >
                                {addingToCart ? (
                                    <>
                                        <ShoppingBag size={19} />
                                        ADDING...
                                    </>
                                ) : isSelectedSizeInCart || cartAdded ? (
                                    <>
                                        <Check size={20} />
                                        ADDED TO BAG
                                    </>
                                ) : (
                                    <>
                                        <ShoppingBag size={19} />
                                        ADD TO BAG
                                    </>
                                )}
                            </button>

                            <button
                                className="pd-wishlist"
                                onClick={handleWishlist}
                                disabled={savingWishlist}
                            >
                                <Heart
                                    size={19}
                                    fill={isWishlisted ? "currentColor" : "none"}
                                />
                                WISHLIST
                            </button>

                            {(cartAdded || isSelectedSizeInCart) && (
                                <button
                                    type="button"
                                    className="pd-go-to-bag"
                                    onClick={() => navigate("/my-cart")}
                                >
                                    <ShoppingBag size={19} />
                                    GO TO BAG
                                    <ChevronRight size={18} />
                                </button>
                            )}

                        </div>

                        {/* BENEFITS */}
                        <div className="pd-benefits">

                            <div>
                                <Truck size={21} />
                                <span>
                                    <strong>Delivery</strong>
                                    <small>
                                        Delivery options at checkout
                                    </small>
                                </span>
                            </div>

                            <div>
                                <RotateCcw size={21} />
                                <span>
                                    <strong>Easy Returns</strong>
                                    <small>
                                        Check return eligibility at checkout
                                    </small>
                                </span>
                            </div>

                            <div>
                                <ShieldCheck size={21} />
                                <span>
                                    <strong>Secure Shopping</strong>
                                    <small>
                                        Safe shopping experience
                                    </small>
                                </span>
                            </div>
                        </div>

                        {/* DESCRIPTION */}
                        <div className="pd-description">
                            <h3>PRODUCT DESCRIPTION</h3>

                            <p>
                                {product.description ||
                                    product.shortDescription ||
                                    "Product details will be updated soon."}
                            </p>
                        </div>

                    </section>
                </div>
            </div>
        </main>
    );
}

export default ProductDetails;