
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
    MapPin,
    Package,
    CreditCard,
    ArrowLeft,
    TicketPercent,
    Tag,
    CheckCircle,
    X,
    Loader2,
    RefreshCw,
} from 'lucide-react';

import addressService from '../../features/addresses/addressService';
import orderService from '../../features/orders/orderService';
import { getCart } from '../../features/cart/cartSlice';
import api from '../../services/api';

const checkoutStyles = `
.checkout-page {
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
    min-height: 100vh;
    min-height: 100dvh;
    padding-bottom: 48px;
    background: var(--dn-bg);
    color: var(--dn-ink);
}
.checkout-page *, .checkout-page *::before, .checkout-page *::after { box-sizing: border-box; }
.checkout-page button { font: inherit; }
.checkout-container { width: 100%; max-width: 1180px; margin: 0 auto; padding: 0 24px; }
.checkout-topbar {
    position: relative;
    padding: 28px 0 76px;
    color: #fff;
    background: linear-gradient(135deg, #12294a 0%, #1e4170 55%, #2f5d8f 100%);
    border-radius: 0 0 32px 32px;
    overflow: hidden;
}
.checkout-topbar::after {
    content: ""; position: absolute; inset: 10px 14px;
    border: 2px dashed rgba(255,255,255,.28); border-radius: 24px; pointer-events: none;
}
.checkout-topbar .checkout-container { position: relative; z-index: 1; }
.checkout-back-button {
    display: inline-flex; align-items: center; gap: 8px;
    margin-bottom: 18px; padding: 9px 16px;
    border: 1px solid rgba(255,255,255,.3); border-radius: 999px;
    background: rgba(255,255,255,.1); color: #fff;
    font-size: .9rem; font-weight: 600; cursor: pointer; transition: background .2s;
}
.checkout-back-button:hover { background: rgba(255,255,255,.2); }
.checkout-heading h1 {
    margin: 0 0 6px; font-size: clamp(1.8rem,4vw,2.6rem);
    line-height: 1.1; letter-spacing: -.03em; color: #fff;
}
.checkout-heading h1 span { color: #8fb4de; }
.checkout-heading p { margin: 0; color: rgba(255,255,255,.8); font-size: 1rem; }
.checkout-main-wrap { position: relative; z-index: 2; margin-top: -48px; }
.checkout-layout {
    display: grid; grid-template-columns: minmax(0,1fr) 380px;
    gap: 24px; align-items: start;
}
.checkout-main { display: flex; flex-direction: column; gap: 18px; min-width: 0; }
.checkout-card, .checkout-coupon-card, .checkout-summary {
    padding: 24px; border: 1px solid var(--dn-line); border-radius: 24px;
    background: var(--dn-surface); box-shadow: 0 20px 44px -30px rgba(15,34,64,.4);
}
.checkout-section-heading, .checkout-coupon-title {
    display: flex; align-items: center; gap: 12px; margin-bottom: 20px;
    padding-bottom: 15px; border-bottom: 1px dashed var(--dn-line); color: var(--dn-accent);
}
.checkout-section-heading h2, .checkout-coupon-title h2, .checkout-summary h2 {
    margin: 0; color: var(--dn-ink); font-size: 1.2rem; letter-spacing: -.02em;
}
.checkout-section-heading p, .checkout-coupon-title p {
    margin: 5px 0 0; color: var(--dn-muted); font-size: .88rem;
}
.checkout-address-list { display: flex; flex-direction: column; gap: 12px; }
.checkout-address-option {
    display: flex; gap: 12px; padding: 16px; cursor: pointer;
    border: 1px solid var(--dn-line); border-radius: 16px; background: #fafcfe;
    transition: border-color .2s, background .2s, box-shadow .2s;
}
.checkout-address-option.selected {
    border-color: var(--dn-accent); background: var(--dn-accent-soft);
    box-shadow: 0 8px 20px -16px var(--dn-accent);
}
.checkout-address-option input, .checkout-payment-option input {
    width: 17px; height: 17px; margin-top: 3px; accent-color: var(--dn-accent);
}
.checkout-address-details { flex: 1; min-width: 0; }
.checkout-address-top { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 8px; }
.checkout-address-top span {
    padding: 3px 9px; border-radius: 999px; background: var(--dn-accent-soft);
    color: var(--dn-accent-dark); font-size: 11px; font-weight: 600;
}
.checkout-address-top small { color: var(--dn-success); font-size: 10px; font-weight: 800; }
.checkout-address-details p { margin: 4px 0; color: var(--dn-muted); font-size: 13px; line-height: 1.5; }
.checkout-add-address, .checkout-empty-address button {
    margin-top: 16px; padding: 10px 15px; border: 1px solid var(--dn-accent);
    border-radius: 10px; background: var(--dn-accent-soft); color: var(--dn-accent-dark);
    cursor: pointer; font-weight: 700;
}
.checkout-payment-option {
    display: flex; align-items: center; gap: 13px; padding: 16px;
    border: 1px solid #b7c9de; border-radius: 16px; background: var(--dn-accent-soft);
}
.checkout-payment-option div { flex: 1; }
.checkout-payment-option p { margin: 5px 0 0; color: var(--dn-muted); font-size: 13px; }
.checkout-payment-option > span {
    padding: 5px 10px; border-radius: 999px; background: #fff;
    color: var(--dn-accent-dark); font-size: 12px; font-weight: 800;
}
.checkout-product {
    display: flex; align-items: center; gap: 15px; padding: 14px 0;
    border-top: 1px dashed var(--dn-line);
}
.checkout-product img {
    width: 76px; height: 76px; flex-shrink: 0; object-fit: cover;
    border: 1px solid var(--dn-line); border-radius: 14px; background: var(--dn-accent-soft);
}
.checkout-product-info { flex: 1; min-width: 0; }
.checkout-product-info strong { color: var(--dn-ink); font-size: 14px; }
.checkout-product-info p { margin: 6px 0 0; color: var(--dn-muted); font-size: 12px; }
.checkout-product > strong {
    padding: 7px 11px; border-radius: 10px; background: var(--dn-accent-soft);
    color: var(--dn-accent-dark); font-size: 14px; white-space: nowrap;
}
.checkout-summary { position: sticky; top: 20px; }
.checkout-summary h2 { margin-bottom: 20px; }
.checkout-summary-row, .checkout-summary-total {
    display: flex; justify-content: space-between; gap: 12px; margin: 15px 0; font-size: 14px;
}
.checkout-summary-row span { color: var(--dn-muted); }
.checkout-summary-row strong { color: var(--dn-ink); }
.checkout-summary-total {
    align-items: center; margin: 18px 0 20px; padding-top: 18px;
    border-top: 2px dashed var(--dn-line); font-size: 1.05rem; font-weight: 800;
}
.checkout-summary-total strong { color: var(--dn-accent-dark); font-size: 1.5rem; }
.checkout-place-order {
    display: flex; align-items: center; justify-content: center; width: 100%; min-height: 52px;
    padding: 13px 20px; border: 0; border-radius: 14px;
    background: var(--dn-accent); color: #fff; font-size: 1rem; font-weight: 800;
    cursor: pointer; box-shadow: 0 10px 24px -10px var(--dn-accent); transition: background .2s, transform .15s;
}
.checkout-place-order:hover:not(:disabled) { background: var(--dn-accent-dark); }
.checkout-place-order:active:not(:disabled) { transform: translateY(1px); }
.checkout-place-order:disabled { opacity: .55; cursor: not-allowed; }
.checkout-secure-note {
    display: flex; justify-content: center; align-items: center; gap: 7px;
    margin: 14px 0 0; color: var(--dn-muted); font-size: 12px;
}
.checkout-secure-note::before { content: "✓"; color: var(--dn-success); font-weight: 900; }
.checkout-empty-address { color: var(--dn-muted); font-size: 14px; }
.checkout-coupon-title { margin-bottom: 16px; }
.checkout-applied-coupon {
    display: flex; justify-content: space-between; align-items: center; gap: 12px;
    padding: 15px; border: 1px solid #b7d9c5; border-radius: 14px; background: var(--dn-success-soft);
}
.checkout-applied-left { display: flex; align-items: center; gap: 11px; min-width: 0; }
.checkout-applied-icon {
    display: grid; place-items: center; width: 38px; height: 38px; flex-shrink: 0;
    border-radius: 10px; background: #d5ebde; color: var(--dn-success);
}
.checkout-applied-left strong { display: block; color: #17613e; font-size: 14px; }
.checkout-applied-left p { margin: 4px 0 0; color: #568267; font-size: 12px; }
.checkout-remove-coupon {
    display: inline-flex; align-items: center; gap: 5px; border: 0; background: transparent;
    color: var(--dn-danger); font-size: 12px; font-weight: 700; cursor: pointer;
}
.checkout-coupon-list { display: flex; flex-direction: column; gap: 12px; margin-top: 16px; }
.checkout-coupon-item {
    display: flex; align-items: center; justify-content: space-between; gap: 14px;
    padding: 15px; border: 1px dashed #b7c9de; border-radius: 14px; background: #fafcfe;
}
.checkout-coupon-info { min-width: 0; }
.checkout-coupon-code {
    display: inline-block; padding: 5px 9px; border: 1px dashed #9bb5d2;
    border-radius: 7px; background: var(--dn-accent-soft); color: var(--dn-accent-dark);
    font-size: 12px; font-weight: 800; letter-spacing: .5px;
}
.checkout-coupon-info p { margin: 7px 0 0; color: var(--dn-muted); font-size: 12px; line-height: 1.5; }
.checkout-coupon-info small { display: block; margin-top: 5px; color: #8291a5; font-size: 11px; }
.checkout-apply-button {
    flex-shrink: 0; padding: 9px 15px; border: 1px solid var(--dn-accent);
    border-radius: 10px; background: #fff; color: var(--dn-accent-dark);
    font-size: 12px; font-weight: 800; cursor: pointer;
}
.checkout-apply-button:hover:not(:disabled) { background: var(--dn-accent); color: #fff; }
.checkout-apply-button:disabled { opacity: .55; cursor: not-allowed; }
.checkout-coupon-empty, .checkout-coupon-loading { padding: 12px 0; color: var(--dn-muted); font-size: 13px; }
.checkout-coupon-loading { display: flex; align-items: center; gap: 9px; }
.checkout-discount-row strong { color: var(--dn-success); }
.checkout-delivery-note {
    margin: 16px 0; padding: 11px 12px; border: 1px dashed #a9c0dc;
    border-radius: 12px; background: var(--dn-accent-soft); color: var(--dn-accent-dark);
    font-size: 12px; font-weight: 600;
}
.checkout-coupon-error { margin-top: 10px; color: var(--dn-danger); font-size: 12px; }
.checkout-loading {
    min-height: 60vh; display: grid; place-items: center;
    background: var(--dn-bg); color: var(--dn-accent); font-weight: 700;
}
.checkout-page button:focus-visible { outline: 3px solid #8fb4de; outline-offset: 2px; }
@media (max-width: 960px) {
    .checkout-layout { grid-template-columns: 1fr; }
    .checkout-summary { position: static; }
}
@media (max-width: 640px) {
    .checkout-container { padding: 0 16px; }
    .checkout-topbar { padding: 20px 0 68px; border-radius: 0 0 26px 26px; }
    .checkout-topbar::after { inset: 8px; border-radius: 20px; }
    .checkout-main-wrap { margin-top: -44px; }
    .checkout-card, .checkout-coupon-card, .checkout-summary { padding: 18px 14px; border-radius: 20px; }
    .checkout-product img { width: 64px; height: 64px; }
    .checkout-coupon-item { align-items: flex-start; }
    .checkout-apply-button { padding: 8px 11px; }
}
@media (prefers-reduced-motion: reduce) { .checkout-page * { transition: none !important; } }
`;

const getCouponCode = (coupon) =>
    coupon?.code || coupon?.couponCode || '';

const getCouponDescription = (coupon) =>
    coupon?.description || coupon?.message || 'Special offer for your order';

const getDiscountValue = (result) =>
    Number(
        result?.discountAmount ??
        result?.discount ??
        result?.discountValue ??
        0
    );

const Checkout = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const {
        items = [],
        subtotal = 0,
        mixMatchDiscount = 0,
        payableAmount = 0,
        isLoading = false,
    } = useSelector((state) => state.cart);

    const [addresses, setAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState('');
    const [loadingAddresses, setLoadingAddresses] = useState(true);
    const [placingOrder, setPlacingOrder] = useState(false);

    const [coupons, setCoupons] = useState([]);
    const [loadingCoupons, setLoadingCoupons] = useState(true);
    const [applyingCoupon, setApplyingCoupon] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [couponError, setCouponError] = useState('');

    useEffect(() => {
        const style = document.createElement('style');
        style.id = 'mady-checkout-styles';
        style.textContent = checkoutStyles;
        document.head.appendChild(style);

        return () => style.remove();
    }, []);

    useEffect(() => {
        dispatch(getCart());

        const loadAddresses = async () => {
            try {
                const response = await addressService.getAddresses();
                const list = Array.isArray(response) ? response : [];

                setAddresses(list);

                const defaultAddress = list.find(
                    (address) => address.isDefault
                );

                if (defaultAddress) {
                    setSelectedAddressId(String(defaultAddress.id));
                } else if (list.length > 0) {
                    setSelectedAddressId(String(list[0].id));
                }
            } catch (error) {
                toast.error(
                    error.response?.data?.message ||
                    'Unable to load addresses'
                );
            } finally {
                setLoadingAddresses(false);
            }
        };

        const loadCoupons = async () => {
            try {
                const response = await api.get('/coupons/available');
                const data = response.data;

                const list = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.content)
                        ? data.content
                        : Array.isArray(data?.coupons)
                            ? data.coupons
                            : [];

                setCoupons(list);
            } catch (error) {
                console.error('Unable to load coupons:', error);
                setCoupons([]);
            } finally {
                setLoadingCoupons(false);
            }
        };

        loadAddresses();
        loadCoupons();
    }, [dispatch]);

    // Delivery is always ₹10, regardless of the coupon.
    const deliveryCharge = items.length > 0 ? 10 : 0;

    const numericSubtotal = Number(subtotal) || 0;
    const numericMixMatchDiscount = Number(mixMatchDiscount) || 0;
    const mixMatchActive = numericMixMatchDiscount > 0;

    const numericPayableAmount = Number(payableAmount);
    const itemAmount =
        Number.isFinite(numericPayableAmount) &&
            (numericPayableAmount > 0 || numericSubtotal === 0)
            ? numericPayableAmount
            : Math.max(0, numericSubtotal - numericMixMatchDiscount);

    const discountAmount = !mixMatchActive && appliedCoupon
        ? Math.min(getDiscountValue(appliedCoupon), itemAmount)
        : 0;

    const totalAmount = Math.max(
        0,
        itemAmount - discountAmount + deliveryCharge
    );

    useEffect(() => {
        if (mixMatchActive && appliedCoupon) {
            setAppliedCoupon(null);
            setCouponError('');
            toast.info('Coupons cannot be combined with Mix & Match offers.');
        }
    }, [mixMatchActive, appliedCoupon]);

    const handleApplyCoupon = async (couponCode) => {
        if (!couponCode || applyingCoupon) return;

        if (mixMatchActive) {
            toast.error('Coupons cannot be applied with a Mix & Match offer.');
            return;
        }

        if (numericSubtotal <= 0) {
            toast.error('Your cart is empty.');
            return;
        }

        try {
            setApplyingCoupon(couponCode);
            setCouponError('');

            const response = await api.post('/coupons/apply', {
                couponCode,
            });

            const result = response.data;

            if (
                result?.eligible === false ||
                result?.success === false
            ) {
                const message =
                    result?.message || 'This coupon is not applicable.';
                setCouponError(message);
                toast.error(message);
                return;
            }

            const discount = getDiscountValue(result);

            if (discount <= 0) {
                const message =
                    result?.message || 'This coupon does not provide a discount for your cart.';
                setCouponError(message);
                toast.error(message);
                return;
            }

            setAppliedCoupon({
                ...result,
                code: result?.code || result?.couponCode || couponCode,
                discountAmount: discount,
            });

            toast.success(
                `${couponCode} applied! You saved ₹${discount.toFixed(2)}.`
            );
        } catch (error) {
            const message =
                error.response?.data?.message ||
                'Unable to apply this coupon. Please try again.';

            setCouponError(message);
            toast.error(message);
        } finally {
            setApplyingCoupon('');
        }
    };

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null);
        setCouponError('');
        toast.info('Coupon removed.');
    };

    const handlePlaceOrder = async () => {
        if (!selectedAddressId) {
            toast.error('Please select a delivery address');
            return;
        }

        if (!items.length) {
            toast.error('Your bag is empty');
            navigate('/my-cart');
            return;
        }

        try {
            setPlacingOrder(true);

            const orderRequest = {
                addressId: Number(selectedAddressId),
                paymentMethod: 'COD',
            };

            // Send the coupon code only. The backend calculates the discount.
            if (appliedCoupon?.code) {
                orderRequest.couponCode = appliedCoupon.code;
            }

            const order = await orderService.placeOrder(orderRequest);

            toast.success('Your order has been placed successfully!');

            await dispatch(getCart());

            navigate('/order-success', {
                state: { order },
            });
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                'Unable to place your order'
            );
        } finally {
            setPlacingOrder(false);
        }
    };

    if (loadingAddresses || isLoading) {
        return (
            <div className="checkout-loading">
                Loading checkout...
            </div>
        );
    }

    return (
        <div className="checkout-page">
            <div className="checkout-topbar">
                <div className="checkout-container">
                    <button
                        className="checkout-back-button"
                        onClick={() => navigate('/my-cart')}
                    >
                        <ArrowLeft size={18} />
                        Back to Bag
                    </button>

                    <div className="checkout-heading">
                        <h1>Checkout<span>.</span></h1>
                        <p>Complete your order with MADY Basket.</p>
                    </div>
                </div>
            </div>

            <main className="checkout-container checkout-main-wrap">
                <div className="checkout-layout">

                    <div className="checkout-main">

                        {/* Delivery Address */}
                        <section className="checkout-card">
                            <div className="checkout-section-heading">
                                <MapPin size={21} />
                                <div>
                                    <h2>Delivery Address</h2>
                                    <p>Select where you want your order delivered.</p>
                                </div>
                            </div>

                            {addresses.length === 0 ? (
                                <div className="checkout-empty-address">
                                    <p>You haven't saved any delivery addresses.</p>
                                    <button
                                        onClick={() => navigate('/my-addresses')}
                                    >
                                        Add Delivery Address
                                    </button>
                                </div>
                            ) : (
                                <div className="checkout-address-list">
                                    {addresses.map((address) => (
                                        <label
                                            className={`checkout-address-option ${String(selectedAddressId) === String(address.id)
                                                ? 'selected'
                                                : ''
                                                }`}
                                            key={address.id}
                                        >
                                            <input
                                                type="radio"
                                                name="deliveryAddress"
                                                value={address.id}
                                                checked={
                                                    String(selectedAddressId) === String(address.id)
                                                }
                                                onChange={() =>
                                                    setSelectedAddressId(String(address.id))
                                                }
                                            />

                                            <div className="checkout-address-details">
                                                <div className="checkout-address-top">
                                                    <strong>{address.fullName}</strong>
                                                    <span>{address.addressType}</span>

                                                    {address.isDefault && (
                                                        <small>DEFAULT</small>
                                                    )}
                                                </div>

                                                <p>{address.phone}</p>
                                                <p>{address.addressLine}</p>
                                                <p>
                                                    {address.city}, {address.state} - {address.pincode}
                                                </p>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            )}

                            {addresses.length > 0 && (
                                <button
                                    className="checkout-add-address"
                                    onClick={() => navigate('/my-addresses')}
                                >
                                    + Manage Addresses
                                </button>
                            )}
                        </section>

                        {/* Payment Method */}
                        <section className="checkout-card">
                            <div className="checkout-section-heading">
                                <CreditCard size={21} />
                                <div>
                                    <h2>Payment Method</h2>
                                    <p>Choose how you want to pay.</p>
                                </div>
                            </div>

                            <div className="checkout-payment-option">
                                <input type="radio" checked readOnly />

                                <div>
                                    <strong>Cash on Delivery</strong>
                                    <p>Pay when your order arrives.</p>
                                </div>

                                <span>COD</span>
                            </div>
                        </section>

                        {/* Order Items */}
                        <section className="checkout-card">
                            <div className="checkout-section-heading">
                                <Package size={21} />
                                <div>
                                    <h2>Order Items</h2>
                                    <p>{items.length} product(s) in your bag.</p>
                                </div>
                            </div>

                            {items.map((item) => (
                                <div className="checkout-product" key={item.id}>
                                    <img
                                        src={
                                            item.imageUrl?.startsWith("http")
                                                ? item.imageUrl
                                                : `${import.meta.env.VITE_API_URL?.replace("/api/v1", "") || "http://localhost:8080"}${item.imageUrl || ""}`
                                        }
                                        alt={item.productName || "Product"}
                                        onError={(event) => {
                                            event.currentTarget.onerror = null;
                                            event.currentTarget.src = "/images/product-placeholder.png";
                                        }}
                                    />

                                    <div className="checkout-product-info">
                                        <strong>{item.productName}</strong>

                                        {item.selectedSize && (
                                            <p>Size: <strong>{item.selectedSize}</strong></p>
                                        )}

                                        <p>Quantity: {item.quantity}</p>
                                    </div>
                                    <strong>
                                        ₹{Number(item.subtotal).toFixed(2)}
                                    </strong>
                                </div>
                            ))}
                        </section>

                        {/* Coupons are unavailable while a Mix & Match bundle is active. */}
                        {!mixMatchActive && (
                            <section className="checkout-coupon-card">
                                <div className="checkout-coupon-title">
                                    <TicketPercent size={22} />
                                    <div>
                                        <h2>Offers & Coupons</h2>
                                        <p>Choose an offer and save on your order.</p>
                                    </div>
                                </div>

                                {appliedCoupon ? (
                                    <div className="checkout-applied-coupon">
                                        <div className="checkout-applied-left">
                                            <div className="checkout-applied-icon">
                                                <CheckCircle size={21} />
                                            </div>
                                            <div>
                                                <strong>
                                                    {appliedCoupon.code} applied
                                                </strong>
                                                <p>
                                                    You saved ₹{discountAmount.toFixed(2)} on this order.
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            className="checkout-remove-coupon"
                                            onClick={handleRemoveCoupon}
                                        >
                                            <X size={15} />
                                            Remove
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        {couponError && (
                                            <p className="checkout-coupon-error">
                                                {couponError}
                                            </p>
                                        )}

                                        {loadingCoupons ? (
                                            <div className="checkout-coupon-loading">
                                                <Loader2 size={17} />
                                                Loading available offers...
                                            </div>
                                        ) : coupons.length === 0 ? (
                                            <div className="checkout-coupon-empty">
                                                No coupons are currently available.
                                            </div>
                                        ) : (
                                            <div className="checkout-coupon-list">
                                                {coupons.map((coupon) => {
                                                    const code = getCouponCode(coupon);

                                                    if (!code) return null;

                                                    const isApplying =
                                                        applyingCoupon === code;

                                                    return (
                                                        <div
                                                            className="checkout-coupon-item"
                                                            key={coupon.id || code}
                                                        >
                                                            <div className="checkout-coupon-info">
                                                                <span className="checkout-coupon-code">
                                                                    <Tag
                                                                        size={12}
                                                                        style={{
                                                                            display: 'inline',
                                                                            marginRight: 5,
                                                                        }}
                                                                    />
                                                                    {code}
                                                                </span>

                                                                <p>
                                                                    {getCouponDescription(coupon)}
                                                                </p>

                                                                {Number(coupon.minimumOrderAmount) > 0 && (
                                                                    <small>
                                                                        Minimum order: ₹
                                                                        {Number(coupon.minimumOrderAmount).toFixed(2)}
                                                                    </small>
                                                                )}

                                                                {coupon.firstOrderOnly && (
                                                                    <small>
                                                                        First order offer
                                                                    </small>
                                                                )}
                                                            </div>

                                                            <button
                                                                className="checkout-apply-button"
                                                                onClick={() => handleApplyCoupon(code)}
                                                                disabled={Boolean(applyingCoupon)}
                                                            >
                                                                {isApplying
                                                                    ? 'Applying...'
                                                                    : 'Apply'}
                                                            </button>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </>
                                )}
                            </section>
                        )}
                    </div>

                    {/* Order Summary */}
                    <aside className="checkout-summary">
                        <h2>Order Summary</h2>

                        <div className="checkout-summary-row">
                            <span>Subtotal</span>
                            <strong>₹{numericSubtotal.toFixed(2)}</strong>
                        </div>

                        {numericMixMatchDiscount > 0 && (
                            <div className="checkout-summary-row checkout-discount-row">
                                <span>Mix &amp; Match Discount</span>
                                <strong>
                                    - ₹{numericMixMatchDiscount.toFixed(2)}
                                </strong>
                            </div>
                        )}

                        {appliedCoupon && !mixMatchActive && (
                            <div className="checkout-summary-row checkout-discount-row">
                                <span>Coupon Discount</span>
                                <strong>
                                    - ₹{discountAmount.toFixed(2)}
                                </strong>
                            </div>
                        )}

                        <div className="checkout-summary-row">
                            <span>Delivery Charge</span>
                            <strong>₹{deliveryCharge.toFixed(2)}</strong>
                        </div>

                        <div className="checkout-delivery-note">
                            <CheckCircle
                                size={14}
                                style={{
                                    display: 'inline',
                                    marginRight: 5,
                                    verticalAlign: 'middle',
                                }}
                            />
                            Flat ₹10 delivery charge on every order.
                        </div>

                        <div className="checkout-summary-total">
                            <span>Total Payable</span>
                            <strong>₹{totalAmount.toFixed(2)}</strong>
                        </div>

                        <button
                            className="checkout-place-order"
                            onClick={handlePlaceOrder}
                            disabled={
                                placingOrder ||
                                !items.length ||
                                !addresses.length ||
                                Boolean(applyingCoupon)
                            }
                        >
                            {placingOrder
                                ? 'Placing Order...'
                                : 'Place Order'}
                        </button>

                        <p className="checkout-secure-note">
                            Your order will be placed securely.
                        </p>
                    </aside>

                </div>
            </main>
        </div>
    );
};

export default Checkout;
