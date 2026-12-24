
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    Package,
    MapPin,
    CreditCard,
    Calendar,
    CheckCircle,
    Clock,
    XCircle,
    ShoppingBag,
    Truck,
    LoaderCircle
} from 'lucide-react';

import orderService from '../../features/orders/orderService';

function OrderDetails() {
    const { orderId } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchOrderDetails();
    }, [orderId]);

    const fetchOrderDetails = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await orderService.getOrder(orderId);
            setOrder(response);
        } catch (err) {
            console.error('Error fetching order:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load order details. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleCancelOrder = async () => {
        const confirmed = window.confirm(
            'Are you sure you want to cancel this order?'
        );

        if (!confirmed) return;

        try {
            setCancelling(true);
            setError('');
            setMessage('');

            const response = await orderService.cancelOrder(order.id);

            setOrder(response);
            setMessage('Your order has been cancelled successfully.');
        } catch (err) {
            console.error('Error cancelling order:', err);

            setError(
                err.response?.data?.message ||
                'Unable to cancel this order. Please try again.'
            );
        } finally {
            setCancelling(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return 'Not available';

        return new Date(date).toLocaleString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatPrice = (price) => {
        return `₹${Number(price || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    };

    const getStatusClass = (status) => {
        switch (status?.toUpperCase()) {
            case 'PLACED':
                return 'placed';

            case 'CONFIRMED':
                return 'confirmed';

            case 'PROCESSING':
                return 'processing';

            case 'SHIPPED':
                return 'shipped';

            case 'DELIVERED':
                return 'delivered';

            case 'CANCELLED':
                return 'cancelled';

            default:
                return 'placed';
        }
    };

    if (loading) {
        return (
            <div className="order-details-loading">
                <LoaderCircle size={35} className="loading-spinner" />
                <p>Loading order details...</p>
            </div>
        );
    }

    if (error && !order) {
        return (
            <div className="order-details-page">
                <div className="order-details-container">
                    <div className="order-error-card">
                        <XCircle size={45} />
                        <h2>Unable to load order</h2>
                        <p>{error}</p>

                        <button onClick={() => navigate('/my-orders')}>
                            Back to My Orders
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!order) return null;

    const items = order.items || [];
    const isCancelled = order.status?.toUpperCase() === 'CANCELLED';
    const canCancel = order.status?.toUpperCase() === 'PLACED';

    return (
        <div className="order-details-page">
            <div className="order-details-container">

                {/* Back Navigation */}
                <button
                    className="order-back-button"
                    onClick={() => navigate('/my-orders')}
                >
                    <ArrowLeft size={18} />
                    Back to My Orders
                </button>

                {/* Order Header */}
                <div className="order-details-header">
                    <div>
                        <span className="order-details-label">
                            ORDER DETAILS
                        </span>

                        <h1>Order #{order.orderNumber}</h1>

                        <p>
                            <Calendar size={15} />
                            Placed on {formatDate(order.createdAt)}
                        </p>
                    </div>

                    <span className={`order-status ${getStatusClass(order.status)}`}>
                        {order.status}
                    </span>
                </div>

                {/* Success / Error Messages */}
                {message && (
                    <div className="order-success-message">
                        <CheckCircle size={18} />
                        {message}
                    </div>
                )}

                {error && (
                    <div className="order-error-message">
                        <XCircle size={18} />
                        {error}
                    </div>
                )}

                {/* Cancelled Notice */}
                {isCancelled && (
                    <div className="cancelled-notice">
                        <XCircle size={22} />
                        <div>
                            <strong>This order has been cancelled.</strong>
                            <p>
                                The order is no longer being processed.
                            </p>
                        </div>
                    </div>
                )}

                <div className="order-details-grid">

                    {/* Left Column */}
                    <div className="order-details-main">

                        {/* Products */}
                        <section className="order-details-card">
                            <div className="order-card-heading">
                                <Package size={20} />
                                <h2>Ordered Items ({items.length})</h2>
                            </div>

                            {items.length === 0 ? (
                                <p className="order-empty">
                                    No items found for this order.
                                </p>
                            ) : (
                                <div className="order-products-list">
                                    {items.map((item) => (
                                        <div
                                            className="order-product-item"
                                            key={item.id}
                                        >
                                            <div className="order-product-image">
                                                {item.productImageUrl ? (
                                                    <img
                                                        src={item.productImageUrl}
                                                        alt={item.productName}
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = 'none';
                                                        }}
                                                    />
                                                ) : (
                                                    <ShoppingBag size={30} />
                                                )}
                                            </div>

                                            <div className="order-product-info">
                                                <h3>{item.productName}</h3>

                                                {item.productSku && (
                                                    <span>
                                                        SKU: {item.productSku}
                                                    </span>
                                                )}

                                                {item.selectedSize && (
                                                    <p>
                                                        Size: <strong>{item.selectedSize}</strong>
                                                    </p>
                                                )}

                                                <p>
                                                    Quantity: {item.quantity}
                                                </p>
                                            </div>

                                            <div className="order-product-price">
                                                <strong>
                                                    {formatPrice(item.lineTotal)}
                                                </strong>

                                                <span>
                                                    {formatPrice(item.unitPrice)} each
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Delivery Address */}
                        <section className="order-details-card">
                            <div className="order-card-heading">
                                <MapPin size={20} />
                                <h2>Delivery Address</h2>
                            </div>

                            <div className="order-address-content">
                                <strong>{order.deliveryName}</strong>

                                <p>{order.deliveryPhone}</p>

                                <p>{order.deliveryAddress}</p>

                                <p>
                                    {order.deliveryCity}, {order.deliveryState}
                                </p>

                                <p>PIN: {order.deliveryPincode}</p>

                                {order.deliveryAddressType && (
                                    <span className="address-type">
                                        {order.deliveryAddressType}
                                    </span>
                                )}
                            </div>
                        </section>

                        {/* Order Status */}
                        <section className="order-details-card">
                            <div className="order-card-heading">
                                <Truck size={20} />
                                <h2>Order Status</h2>
                            </div>

                            <div className="order-status-content">
                                <div className="status-icon">
                                    {isCancelled ? (
                                        <XCircle size={24} />
                                    ) : order.status === 'DELIVERED' ? (
                                        <CheckCircle size={24} />
                                    ) : (
                                        <Clock size={24} />
                                    )}
                                </div>

                                <div>
                                    <strong>{order.status}</strong>
                                    <p>
                                        {isCancelled
                                            ? 'This order was cancelled.'
                                            : order.status === 'DELIVERED'
                                                ? 'Your order has been delivered.'
                                                : 'Your order is currently at this stage.'}
                                    </p>
                                </div>
                            </div>
                        </section>

                    </div>

                    {/* Right Column */}
                    <div className="order-details-sidebar">

                        {/* Payment Details */}
                        <section className="order-details-card">
                            <div className="order-card-heading">
                                <CreditCard size={20} />
                                <h2>Payment Details</h2>
                            </div>

                            <div className="payment-detail-row">
                                <span>Payment Method</span>
                                <strong>{order.paymentMethod}</strong>
                            </div>

                            <div className="payment-detail-row">
                                <span>Payment Status</span>
                                <strong>{order.paymentStatus}</strong>
                            </div>
                        </section>

                        {/* Price Summary */}
                        <section className="order-details-card">
                            <div className="order-card-heading">
                                <ShoppingBag size={20} />
                                <h2>Price Summary</h2>
                            </div>

                            <div className="price-summary-row">
                                <span>Subtotal</span>
                                <span>{formatPrice(order.subtotal)}</span>
                            </div>

                            <div className="price-summary-row">
                                <span>Delivery Charge</span>
                                <span>
                                    {Number(order.deliveryCharge) === 0
                                        ? 'FREE'
                                        : formatPrice(order.deliveryCharge)}
                                </span>
                            </div>

                            <div className="price-summary-total">
                                <strong>Total Amount</strong>
                                <strong>{formatPrice(order.totalAmount)}</strong>
                            </div>

                            <p className="payment-note">
                                {order.paymentMethod === 'COD'
                                    ? 'Pay when your order is delivered.'
                                    : 'Payment information for this order.'}
                            </p>
                        </section>

                        {/* Order Information */}
                        <section className="order-details-card">
                            <div className="order-card-heading">
                                <Package size={20} />
                                <h2>Order Information</h2>
                            </div>

                            <div className="payment-detail-row">
                                <span>Order ID</span>
                                <strong>#{order.id}</strong>
                            </div>

                            <div className="payment-detail-row">
                                <span>Order Number</span>
                                <strong>{order.orderNumber}</strong>
                            </div>
                            <div className="payment-detail-row">
                                <span>Order Date</span>
                                <strong>
                                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                                </strong>
                            </div>
                        </section>
                        {/* Cancel Order */}
                        {canCancel && (
                            <button
                                className="cancel-order-details-button"
                                onClick={handleCancelOrder}
                                disabled={cancelling}
                            >
                                {cancelling ? (
                                    <>
                                        <LoaderCircle
                                            size={18}
                                            className="loading-spinner"
                                        />
                                        Cancelling...
                                    </>
                                ) : (
                                    <>
                                        <XCircle size={18} />
                                        Cancel Order
                                    </>
                                )}
                            </button>
                        )}
                        <button
                            className="continue-shopping-button"
                            onClick={() => navigate('/shop')}
                        >
                            Continue Shopping
                        </button>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default OrderDetails;


/* ============================
   ORDER DETAILS STYLES
============================ */

const orderDetailsStyles = `
.order-details-page {
    min-height: 100vh;
    background: #f8f9fb;
    padding: 35px 20px 60px;
    color: #222;
}

.order-details-container {
    max-width: 1150px;
    margin: 0 auto;
}

.order-back-button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border: none;
    background: transparent;
    color: #555;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    margin-bottom: 25px;
}

.order-back-button:hover {
    color: #e87524;
}

.order-details-header {
    background: #fff;
    padding: 28px;
    border-radius: 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
    margin-bottom: 24px;
    border: 1px solid #eee;
}

.order-details-label {
    color: #e87524;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 1.5px;
}

.order-details-header h1 {
    font-size: 25px;
    margin: 9px 0;
    word-break: break-word;
}

.order-details-header p {
    color: #777;
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 13px;
    margin: 0;
}

.order-status {
    padding: 9px 16px;
    border-radius: 30px;
    font-size: 12px;
    font-weight: 700;
    white-space: nowrap;
}

.order-status.placed,
.order-status.confirmed {
    background: #fff2df;
    color: #bd7416;
}

.order-status.processing {
    background: #e8f1ff;
    color: #2865b5;
}

.order-status.shipped {
    background: #f0eaff;
    color: #7650b5;
}

.order-status.delivered {
    background: #e6f7ed;
    color: #21834b;
}

.order-status.cancelled {
    background: #ffe8e8;
    color: #c62828;
}

.order-details-grid {
    display: grid;
    grid-template-columns: 1fr 340px;
    gap: 24px;
    align-items: start;
}

.order-details-main,
.order-details-sidebar {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.order-details-card {
    background: #fff;
    border: 1px solid #eee;
    border-radius: 14px;
    padding: 23px;
}

.order-card-heading {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-bottom: 17px;
    border-bottom: 1px solid #eee;
    margin-bottom: 18px;
    color: #e87524;
}

.order-card-heading h2 {
    color: #222;
    font-size: 16px;
    margin: 0;
}

.order-products-list {
    display: flex;
    flex-direction: column;
}

.order-product-item {
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 15px 0;
    border-bottom: 1px solid #f0f0f0;
}

.order-product-item:last-child {
    border-bottom: none;
}

.order-product-image {
    width: 75px;
    height: 75px;
    flex-shrink: 0;
    border-radius: 10px;
    background: #f7f7f7;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    color: #aaa;
}

.order-product-image img {
    width: 100%;
    height: 100%;
    object-fit: contain;
}

.order-product-info {
    flex: 1;
    min-width: 0;
}

.order-product-info h3 {
    font-size: 14px;
    margin: 0 0 7px;
    color: #222;
}

.order-product-info span,
.order-product-info p {
    font-size: 12px;
    color: #888;
    margin: 4px 0;
}

.order-product-price {
    text-align: right;
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.order-product-price strong {
    font-size: 14px;
    color: #222;
}

.order-product-price span {
    font-size: 11px;
    color: #888;
}

.order-address-content {
    line-height: 1.8;
}

.order-address-content strong {
    font-size: 15px;
}

.order-address-content p {
    font-size: 13px;
    color: #666;
    margin: 3px 0;
}

.address-type {
    display: inline-block;
    margin-top: 10px;
    padding: 5px 12px;
    background: #fff2e8;
    color: #d86c1d;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 700;
}

.order-status-content {
    display: flex;
    align-items: center;
    gap: 14px;
}

.status-icon {
    width: 48px;
    height: 48px;
    background: #fff2e8;
    color: #e87524;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.order-status-content strong {
    font-size: 14px;
}

.order-status-content p {
    color: #777;
    font-size: 12px;
    margin: 5px 0 0;
}

.payment-detail-row,
.price-summary-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin: 13px 0;
    font-size: 13px;
}

.payment-detail-row span,
.price-summary-row span {
    color: #777;
}

.payment-detail-row strong {
    font-size: 12px;
    text-align: right;
    overflow-wrap: anywhere;
}

.price-summary-total {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    padding-top: 16px;
    margin-top: 16px;
    border-top: 1px solid #eee;
    font-size: 15px;
}

.price-summary-total strong:last-child {
    color: #e87524;
}

.payment-note {
    background: #f8f9fb;
    padding: 12px;
    border-radius: 8px;
    color: #777;
    font-size: 11px;
    line-height: 1.5;
    margin: 17px 0 0;
}

.cancel-order-details-button,
.continue-shopping-button {
    width: 100%;
    padding: 14px;
    border-radius: 9px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
}

.cancel-order-details-button {
    background: #fff;
    color: #d32f2f;
    border: 1px solid #d32f2f;
}

.cancel-order-details-button:hover:not(:disabled) {
    background: #fff0f0;
}

.cancel-order-details-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.continue-shopping-button {
    background: #e87524;
    color: #fff;
    border: none;
}

.continue-shopping-button:hover {
    background: #d76719;
}

.order-success-message,
.order-error-message {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 17px;
    border-radius: 9px;
    margin-bottom: 20px;
    font-size: 13px;
}

.order-success-message {
    background: #e9f8ef;
    color: #21834b;
}

.order-error-message {
    background: #fff0f0;
    color: #c62828;
}

.cancelled-notice {
    display: flex;
    align-items: center;
    gap: 13px;
    background: #fff0f0;
    color: #c62828;
    padding: 17px;
    border-radius: 10px;
    margin-bottom: 20px;
}

.cancelled-notice p {
    font-size: 12px;
    margin: 5px 0 0;
}

.order-details-loading {
    min-height: 70vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 12px;
    color: #777;
}

.loading-spinner {
    animation: orderSpin 1s linear infinite;
}

@keyframes orderSpin {
    to {
        transform: rotate(360deg);
    }
}

.order-error-card {
    background: #fff;
    padding: 45px 20px;
    border-radius: 14px;
    text-align: center;
    color: #c62828;
}

.order-error-card h2 {
    color: #222;
}

.order-error-card p {
    color: #777;
}

.order-error-card button {
    margin-top: 15px;
    background: #e87524;
    color: #fff;
    border: none;
    padding: 12px 20px;
    border-radius: 8px;
    cursor: pointer;
}

.order-empty {
    color: #888;
    font-size: 13px;
}

@media (max-width: 850px) {
    .order-details-grid {
        grid-template-columns: 1fr;
    }

    .order-details-sidebar {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .cancel-order-details-button,
    .continue-shopping-button {
        grid-column: 1 / -1;
    }
}

@media (max-width: 550px) {
    .order-details-page {
        padding: 20px 12px 40px;
    }

    .order-details-header {
        padding: 20px;
        align-items: flex-start;
        flex-direction: column;
    }

    .order-details-header h1 {
        font-size: 19px;
    }

    .order-details-card {
        padding: 17px;
    }

    .order-product-item {
        gap: 10px;
    }

    .order-product-image {
        width: 58px;
        height: 58px;
    }

    .order-product-info h3 {
        font-size: 12px;
    }

    .order-product-price strong {
        font-size: 12px;
    }

    .order-details-sidebar {
        display: flex;
    }
}
`;

// Inject styles for this page
if (typeof document !== 'undefined' && !document.getElementById('order-details-styles')) {
    const style = document.createElement('style');
    style.id = 'order-details-styles';
    style.textContent = orderDetailsStyles;
    document.head.appendChild(style);
}
