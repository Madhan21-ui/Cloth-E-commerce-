
import React from "react";
import { Heart, Plus, Check } from "lucide-react";

const API_BASE_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1"
).replace(/\/api\/v1\/?$/, "");

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=85";

const getImageUrl = (image) => {
    if (!image) return FALLBACK_IMAGE;
    if (/^https?:\/\//i.test(image)) return image;
    return `${API_BASE_URL}/${image.replace(/^\/+/, "")}`;
};

const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number(price) || 0);

function ProductCard({
    product,
    onAddToBag,
    onToggleWishlist,
    onOpenProduct,
    isWishlisted = false,
    inCart = false,
}) {
    if (!product) return null;

    const isInactive = product.active === false;
    const isOutOfStock =
        !isInactive && Number(product.stockQuantity) <= 0;

    const isAvailable = !isInactive && !isOutOfStock;

    const hasDiscount =
        Number(product.oldPrice) > Number(product.price);

    const discountPercentage = hasDiscount
        ? Math.round(
            ((Number(product.oldPrice) - Number(product.price)) /
                Number(product.oldPrice)) * 100
        )
        : 0;

    let badgeText = "";
    let badgeClass = "";

    if (isInactive) {
        badgeText = "COMING SOON";
        badgeClass = "soon";
    } else if (isOutOfStock) {
        badgeText = "OUT OF STOCK";
        badgeClass = "out";
    } else if (product.badge) {
        badgeText = product.badge;
    }

    const openDetails = () => {
        onOpenProduct?.(product);
    };

    return (
        <article
            className={`sd-card ${!isAvailable ? "is-off" : ""}`}
            onClick={openDetails}
            onKeyDown={(event) => {
                if (
                    (event.key === "Enter" || event.key === " ") &&
                    event.target === event.currentTarget
                ) {
                    event.preventDefault();
                    openDetails();
                }
            }}
            role="link"
            tabIndex={0}
            aria-label={`View ${product.name}`}
        >
            <div className="sd-card-media">
                <img
                    src={getImageUrl(product.image || product.imageUrl)}
                    alt={product.name || "Product"}
                    loading="lazy"
                    onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = FALLBACK_IMAGE;
                    }}
                />

                {badgeText && (
                    <span className={`sd-flag ${badgeClass}`}>
                        {badgeText}
                    </span>
                )}

                <button
                    type="button"
                    className={`sd-heart ${isWishlisted ? "saved" : ""}`}
                    onClick={(event) => {
                        event.stopPropagation();
                        onToggleWishlist?.(product);
                    }}
                    aria-label={
                        isWishlisted
                            ? "Remove from wishlist"
                            : "Add to wishlist"
                    }
                >
                    <Heart
                        size={19}
                        fill={isWishlisted ? "currentColor" : "none"}
                    />
                </button>

                <button
                    type="button"
                    className="sd-add"
                    onClick={(event) => {
                        event.stopPropagation();
                        onAddToBag?.(product);
                    }}
                    disabled={!isAvailable}
                >
                    {isInactive ? (
                        "COMING SOON"
                    ) : isOutOfStock ? (
                        "OUT OF STOCK"
                    ) : inCart ? (
                        <>
                            <Check size={17} />
                            ADD ANOTHER
                        </>
                    ) : (
                        <>
                            <Plus size={17} />
                            QUICK ADD
                        </>
                    )}
                </button>
            </div>

            <div className="sd-card-body">
                <span className="sd-card-cat">
                    {product.category || "Collection"}
                </span>

                <h3>{product.name}</h3>

                {product.description && (
                    <p className="sd-card-desc">
                        {product.description}
                    </p>
                )}

                <div className="sd-price">
                    <strong>{formatPrice(product.price)}</strong>

                    {hasDiscount && (
                        <>
                            <del>{formatPrice(product.oldPrice)}</del>
                            <span>{discountPercentage}% OFF</span>
                        </>
                    )}
                </div>

                <button
                    type="button"
                    className="sd-view-details"
                    onClick={(event) => {
                        event.stopPropagation();
                        openDetails();
                    }}
                >
                    VIEW DETAILS
                </button>
            </div>
        </article>
    );
}

export default ProductCard;
