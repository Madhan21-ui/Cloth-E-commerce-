import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
    ArrowLeft,
    ShoppingBag,
    Plus,
    Minus,
    Trash2,
    Truck,
    ShieldCheck,
} from "lucide-react";
import { toast } from "react-toastify";

import {
    getCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
} from "../../features/cart/cartSlice";

/* ==========================================================
   Styles live in this file (SNEHA DENIM theme).
   No separate MyCart.css is needed any more.
   ========================================================== */
const styles = `
.my-cart-page {
    --dn-ink: #0f1c2e;
    --dn-muted: #5b6b82;
    --dn-bg: #f2f5f9;
    --dn-surface: #ffffff;
    --dn-line: #d6dfeb;
    --dn-accent: #2f5d8f;
    --dn-accent-dark: #234a73;
    --dn-accent-soft: #e3ecf7;
    --dn-navy: #12294a;
    --dn-success: #1f7a4d;
    --dn-success-soft: #e6f4ec;
    --dn-danger: #b42318;
    --dn-danger-soft: #fef3f2;

    min-height: 100vh;
    min-height: 100dvh;
    background: var(--dn-bg);
    color: var(--dn-ink);
    font-family: inherit;
    padding-bottom: 48px;
}
.my-cart-page *,
.my-cart-page *::before,
.my-cart-page *::after {
    box-sizing: border-box;
}
.my-cart-page button {
    font: inherit;
}

.cart-container {
    width: 100%;
    max-width: 1180px;
    margin: 0 auto;
    padding: 0 24px;
}

/* ---------- top banner (denim with stitching) ---------- */
.cart-topbar {
    position: relative;
    padding: 28px 0 76px;
    background: linear-gradient(135deg, #12294a 0%, #1e4170 55%, #2f5d8f 100%);
    color: #fff;
    border-radius: 0 0 32px 32px;
    overflow: hidden;
}
.cart-topbar::after {
    content: "";
    position: absolute;
    inset: 10px 14px;
    border: 2px dashed rgba(255, 255, 255, 0.28);
    border-radius: 24px;
    pointer-events: none;
}
.cart-topbar .cart-container {
    position: relative;
    z-index: 1;
}
.cart-back-button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 18px;
    padding: 9px 16px;
    border: 1px solid rgba(255, 255, 255, 0.3);
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s;
}
.cart-back-button:hover {
    background: rgba(255, 255, 255, 0.2);
}
.cart-topbar h1 {
    margin: 0 0 6px;
    font-size: clamp(1.8rem, 4vw, 2.6rem);
    line-height: 1.1;
    letter-spacing: -0.03em;
}
.cart-topbar h1 span {
    color: #8fb4de;
}
.cart-topbar p {
    margin: 0;
    color: rgba(255, 255, 255, 0.8);
    font-size: 1rem;
}

/* pull content up over the banner */
.cart-main {
    margin-top: -48px;
    position: relative;
    z-index: 2;
}

/* ---------- shared buttons ---------- */
.cart-primary-button,
.cart-checkout-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 52px;
    padding: 0 28px;
    border: 0;
    border-radius: 14px;
    background: var(--dn-accent);
    color: #fff;
    font-size: 1rem;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 0 10px 24px -10px var(--dn-accent);
    transition: background 0.2s, transform 0.15s;
}
.cart-primary-button:hover:not(:disabled),
.cart-checkout-button:hover:not(:disabled) {
    background: var(--dn-accent-dark);
}
.cart-primary-button:active:not(:disabled),
.cart-checkout-button:active:not(:disabled) {
    transform: translateY(1px);
}
.cart-primary-button:disabled,
.cart-checkout-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}
.my-cart-page button:focus-visible {
    outline: 3px solid var(--dn-accent);
    outline-offset: 2px;
}

/* ---------- loading / error / empty states ---------- */
.cart-message,
.cart-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 56px 24px;
    border: 1px solid var(--dn-line);
    border-radius: 24px;
    background: var(--dn-surface);
    box-shadow: 0 20px 44px -30px rgba(15, 34, 64, 0.4);
    text-align: center;
    color: var(--dn-muted);
}
.cart-message h2,
.cart-empty h2 {
    margin: 4px 0 0;
    color: var(--dn-ink);
    font-size: clamp(1.3rem, 3vw, 1.7rem);
    letter-spacing: -0.02em;
}
.cart-message p,
.cart-empty p {
    max-width: 380px;
    margin: 0 0 8px;
}
.cart-empty-icon {
    display: grid;
    place-items: center;
    width: 96px;
    height: 96px;
    border-radius: 50%;
    background: var(--dn-accent-soft);
    color: var(--dn-accent);
}

/* ---------- main layout ---------- */
.cart-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 380px;
    gap: 24px;
    align-items: start;
}

.cart-products-section {
    padding: 24px;
    border: 1px solid var(--dn-line);
    border-radius: 24px;
    background: var(--dn-surface);
    box-shadow: 0 20px 44px -30px rgba(15, 34, 64, 0.4);
}
.cart-products-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 18px;
    padding-bottom: 16px;
    border-bottom: 1px dashed var(--dn-line);
}
.cart-products-heading h2 {
    margin: 0;
    font-size: 1.25rem;
    letter-spacing: -0.02em;
}
.cart-clear-button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border: 1px solid var(--dn-line);
    border-radius: 10px;
    background: transparent;
    color: var(--dn-danger);
    font-size: 0.88rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s, border-color 0.2s;
}
.cart-clear-button:hover:not(:disabled) {
    background: var(--dn-danger-soft);
    border-color: #fecdca;
}
.cart-clear-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

/* ---------- product row ---------- */
.cart-products-list {
    display: flex;
    flex-direction: column;
    gap: 14px;
}
.cart-product {
    display: grid;
    grid-template-columns: 112px minmax(0, 1fr) auto;
    gap: 18px;
    align-items: center;
    padding: 14px;
    border: 1px solid var(--dn-line);
    border-radius: 18px;
    background: #fafcfe;
    transition: border-color 0.2s, box-shadow 0.2s;
}
.cart-product:hover {
    border-color: #b7c9de;
    box-shadow: 0 12px 28px -20px rgba(15, 34, 64, 0.5);
}
.cart-product-image {
    width: 112px;
    height: 112px;
    overflow: hidden;
    border-radius: 14px;
    background: var(--dn-accent-soft);
}
.cart-product-image img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.cart-product-details {
    min-width: 0;
}
.cart-product-label {
    display: inline-block;
    margin-bottom: 4px;
    color: var(--dn-accent);
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.18em;
}
.cart-product-details h3 {
    margin: 0 0 4px;
    font-size: 1.05rem;
    line-height: 1.3;
    overflow-wrap: anywhere;
}
.cart-product-details > p {
    margin: 0 0 6px;
    color: var(--dn-muted);
    font-weight: 600;
}
.cart-product-size {
    margin: 4px 0 7px;
    color: var(--dn-muted);
    font-size: 0.88rem;
}
.cart-product-size strong {
    color: var(--dn-ink);
    font-weight: 700;
}
.cart-stock {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 999px;
    background: var(--dn-success-soft);
    color: var(--dn-success);
    font-size: 0.78rem;
    font-weight: 600;
}
.cart-product-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-top: 12px;
}

/* quantity stepper */
.cart-quantity {
    display: inline-flex;
    align-items: center;
    border: 1.5px solid var(--dn-line);
    border-radius: 12px;
    background: var(--dn-surface);
    overflow: hidden;
}
.cart-quantity button {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border: 0;
    background: transparent;
    color: var(--dn-accent);
    cursor: pointer;
    transition: background 0.2s;
}
.cart-quantity button:hover:not(:disabled) {
    background: var(--dn-accent-soft);
}
.cart-quantity button:disabled {
    color: #b3bfce;
    cursor: not-allowed;
}
.cart-quantity span {
    min-width: 38px;
    text-align: center;
    font-weight: 700;
}

.cart-remove-button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 10px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: var(--dn-muted);
    font-size: 0.88rem;
    font-weight: 600;
    cursor: pointer;
    transition: color 0.2s, background 0.2s;
}
.cart-remove-button:hover:not(:disabled) {
    background: var(--dn-danger-soft);
    color: var(--dn-danger);
}
.cart-remove-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.cart-product-total {
    align-self: start;
    padding: 6px 12px;
    border-radius: 10px;
    background: var(--dn-accent-soft);
    color: var(--dn-accent-dark);
    font-size: 1.05rem;
    font-weight: 800;
    white-space: nowrap;
}

/* ---------- order summary ---------- */
.cart-summary {
    position: sticky;
    top: 20px;
    padding: 24px;
    border: 1px solid var(--dn-line);
    border-radius: 24px;
    background: var(--dn-surface);
    box-shadow: 0 20px 44px -30px rgba(15, 34, 64, 0.4);
}
.cart-summary h2 {
    margin: 0 0 18px;
    font-size: 1.25rem;
    letter-spacing: -0.02em;
}
.cart-summary-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
    color: var(--dn-muted);
}
.cart-summary-row strong {
    color: var(--dn-ink);
}
.cart-delivery-note {
    margin: 4px 0 6px;
    padding: 10px 12px;
    border: 1px dashed #a9c0dc;
    border-radius: 12px;
    background: var(--dn-accent-soft);
    color: var(--dn-accent-dark);
    font-size: 0.88rem;
    font-weight: 600;
}
.cart-summary-divider {
    height: 0;
    margin: 16px 0;
    border-top: 2px dashed var(--dn-line);
}
.cart-summary-total {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 20px;
    font-size: 1.1rem;
    font-weight: 700;
}
.cart-summary-total strong {
    font-size: 1.5rem;
    letter-spacing: -0.02em;
    color: var(--dn-accent-dark);
}
.cart-checkout-button {
    width: 100%;
}
.cart-security,
.cart-delivery-benefit {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 14px;
    color: var(--dn-muted);
    font-size: 0.88rem;
}
.cart-security svg,
.cart-delivery-benefit svg {
    flex-shrink: 0;
    color: var(--dn-accent);
}

/* ---------- tablet ---------- */
@media (max-width: 960px) {
    .cart-layout {
        grid-template-columns: 1fr;
    }
    .cart-summary {
        position: static;
    }
}

/* ---------- mobile ---------- */
@media (max-width: 640px) {
    .cart-container {
        padding: 0 16px;
    }
    .cart-topbar {
        padding: 20px 0 68px;
        border-radius: 0 0 26px 26px;
    }
    .cart-topbar::after {
        inset: 8px 8px;
        border-radius: 20px;
    }
    .cart-main {
        margin-top: -44px;
    }
    .cart-products-section,
    .cart-summary {
        padding: 18px 14px;
        border-radius: 20px;
    }
    .cart-product {
        grid-template-columns: 88px minmax(0, 1fr);
        gap: 12px;
        padding: 12px;
    }
    .cart-product-image {
        width: 88px;
        height: 88px;
    }
    .cart-product-total {
        grid-column: 1 / -1;
        justify-self: end;
        align-self: auto;
    }
    .cart-product-actions {
        gap: 8px;
    }
    .cart-products-heading h2 {
        font-size: 1.1rem;
    }
}

@media (prefers-reduced-motion: reduce) {
    .my-cart-page * {
        transition: none !important;
    }
}
`;

const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(Number(price) || 0);

function MyCart() {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { token } = useSelector((state) => state.auth);

    const {
        items = [],
        subtotal = 0,
        totalItems = 0,
        mixMatchDiscount = 0,
        payableAmount = 0,
        isLoading,
        isError,
        message,
    } = useSelector((state) => state.cart);

    // Fetch cart when the page opens.
    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        dispatch(getCart());
    }, [dispatch, token, navigate]);

    // Use the backend cart totals so Mix & Match pricing stays consistent
    // with checkout and the order calculation.
    const calculatedSubtotal = items.reduce(
        (total, item) =>
            total + Number(item.price || 0) * Number(item.quantity || 0),
        0
    );

    const backendSubtotal = Number(subtotal);
    const cartSubtotal =
        Number.isFinite(backendSubtotal) && backendSubtotal > 0
            ? backendSubtotal
            : calculatedSubtotal;

    const numericMixMatchDiscount = Math.max(
        0,
        Number(mixMatchDiscount) || 0
    );

    const backendPayableAmount = Number(payableAmount);
    const itemPayableAmount =
        Number.isFinite(backendPayableAmount) &&
            (backendPayableAmount > 0 || cartSubtotal === 0)
            ? backendPayableAmount
            : Math.max(0, cartSubtotal - numericMixMatchDiscount);

    // MADY Basket charges a flat ₹10 delivery fee on every non-empty cart.
    const deliveryCharge = items.length > 0 ? 10 : 0;
    const grandTotal = itemPayableAmount + deliveryCharge;

    const itemCount = items.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    // Increase or decrease product quantity.
    const changeQuantity = async (item, newQuantity) => {
        if (newQuantity < 1) return;

        const stock = Number(item.stockQuantity ?? 99);

        if (newQuantity > stock) {
            toast.warning("You have reached the available stock limit");
            return;
        }

        try {
            await dispatch(
                updateCartQuantity({
                    itemId: item.id,
                    productId: item.productId,
                    quantity: newQuantity,
                })
            ).unwrap();
        } catch (error) {
            toast.error(
                typeof error === "string"
                    ? error
                    : "Unable to update product quantity"
            );
        }
    };

    // Remove an individual product.
    const handleRemove = async (itemId) => {
        try {
            await dispatch(removeFromCart(itemId)).unwrap();
            toast.success("Product removed from your bag");
        } catch (error) {
            toast.error(
                typeof error === "string"
                    ? error
                    : "Unable to remove product"
            );
        }
    };

    // Clear the entire shopping bag.
    const handleClearCart = async () => {
        if (!items.length) return;

        const confirmed = window.confirm(
            "Are you sure you want to remove all products from your bag?"
        );

        if (!confirmed) return;

        try {
            await dispatch(clearCart()).unwrap();
            toast.success("Your shopping bag has been cleared");
        } catch (error) {
            toast.error(
                typeof error === "string"
                    ? error
                    : "Unable to clear your shopping bag"
            );
        }
    };

    if (!token) {
        return null;
    }

    return (
        <div className="my-cart-page">
            <style>{styles}</style>

            <div className="cart-topbar">
                <div className="cart-container">
                    <button
                        className="cart-back-button"
                        onClick={() => navigate("/shop")}
                    >
                        <ArrowLeft size={18} />
                        Continue Shopping
                    </button>

                    <h1>
                        My Shopping Bag<span>.</span>
                    </h1>

                    <p>
                        {itemCount} {itemCount === 1 ? "item" : "items"} in your bag
                    </p>
                </div>
            </div>

            <main className="cart-container cart-main">
                {isLoading && items.length === 0 ? (
                    <div className="cart-message">
                        <ShoppingBag size={42} />
                        <h2>Loading your shopping bag...</h2>
                    </div>
                ) : isError && items.length === 0 ? (
                    <div className="cart-message">
                        <ShoppingBag size={42} />
                        <h2>Unable to load your bag</h2>
                        <p>{message || "Please try again."}</p>
                        <button
                            className="cart-primary-button"
                            onClick={() => dispatch(getCart())}
                        >
                            Try Again
                        </button>
                    </div>
                ) : items.length === 0 ? (
                    <div className="cart-empty">
                        <div className="cart-empty-icon">
                            <ShoppingBag size={48} />
                        </div>

                        <h2>Your bag is looking a little empty!</h2>

                        <p>
                            Looks like you haven't added anything to your
                            shopping bag yet.
                        </p>

                        <button
                            className="cart-primary-button"
                            onClick={() => navigate("/shop")}
                        >
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    <div className="cart-layout">
                        <section className="cart-products-section">
                            <div className="cart-products-heading">
                                <h2>Your Items ({totalItems || itemCount})</h2>

                                <button
                                    className="cart-clear-button"
                                    onClick={handleClearCart}
                                    disabled={isLoading}
                                >
                                    <Trash2 size={16} />
                                    Clear Bag
                                </button>
                            </div>

                            <div className="cart-products-list">
                                {items.map((item) => {
                                    const stock = Number(
                                        item.stockQuantity ?? 99
                                    );

                                    return (
                                        <article
                                            className="cart-product"
                                            key={item.id}
                                        >
                                            <div className="cart-product-image">
                                                <img
                                                    src={
                                                        item.imageUrl?.startsWith("http")
                                                            ? item.imageUrl
                                                            : `${import.meta.env.VITE_API_URL?.replace("/api/v1", "") || "http://localhost:8080"}${item.imageUrl}`
                                                    }
                                                    alt={item.productName || "Product"}
                                                    onError={(e) => {
                                                        e.currentTarget.onerror = null;
                                                        e.currentTarget.src = "/images/product-placeholder.png";
                                                    }}
                                                />
                                            </div>

                                            <div className="cart-product-details">
                                                <span className="cart-product-label">
                                                    SNEHA DENIM
                                                </span>

                                                <h3>{item.productName}</h3>

                                                {item.selectedSize && (
                                                    <div className="cart-product-size">
                                                        Size: <strong>{item.selectedSize}</strong>
                                                    </div>
                                                )}

                                                <p>
                                                    {formatPrice(item.price)}
                                                </p>

                                                <span className="cart-stock">
                                                    {stock > 0
                                                        ? `${stock} available`
                                                        : "Out of stock"}
                                                </span>

                                                <div className="cart-product-actions">
                                                    <div className="cart-quantity">
                                                        <button
                                                            onClick={() =>
                                                                changeQuantity(
                                                                    item,
                                                                    Number(item.quantity) - 1
                                                                )
                                                            }
                                                            disabled={
                                                                isLoading ||
                                                                Number(item.quantity) <= 1
                                                            }
                                                            aria-label="Decrease quantity"
                                                        >
                                                            <Minus size={15} />
                                                        </button>

                                                        <span>
                                                            {item.quantity}
                                                        </span>

                                                        <button
                                                            onClick={() =>
                                                                changeQuantity(
                                                                    item,
                                                                    Number(item.quantity) + 1
                                                                )
                                                            }
                                                            disabled={
                                                                isLoading ||
                                                                Number(item.quantity) >= stock
                                                            }
                                                            aria-label="Increase quantity"
                                                        >
                                                            <Plus size={15} />
                                                        </button>
                                                    </div>

                                                    <button
                                                        className="cart-remove-button"
                                                        onClick={() =>
                                                            handleRemove(item.id)
                                                        }
                                                        disabled={isLoading}
                                                    >
                                                        <Trash2 size={15} />
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="cart-product-total">
                                                {formatPrice(
                                                    Number(item.price) *
                                                    Number(item.quantity)
                                                )}
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        </section>

                        <aside className="cart-summary">
                            <h2>Order Summary</h2>

                            <div className="cart-summary-row">
                                <span>Subtotal ({itemCount} items)</span>
                                <strong>{formatPrice(cartSubtotal)}</strong>
                            </div>

                            {numericMixMatchDiscount > 0 && (
                                <div className="cart-summary-row">
                                    <span>Mix &amp; Match Discount</span>
                                    <strong style={{ color: "var(--dn-success)" }}>
                                        - {formatPrice(numericMixMatchDiscount)}
                                    </strong>
                                </div>
                            )}

                            <div className="cart-summary-row">
                                <span>Delivery Charge</span>
                                <strong>
                                    {deliveryCharge === 0
                                        ? "FREE"
                                        : formatPrice(deliveryCharge)}
                                </strong>
                            </div>

                            <div className="cart-delivery-note">
                                Flat ₹10 delivery charge on every order.
                            </div>

                            <div className="cart-summary-divider" />

                            <div className="cart-summary-total">
                                <span>Grand Total</span>
                                <strong>{formatPrice(grandTotal)}</strong>
                            </div>

                            <button
                                className="cart-checkout-button"
                                onClick={() => navigate("/checkout")}
                                disabled={isLoading || items.length === 0}
                            >
                                Proceed to Checkout
                            </button>

                            <div className="cart-security">
                                <ShieldCheck size={19} />
                                <span>Secure shopping experience</span>
                            </div>

                            <div className="cart-delivery-benefit">
                                <Truck size={19} />
                                <span>
                                    Flat ₹10 delivery charge applies to every order
                                </span>
                            </div>
                        </aside>
                    </div>
                )}
            </main>
        </div>
    );
}

export default MyCart;