
import React from "react";
import { Search, Plus, Check } from "lucide-react";
import ProductCard from "./ProductCard";

function Products({
    products = [],
    wishlist = [],
    cartItems = [],
    onAddToBag,
    onToggleWishlist,
    onOpenProduct,
    loading,
    error,
    onRetry,
    onClearFilters,
    visible = 8,
    pageSize = 8,
    onShowMore,
    filtersActive = false,
}) {
    if (loading) {
        return (
            <div className="sd-grid" aria-busy="true">
                {Array.from({ length: 8 }).map((_, index) => (
                    <div className="sd-skeleton-card" key={index}>
                        <div className="sd-skel" />
                    </div>
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="sd-empty">
                <h3>Products didn't load</h3>
                <p>{error}</p>

                <button className="sd-btn" onClick={onRetry}>
                    Reload page
                </button>
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="sd-empty">
                <Search size={32} />
                <h3>Nothing matches yet</h3>
                <p>Try a different search, or remove a filter.</p>

                <button className="sd-btn" onClick={onClearFilters}>
                    Clear all filters
                </button>
            </div>
        );
    }

    const visibleProducts = products.slice(0, visible);

    return (
        <>
            <div className="sd-grid">
                {visibleProducts.map((product) => {
                    const isWishlisted = wishlist.some(
                        (id) => Number(id) === Number(product.id)
                    );

                    const inCart = cartItems.some(
                        (item) =>
                            Number(
                                item.productId ??
                                item.product?.id ??
                                item.product?.productId
                            ) === Number(product.id)
                    );

                    return (
                        <ProductCard
                            key={product.id}
                            product={product}
                            onAddToBag={onAddToBag}
                            onToggleWishlist={onToggleWishlist}
                            onOpenProduct={onOpenProduct}
                            isWishlisted={isWishlisted}
                            inCart={inCart}
                        />
                    );
                })}
            </div>

            <div className="sd-more">
                <span>
                    Showing {visibleProducts.length} of {products.length}
                </span>

                {visible < products.length ? (
                    <button
                        type="button"
                        className="sd-btn sd-btn-line"
                        onClick={onShowMore}
                    >
                        Show more <Plus size={17} />
                    </button>
                ) : (
                    filtersActive && (
                        <button
                            type="button"
                            className="sd-btn sd-btn-line"
                            onClick={onClearFilters}
                        >
                            See all products <Check size={17} />
                        </button>
                    )
                )}
            </div>
        </>
    );
}

export default Products;
