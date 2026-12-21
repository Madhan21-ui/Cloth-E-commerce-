
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    CheckCircle,
    Package,
    MapPin,
    ShoppingBag,
    ArrowRight
} from 'lucide-react';

const successStyles = `
.order-success-page {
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

    min-height: 100vh;
    background: var(--dn-bg);
    padding: 36px 18px 70px;
    color: var(--dn-ink);
}
.order-success-page *,
.order-success-page *::before,
.order-success-page *::after {
    box-sizing: border-box;
}
.order-success-container {
    max-width: 850px;
    margin: 0 auto;
}
.order-success-header {
    position: relative;
    overflow: hidden;
    text-align: center;
    color: #fff;
    background: linear-gradient(135deg, #12294a 0%, #1e4170 55%, #2f5d8f 100%);
    padding: 42px 24px;
    border-radius: 26px;
    box-shadow: 0 20px 44px -30px rgba(15, 34, 64, .55);
}
.order-success-header::after {
    content: "";
    position: absolute;
    inset: 10px;
    border: 2px dashed rgba(255,255,255,.28);
    border-radius: 19px;
    pointer-events: none;
}
.order-success-header > * {
    position: relative;
    z-index: 1;
}
.order-success-icon {
    color: #a9c9eb;
    margin-bottom: 15px;
}
.order-success-header h1 {
    font-size: clamp(25px, 4vw, 34px);
    line-height: 1.15;
    margin: 0 0 10px;
    color: #fff;
    letter-spacing: -.03em;
}
.order-success-header p {
    color: rgba(255,255,255,.82);
    margin: 0;
    font-size: 14px;
    line-height: 1.6;
}
.order-success-number {
    display: inline-block;
    margin-top: 20px;
    padding: 12px 20px;
    background: rgba(255,255,255,.13);
    border: 1px solid rgba(255,255,255,.3);
    border-radius: 12px;
    color: #fff;
    font-weight: 800;
    font-size: 15px;
}
.order-success-status {
    display: inline-block;
    background: #e6f4ec;
    color: #1f7a4d;
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 800;
}
.order-success-card {
    background: var(--dn-surface);
    border: 1px solid var(--dn-line);
    border-radius: 22px;
    padding: 24px;
    margin-top: 20px;
    box-shadow: 0 20px 44px -34px rgba(15,34,64,.45);
}
.order-success-card h2 {
    font-size: 18px;
    margin: 0 0 20px;
    color: var(--dn-ink);
    letter-spacing: -.02em;
}
.order-success-info {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px;
}
.order-success-info p {
    color: var(--dn-muted);
    font-size: 12px;
    margin: 0 0 6px;
}
.order-success-info strong {
    font-size: 14px;
    color: var(--dn-ink);
    overflow-wrap: anywhere;
}
.order-success-product {
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 15px 0;
    border-top: 1px dashed var(--dn-line);
}
.order-success-product img {
    width: 70px;
    height: 70px;
    object-fit: cover;
    border: 1px solid var(--dn-line);
    border-radius: 13px;
    background: var(--dn-accent-soft);
}
.order-success-product-info {
    flex: 1;
    min-width: 0;
}
.order-success-product-info strong {
    font-size: 14px;
    color: var(--dn-ink);
}
.order-success-product-info p {
    color: var(--dn-muted);
    font-size: 12px;
    margin: 6px 0 0;
}
.order-success-product-price {
    font-weight: 800;
    font-size: 14px;
    color: var(--dn-accent-dark);
    white-space: nowrap;
}
.order-success-total {
    border-top: 1px dashed var(--dn-line);
    padding-top: 12px;
    margin-top: 12px;
}
.order-success-total-row {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin: 12px 0;
    font-size: 14px;
    color: var(--dn-muted);
}
.order-success-total-row strong {
    color: var(--dn-ink);
}
.order-success-total-row.grand {
    font-size: 19px;
    font-weight: 800;
    padding-top: 15px;
    border-top: 2px dashed var(--dn-line);
    color: var(--dn-ink);
}
.order-success-total-row.grand strong {
    color: var(--dn-accent-dark);
}
.order-success-address {
    display: flex;
    gap: 12px;
    color: var(--dn-accent);
}
.order-success-address-content {
    color: var(--dn-ink);
}
.order-success-address-content p {
    color: var(--dn-muted);
    font-size: 13px;
    line-height: 1.7;
    margin: 7px 0 0;
}
.order-success-actions {
    display: flex;
    justify-content: center;
    gap: 12px;
    margin-top: 25px;
    flex-wrap: wrap;
}
.order-success-actions button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    min-height: 50px;
    padding: 13px 22px;
    border-radius: 13px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 700;
    transition: background .2s, transform .15s;
}
.order-success-actions button:active {
    transform: translateY(1px);
}
.order-success-orders {
    background: var(--dn-accent);
    color: #fff;
    border: 1px solid var(--dn-accent);
    box-shadow: 0 10px 24px -12px var(--dn-accent);
}
.order-success-orders:hover {
    background: var(--dn-accent-dark);
}
.order-success-shopping {
    background: #fff;
    color: var(--dn-accent-dark);
    border: 1px solid #b7c9de;
}
.order-success-shopping:hover {
    background: var(--dn-accent-soft);
}
.order-success-empty {
    text-align: center;
    padding: 80px 20px;
    color: var(--dn-ink);
    background: #fff;
    border: 1px solid var(--dn-line);
    border-radius: 24px;
}
.order-success-empty p {
    color: var(--dn-muted);
}
@media(max-width: 550px) {
    .order-success-page {
        padding: 22px 12px 45px;
    }
    .order-success-header {
        padding: 32px 16px;
        border-radius: 22px;
    }
    .order-success-header::after {
        inset: 8px;
        border-radius: 16px;
    }
    .order-success-card {
        padding: 18px;
        border-radius: 18px;
    }
    .order-success-info {
        grid-template-columns: 1fr;
        gap: 14px;
    }
    .order-success-product img {
        width: 56px;
        height: 56px;
    }
    .order-success-product {
        gap: 10px;
    }
    .order-success-product-price {
        font-size: 13px;
    }
    .order-success-actions {
        flex-direction: column;
    }
    .order-success-actions button {
        width: 100%;
    }
}
@media (prefers-reduced-motion: reduce) {
    .order-success-page * {
        transition: none !important;
    }
}
`;

const OrderSuccess = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const order = location.state?.order;

    useEffect(() => {
        const style = document.createElement('style');
        style.id = 'mady-order-success-styles';
        style.textContent = successStyles;
        document.head.appendChild(style);

        return () => style.remove();
    }, []);

    if (!order) {
        return (
            <div className="order-success-page">
                <div className="order-success-container order-success-empty">
                    <h2>Order details unavailable</h2>
                    <p>Please check your order history.</p>
                    <button
                        className="order-success-orders"
                        onClick={() => navigate('/my-orders')}
                    >
                        View My Orders
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="order-success-page">
            <div className="order-success-container">

                <div className="order-success-header">
                    <CheckCircle
                        className="order-success-icon"
                        size={65}
                    />
                    <h1>Order Placed Successfully!</h1>
                    <p>
                        Thank you for shopping with MADY Basket.
                        Your order has been received.
                    </p>

                    <div className="order-success-number">
                        Order #{order.orderNumber}
                    </div>

                    <p style={{ marginTop: 15 }}>
                        <span className="order-success-status">
                            {order.status}
                        </span>
                    </p>
                </div>

                <section className="order-success-card">
                    <h2>Order Information</h2>

                    <div className="order-success-info">
                        <div>
                            <p>Order Number</p>
                            <strong>{order.orderNumber}</strong>
                        </div>

                        <div>
                            <p>Payment Method</p>
                            <strong>{order.paymentMethod}</strong>
                        </div>

                        <div>
                            <p>Payment Status</p>
                            <strong>{order.paymentStatus}</strong>
                        </div>

                        <div>
                            <p>Order Date</p>
                            <strong>
                                {order.createdAt
                                    ? new Date(order.createdAt).toLocaleString('en-IN')
                                    : 'Just now'}
                            </strong>
                        </div>
                    </div>
                </section>

                <section className="order-success-card">
                    <h2>
                        <Package
                            size={19}
                            style={{ verticalAlign: 'middle', marginRight: 8 }}
                        />
                        Ordered Products
                    </h2>

                    {order.items?.map((item) => (
                        <div
                            className="order-success-product"
                            key={item.id}
                        >
                            <img
                                src={item.productImageUrl}
                                alt={item.productName}
                                onError={(event) => {
                                    event.currentTarget.style.display = 'none';
                                }}
                            />

                            <div className="order-success-product-info">
                                <strong>{item.productName}</strong>
                                <p>
                                    Quantity: {item.quantity} × ₹
                                    {Number(item.unitPrice).toFixed(2)}
                                </p>
                            </div>

                            <div className="order-success-product-price">
                                ₹{Number(item.lineTotal).toFixed(2)}
                            </div>
                        </div>
                    ))}
                </section>

                <section className="order-success-card">
                    <h2>Delivery Address</h2>

                    <div className="order-success-address">
                        <MapPin size={22} />

                        <div className="order-success-address-content">
                            <strong>{order.deliveryName}</strong>
                            <p>
                                {order.deliveryPhone}<br />
                                {order.deliveryAddress}<br />
                                {order.deliveryCity}, {order.deliveryState}
                                {' - '}{order.deliveryPincode}<br />
                                {order.deliveryAddressType}
                            </p>
                        </div>
                    </div>
                </section>

                <section className="order-success-card">
                    <h2>Payment Summary</h2>

                    <div className="order-success-total">
                        <div className="order-success-total-row">
                            <span>Subtotal</span>
                            <strong>
                                ₹{Number(order.subtotal).toFixed(2)}
                            </strong>
                        </div>

                        <div className="order-success-total-row">
                            <span>Delivery Charge</span>
                            <strong>
                                {Number(order.deliveryCharge) === 0
                                    ? 'FREE'
                                    : `₹${Number(order.deliveryCharge).toFixed(2)}`}
                            </strong>
                        </div>

                        <div className="order-success-total-row grand">
                            <span>Total Amount</span>
                            <strong>
                                ₹{Number(order.totalAmount).toFixed(2)}
                            </strong>
                        </div>
                    </div>
                </section>

                <div className="order-success-actions">
                    <button
                        className="order-success-orders"
                        onClick={() => navigate('/my-orders')}
                    >
                        <Package size={18} />
                        View My Orders
                        <ArrowRight size={17} />
                    </button>

                    <button
                        className="order-success-shopping"
                        onClick={() => navigate('/shop')}
                    >
                        <ShoppingBag size={18} />
                        Continue Shopping
                    </button>
                </div>

            </div>
        </div>
    );
};

export default OrderSuccess;
