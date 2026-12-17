
import { useEffect, useMemo, useState } from 'react';
import {
    ShoppingBag,
    Search,
    RefreshCw,
    Eye,
    X,
    CheckCircle,
    Clock,
    Package,
    Truck,
    MapPin,
    Phone,
    CreditCard,
    CalendarDays,
    AlertCircle,
    XCircle,
    ChevronRight,
    Filter,
    User,
} from 'lucide-react';

import api from '../../services/api';

const ORDER_STATUSES = [
    'PLACED',
    'CONFIRMED',
    'PACKED',
    'SHIPPED',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
];

const STATUS_FLOW = [
    'PLACED',
    'CONFIRMED',
    'PACKED',
    'SHIPPED',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
];

const NEXT_STATUS = {
    PLACED: 'CONFIRMED',
    CONFIRMED: 'PACKED',
    PACKED: 'SHIPPED',
    SHIPPED: 'OUT_FOR_DELIVERY',
    OUT_FOR_DELIVERY: 'DELIVERED',
};

const STATUS_LABELS = {
    PLACED: 'New Order',
    CONFIRMED: 'Confirmed',
    PACKED: 'Packed',
    SHIPPED: 'Shipped',
    OUT_FOR_DELIVERY: 'Out for Delivery',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
};
const API_BASE_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1"
).replace(/\/api\/v1\/?$/, "");

const getImageUrl = (image) => {
    if (!image) return "";

    if (/^https?:\/\//i.test(image)) {
        return image;
    }

    return `${API_BASE_URL}/${image.replace(/^\/+/, "")}`;
};
function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [selectedOrder, setSelectedOrder] = useState(null);

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const [cancelOrder, setCancelOrder] = useState(null);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/admin/orders');

            setOrders(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            console.error('Orders loading error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load orders. Please check your admin login.'
            );
        } finally {
            setLoading(false);
        }
    };

    const notifySuccess = (text) => {
        setMessage(text);
        setError('');

        window.setTimeout(() => setMessage(''), 3500);
    };

    const notifyError = (text) => {
        setError(text);
        setMessage('');
    };

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const query = search.toLowerCase().trim();

            const matchesSearch =
                !query ||
                order.orderNumber?.toLowerCase().includes(query) ||
                order.deliveryName?.toLowerCase().includes(query) ||
                order.deliveryPhone?.toLowerCase().includes(query);

            const matchesStatus =
                statusFilter === 'ALL' ||
                order.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [orders, search, statusFilter]);

    const countStatus = (status) =>
        orders.filter((order) => order.status === status).length;

    const formatPrice = (amount) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2,
        }).format(Number(amount || 0));

    const formatDate = (date) => {
        if (!date) return 'N/A';

        return new Date(date).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'PLACED':
                return 'placed';
            case 'CONFIRMED':
                return 'confirmed';
            case 'PACKED':
                return 'packed';
            case 'SHIPPED':
                return 'shipped';
            case 'OUT_FOR_DELIVERY':
                return 'out-delivery';
            case 'DELIVERED':
                return 'delivered';
            case 'CANCELLED':
                return 'cancelled';
            default:
                return 'placed';
        }
    };

    const updateOrderStatus = async (order, newStatus) => {
        const label = STATUS_LABELS[newStatus] || newStatus;

        try {
            setUpdatingId(order.id);
            setError('');

            const response = await api.patch(
                `/admin/orders/${order.id}/status`,
                { status: newStatus }
            );

            const updatedOrder = response.data;

            setOrders((previous) =>
                previous.map((item) =>
                    item.id === order.id ? updatedOrder : item
                )
            );

            if (selectedOrder?.id === order.id) {
                setSelectedOrder(updatedOrder);
            }

            setCancelOrder(null);

            notifySuccess(
                `Order ${order.orderNumber} updated to ${label}.`
            );
        } catch (err) {
            console.error('Order status update error:', err);

            notifyError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                'Unable to update order status.'
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const handleCancel = async () => {
        if (!cancelOrder) return;

        await updateOrderStatus(cancelOrder, 'CANCELLED');
    };

    const getNextAction = (status) => {
        const next = NEXT_STATUS[status];

        if (!next) return null;

        return {
            status: next,
            label: {
                CONFIRMED: 'Confirm Order',
                PACKED: 'Mark as Packed',
                SHIPPED: 'Mark as Shipped',
                OUT_FOR_DELIVERY: 'Out for Delivery',
                DELIVERED: 'Mark as Delivered',
            }[next],
        };
    };

    const canCancel = (status) =>
        ['PLACED', 'CONFIRMED', 'PACKED'].includes(status);

    const openOrderDetails = (order) => {
        setSelectedOrder(order);
        setError('');
    };
    const markPaymentAsPaid = async (order) => {
        if (String(order.paymentMethod || '').toUpperCase() !== 'COD') {
            notifyError('This action is only available for COD orders.');
            return;
        }

        if (String(order.status || '').toUpperCase() !== 'DELIVERED') {
            notifyError('Payment can only be confirmed after delivery.');
            return;
        }

        if (String(order.paymentStatus || '').toUpperCase() === 'PAID') {
            notifyError('This order is already paid.');
            return;
        }

        const confirmed = window.confirm(
            `Confirm that ₹${order.totalAmount} has been collected for order ${order.orderNumber}?`
        );

        if (!confirmed) return;

        try {
            setUpdatingId(order.id);
            setError('');

            const response = await api.patch(
                `/admin/orders/${order.id}/payment`,
                { paymentStatus: 'PAID' }
            );

            const updatedOrder = response.data;

            setOrders((previous) =>
                previous.map((item) =>
                    item.id === order.id ? updatedOrder : item
                )
            );

            if (selectedOrder?.id === order.id) {
                setSelectedOrder(updatedOrder);
            }

            notifySuccess(
                `Payment for ${order.orderNumber} marked as PAID.`
            );
        } catch (err) {
            console.error('Payment update error:', err);

            notifyError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                'Unable to update payment status.'
            );
        } finally {
            setUpdatingId(null);
        }
    };
    const stats = [
        {
            label: 'Total Orders',
            value: orders.length,
            icon: ShoppingBag,
            color: 'purple',
        },
        {
            label: 'New Orders',
            value: countStatus('PLACED'),
            icon: Clock,
            color: 'orange',
        },
        {
            label: 'Processing',
            value: countStatus('CONFIRMED') + countStatus('PACKED'),
            icon: Package,
            color: 'blue',
        },
        {
            label: 'Delivered',
            value: countStatus('DELIVERED'),
            icon: CheckCircle,
            color: 'green',
        },
        {
            label: 'Cancelled',
            value: countStatus('CANCELLED'),
            icon: XCircle,
            color: 'red',
        },
    ];

    const renderStatus = (status) => (
        <span className={`ao-status ${getStatusClass(status)}`}>
            <span className="ao-status-dot" />
            {STATUS_LABELS[status] || status}
        </span>
    );

    const renderProgress = (status) => {
        const currentIndex = STATUS_FLOW.indexOf(status);

        return (
            <div className="ao-progress">
                {STATUS_FLOW.map((step, index) => {
                    const completed =
                        currentIndex >= 0 && index <= currentIndex;

                    const current = index === currentIndex;

                    return (
                        <div className="ao-progress-step" key={step}>
                            <div
                                className={`ao-progress-icon ${completed ? 'completed' : ''
                                    } ${current ? 'current' : ''}`}
                            >
                                {completed ? (
                                    <CheckCircle size={16} />
                                ) : (
                                    <span>{index + 1}</span>
                                )}
                            </div>

                            <span className={completed ? 'done-label' : ''}>
                                {STATUS_LABELS[step]}
                            </span>

                            {index !== STATUS_FLOW.length - 1 && (
                                <div
                                    className={`ao-progress-line ${completed && index < currentIndex
                                        ? 'completed'
                                        : ''
                                        }`}
                                />
                            )}
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="ao-page">
            <style>{adminOrdersStyles}</style>

            {/* Page header */}
            <div className="ao-header">
                <div>
                    <div className="ao-breadcrumb">
                        Admin <span>/</span> Orders
                    </div>

                    <h1>Orders Management</h1>

                    <p>
                        Manage customer orders and track the delivery process.
                    </p>
                </div>

                <button
                    className="ao-refresh-btn"
                    type="button"
                    onClick={fetchOrders}
                    disabled={loading}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? 'ao-spin' : ''}
                    />
                    Refresh Orders
                </button>
            </div>

            {/* Notifications */}
            {message && (
                <div className="ao-alert success">
                    <CheckCircle size={18} />
                    {message}
                    <button
                        type="button"
                        onClick={() => setMessage('')}
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {error && (
                <div className="ao-alert error">
                    <AlertCircle size={18} />
                    {error}
                    <button
                        type="button"
                        onClick={() => setError('')}
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* Statistics */}
            <div className="ao-stats-grid">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div className="ao-stat-card" key={stat.label}>
                            <div className={`ao-stat-icon ${stat.color}`}>
                                <Icon size={21} />
                            </div>

                            <div>
                                <span>{stat.label}</span>
                                <h2>{stat.value}</h2>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Order list */}
            <div className="ao-content-card">
                <div className="ao-content-header">
                    <div>
                        <h2>All Customer Orders</h2>
                        <p>
                            {filteredOrders.length} orders found
                        </p>
                    </div>
                </div>

                <div className="ao-toolbar">
                    <div className="ao-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search order number, customer or phone..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <div className="ao-filter">
                        <Filter size={16} />

                        <select
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(event.target.value)
                            }
                        >
                            <option value="ALL">All Statuses</option>

                            {ORDER_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                    {STATUS_LABELS[status]}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="ao-loading">
                        <RefreshCw size={30} className="ao-spin" />
                        <p>Loading customer orders...</p>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="ao-empty">
                        <ShoppingBag size={38} />
                        <h3>No orders found</h3>
                        <p>Try changing your search or status filter.</p>
                    </div>
                ) : (
                    <div className="ao-table-wrapper">
                        <table className="ao-table">
                            <thead>
                                <tr>
                                    <th>Order</th>
                                    <th>Customer</th>
                                    <th>Date</th>
                                    <th>Items</th>
                                    <th>Total</th>
                                    <th>Payment</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOrders.map((order) => {
                                    const nextAction = getNextAction(order.status);

                                    return (
                                        <tr key={order.id}>
                                            <td>
                                                <strong className="ao-order-number">
                                                    {order.orderNumber}
                                                </strong>
                                                <small>#{order.id}</small>
                                            </td>

                                            <td>
                                                <div className="ao-customer">
                                                    <div className="ao-avatar">
                                                        <User size={17} />
                                                    </div>
                                                    <div>
                                                        <strong>
                                                            {order.deliveryName}
                                                        </strong>
                                                        <small>
                                                            {order.deliveryPhone}
                                                        </small>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="ao-date">
                                                    {formatDate(order.createdAt)}
                                                </span>
                                            </td>

                                            <td>
                                                {order.items?.length || 0} items
                                            </td>

                                            <td>
                                                <strong className="ao-total">
                                                    {formatPrice(order.totalAmount)}
                                                </strong>
                                            </td>

                                            <td>
                                                <span className="ao-payment">
                                                    {order.paymentMethod}
                                                </span>
                                                <small className="ao-payment-status">
                                                    {order.paymentStatus}
                                                </small>
                                            </td>

                                            <td>
                                                {renderStatus(order.status)}
                                            </td>

                                            <td>
                                                <div className="ao-row-actions">
                                                    <button
                                                        className="ao-view-btn"
                                                        title="View order"
                                                        type="button"
                                                        onClick={() => openOrderDetails(order)}
                                                    >
                                                        <Eye size={16} />
                                                    </button>

                                                    {nextAction && (
                                                        <button
                                                            className="ao-next-btn"
                                                            type="button"
                                                            disabled={updatingId === order.id}
                                                            onClick={() =>
                                                                updateOrderStatus(
                                                                    order,
                                                                    nextAction.status
                                                                )
                                                            }
                                                        >
                                                            {updatingId === order.id ? (
                                                                <RefreshCw size={14} className="ao-spin" />
                                                            ) : (
                                                                <ChevronRight size={15} />
                                                            )}
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Order details modal */}
            {selectedOrder && (
                <div
                    className="ao-overlay"
                    onMouseDown={() => setSelectedOrder(null)}
                >
                    <div
                        className="ao-details-modal"
                        onMouseDown={(event) => event.stopPropagation()}
                    >
                        <div className="ao-modal-header">
                            <div>
                                <span>ORDER DETAILS</span>
                                <h2>{selectedOrder.orderNumber}</h2>
                                <p>
                                    Placed on {formatDate(selectedOrder.createdAt)}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="ao-close-btn"
                                onClick={() => setSelectedOrder(null)}
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <div className="ao-modal-body">
                            <div className="ao-detail-status">
                                <div>
                                    <span>Payment Method</span>
                                    <strong>{selectedOrder.paymentMethod || 'N/A'}</strong>
                                </div>

                                <div>
                                    <span>Payment Status</span>
                                    <span
                                        className={`ao-payment-badge ${String(selectedOrder.paymentStatus || '').toUpperCase() === 'PAID'
                                            ? 'paid'
                                            : 'pending'
                                            }`}
                                    >
                                        {selectedOrder.paymentStatus || 'PENDING'}
                                    </span>
                                </div>
                            </div>

                            {selectedOrder.status === 'CANCELLED' ? (
                                <div className="ao-cancelled-note">
                                    <XCircle size={19} />
                                    This order has been cancelled.
                                </div>
                            ) : (
                                <div className="ao-section">
                                    <h3>Order Tracking</h3>
                                    {renderProgress(selectedOrder.status)}
                                </div>
                            )}

                            <div className="ao-section">
                                <h3>Customer & Delivery Details</h3>

                                <div className="ao-info-grid">
                                    <div className="ao-info-item">
                                        <User size={17} />
                                        <div>
                                            <small>Customer</small>
                                            <strong>{selectedOrder.deliveryName}</strong>
                                        </div>
                                    </div>

                                    <div className="ao-info-item">
                                        <Phone size={17} />
                                        <div>
                                            <small>Phone Number</small>
                                            <strong>{selectedOrder.deliveryPhone}</strong>
                                        </div>
                                    </div>

                                    <div className="ao-info-item ao-address-item">
                                        <MapPin size={17} />
                                        <div>
                                            <small>Delivery Address</small>
                                            <strong>
                                                {selectedOrder.deliveryAddress},
                                                {' '}{selectedOrder.deliveryCity},
                                                {' '}{selectedOrder.deliveryState}
                                                {' '}- {selectedOrder.deliveryPincode}
                                            </strong>
                                            <small>
                                                {selectedOrder.deliveryAddressType}
                                            </small>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="ao-section">
                                <h3>Ordered Products</h3>

                                <div className="ao-items-list">
                                    {selectedOrder.items?.map((item) => (
                                        <div
                                            className="ao-item"
                                            key={item.id}
                                        >
                                            <div className="ao-item-image">
                                                {item.productImageUrl ? (
                                                    <img
                                                        src={getImageUrl(item.productImageUrl)}
                                                        alt={item.productName || "Product"}
                                                        onError={(e) => {
                                                            e.currentTarget.onerror = null;
                                                            e.currentTarget.style.display = "none";
                                                        }}
                                                    />
                                                ) : (
                                                    <Package size={23} />
                                                )}
                                            </div>

                                            <div className="ao-item-info">
                                                <strong>{item.productName}</strong>
                                                <small>SKU: {item.productSku}</small>
                                                <small>
                                                    {formatPrice(item.unitPrice)} × {item.quantity}
                                                </small>
                                            </div>

                                            <strong className="ao-item-total">
                                                {formatPrice(item.lineTotal)}
                                            </strong>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="ao-section">
                                <h3>Payment & Order Summary</h3>

                                <div className="ao-payment-box">
                                    <div>
                                        <CreditCard size={17} />
                                        <span>Payment Method</span>
                                        <strong>{selectedOrder.paymentMethod}</strong>
                                    </div>

                                    <div>
                                        <CalendarDays size={17} />
                                        <span>Order Date</span>
                                        <strong>{formatDate(selectedOrder.createdAt)}</strong>
                                    </div>
                                </div>

                                <div className="ao-price-summary">
                                    <div>
                                        <span>Subtotal</span>
                                        <strong>{formatPrice(selectedOrder.subtotal)}</strong>
                                    </div>

                                    <div>
                                        <span>Delivery Charge</span>
                                        <strong>{formatPrice(selectedOrder.deliveryCharge)}</strong>
                                    </div>

                                    <div className="ao-grand-total">
                                        <span>Total Amount</span>
                                        <strong>{formatPrice(selectedOrder.totalAmount)}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="ao-modal-footer">
                            {String(selectedOrder.paymentMethod || '').toUpperCase() === 'COD' &&
                                String(selectedOrder.status || '').toUpperCase() === 'DELIVERED' &&
                                String(selectedOrder.paymentStatus || '').toUpperCase() === 'PENDING' && (
                                    <button
                                        type="button"
                                        className="ao-mark-paid-btn"
                                        disabled={updatingId === selectedOrder.id}
                                        onClick={() => markPaymentAsPaid(selectedOrder)}
                                    >
                                        {updatingId === selectedOrder.id ? (
                                            <RefreshCw size={17} className="ao-spin" />
                                        ) : (
                                            <CheckCircle size={17} />
                                        )}
                                        Mark as Paid
                                    </button>
                                )}

                            {getNextAction(selectedOrder.status) && (
                                <button
                                    type="button"
                                    className="ao-modal-primary"
                                    disabled={updatingId === selectedOrder.id}
                                    onClick={() =>
                                        updateOrderStatus(
                                            selectedOrder,
                                            getNextAction(selectedOrder.status).status
                                        )
                                    }
                                >
                                    {updatingId === selectedOrder.id ? (
                                        <RefreshCw size={17} className="ao-spin" />
                                    ) : (
                                        <CheckCircle size={17} />
                                    )}

                                    {getNextAction(selectedOrder.status).label}
                                </button>
                            )}

                            {canCancel(selectedOrder.status) && (
                                <button
                                    type="button"
                                    className="ao-modal-cancel"
                                    disabled={updatingId === selectedOrder.id}
                                    onClick={() => setCancelOrder(selectedOrder)}
                                >
                                    <XCircle size={17} />
                                    Cancel Order
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Cancellation confirmation */}
            {cancelOrder && (
                <div
                    className="ao-overlay ao-confirm-overlay"
                    onMouseDown={() => setCancelOrder(null)}
                >
                    <div
                        className="ao-confirm-modal"
                        onMouseDown={(event) => event.stopPropagation()}
                    >
                        <div className="ao-confirm-icon">
                            <AlertCircle size={28} />
                        </div>

                        <h2>Cancel this order?</h2>

                        <p>
                            Are you sure you want to cancel order{' '}
                            <strong>{cancelOrder.orderNumber}</strong>?
                            The product stock will be restored.
                        </p>

                        <div className="ao-confirm-actions">
                            <button
                                type="button"
                                className="ao-confirm-back"
                                onClick={() => setCancelOrder(null)}
                            >
                                Go Back
                            </button>

                            <button
                                type="button"
                                className="ao-confirm-delete"
                                disabled={updatingId === cancelOrder.id}
                                onClick={handleCancel}
                            >
                                {updatingId === cancelOrder.id
                                    ? 'Cancelling...'
                                    : 'Confirm Cancellation'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const adminOrdersStyles = `
.ao-page {
    width: 100%;
    min-width: 0;
    padding-bottom: 30px;
    color: #202b3e;
    font-family: inherit;
}

.ao-page * {
    box-sizing: border-box;
}

.ao-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 25px;
}

.ao-breadcrumb {
    color: #929bad;
    font-size: 12px;
    margin-bottom: 8px;
}

.ao-breadcrumb span {
    margin: 0 7px;
}

.ao-header h1 {
    font-size: 27px;
    font-weight: 750;
    letter-spacing: -0.7px;
    margin: 0;
}

.ao-header p {
    margin: 7px 0 0;
    color: #929bad;
    font-size: 13px;
}

.ao-refresh-btn {
    height: 42px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 0 15px;
    border: 1px solid #e5e8ef;
    border-radius: 8px;
    color: #596477;
    background: #fff;
    font-size: 12px;
    font-weight: 650;
    cursor: pointer;
}

.ao-refresh-btn:hover {
    background: #f7f8fc;
}

.ao-refresh-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.ao-spin {
    animation: ao-spin 1s linear infinite;
}

@keyframes ao-spin {
    to { transform: rotate(360deg); }
}

.ao-alert {
    padding: 12px 14px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 9px;
    font-size: 12px;
    margin-bottom: 17px;
}

.ao-alert button {
    margin-left: auto;
    border: 0;
    background: transparent;
    cursor: pointer;
    color: inherit;
    display: flex;
}

.ao-alert.success {
    color: #158451;
    background: #eaf8f0;
    border: 1px solid #c9ecd8;
}

.ao-alert.error {
    color: #bf3737;
    background: #fff0f0;
    border: 1px solid #f5d0d0;
}

.ao-stats-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 13px;
    margin-bottom: 23px;
}

.ao-stat-card {
    background: #fff;
    border: 1px solid #eaedf2;
    border-radius: 12px;
    padding: 17px 14px;
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
}

.ao-stat-icon {
    width: 43px;
    height: 43px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 11px;
}

.ao-stat-icon.purple {
    color: #6658df;
    background: #f0edff;
}

.ao-stat-icon.orange {
    color: #d98a28;
    background: #fff4e5;
}

.ao-stat-icon.blue {
    color: #3979d5;
    background: #eaf2ff;
}

.ao-stat-icon.green {
    color: #199764;
    background: #e9f8f0;
}

.ao-stat-icon.red {
    color: #d94c4c;
    background: #fff0f0;
}

.ao-stat-card span {
    color: #8c96a8;
    font-size: 10px;
    white-space: nowrap;
}

.ao-stat-card h2 {
    margin: 5px 0 0;
    font-size: 23px;
    font-weight: 750;
    color: #202b3e;
}

.ao-content-card {
    background: #fff;
    border: 1px solid #eaedf2;
    border-radius: 13px;
    padding: 21px;
    box-shadow: 0 3px 12px rgba(22, 34, 55, 0.025);
}

.ao-content-header {
    margin-bottom: 19px;
}

.ao-content-header h2 {
    margin: 0;
    font-size: 17px;
    font-weight: 700;
}

.ao-content-header p {
    color: #929bad;
    font-size: 11px;
    margin: 5px 0 0;
}

.ao-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 19px;
}

.ao-search {
    display: flex;
    align-items: center;
    gap: 9px;
    height: 42px;
    padding: 0 12px;
    border: 1px solid #e5e8ef;
    border-radius: 8px;
    color: #9aa3b2;
    max-width: 420px;
    flex: 1;
}

.ao-search:focus-within {
    border-color: #8178e9;
    box-shadow: 0 0 0 3px rgba(91, 80, 223, 0.08);
}

.ao-search input {
    flex: 1;
    width: 100%;
    min-width: 0;
    border: 0;
    outline: 0;
    color: #344054;
    font-size: 12px;
    background: transparent;
}

.ao-search button {
    border: 0;
    background: transparent;
    color: #929bad;
    cursor: pointer;
    display: flex;
}

.ao-filter {
    height: 42px;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 11px;
    border: 1px solid #e5e8ef;
    border-radius: 8px;
    color: #8993a5;
}

.ao-filter select {
    border: 0;
    outline: 0;
    color: #596477;
    font-size: 12px;
    background: transparent;
    cursor: pointer;
}

.ao-table-wrapper {
    overflow-x: auto;
    width: 100%;
}

.ao-table {
    width: 100%;
    min-width: 1050px;
    border-collapse: collapse;
    text-align: left;
}

.ao-table thead {
    background: #f8f9fc;
}

.ao-table th {
    color: #8993a5;
    font-size: 10px;
    font-weight: 700;
    padding: 13px 11px;
    border-bottom: 1px solid #edf0f4;
    white-space: nowrap;
}

.ao-table td {
    color: #596477;
    font-size: 11px;
    padding: 14px 11px;
    border-bottom: 1px solid #f0f1f5;
    vertical-align: middle;
}

.ao-table tbody tr:hover {
    background: #fcfcff;
}

.ao-table tbody tr:last-child td {
    border-bottom: 0;
}

.ao-order-number {
    color: #5146ca;
    display: block;
    font-size: 11px;
    white-space: nowrap;
}

.ao-table td > small {
    display: block;
    color: #a0a8b5;
    margin-top: 4px;
    font-size: 9px;
}

.ao-customer {
    display: flex;
    align-items: center;
    gap: 9px;
}

.ao-avatar {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: #f0edff;
    color: #6658df;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.ao-customer strong {
    display: block;
    color: #354156;
    font-size: 11px;
}

.ao-customer small {
    display: block;
    color: #9ba4b2;
    margin-top: 4px;
    font-size: 10px;
}

.ao-date {
    white-space: nowrap;
    color: #7d8799;
    font-size: 10px;
}

.ao-total {
    color: #27364c;
    white-space: nowrap;
}

.ao-payment {
    display: block;
    font-weight: 700;
    color: #4c596e;
}

.ao-payment-status {
    display: block;
    font-size: 9px;
    color: #a0a8b5;
    margin-top: 4px;
}

.ao-payment-status.paid {
    color: #168653;
    font-weight: 700;
}

.ao-payment-status.pending {
    color: #c47b19;
    font-weight: 700;
}

.ao-payment-badge {
    display: inline-flex;
    align-items: center;
    padding: 6px 10px;
    border-radius: 20px;
    font-size: 10px;
    font-weight: 700;
}

.ao-payment-badge.paid {
    color: #168653;
    background: #eaf8f0;
}

.ao-payment-badge.pending {
    color: #c47b19;
    background: #fff4e2;
}

.ao-status {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 9px;
    border-radius: 20px;
    font-size: 9px;
    font-weight: 700;
    white-space: nowrap;
}

.ao-status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
}

.ao-status.placed {
    color: #c47b19;
    background: #fff4e2;
}

.ao-status.confirmed {
    color: #3975cf;
    background: #eaf2ff;
}

.ao-status.packed {
    color: #7654c9;
    background: #f1edff;
}

.ao-status.shipped {
    color: #287caa;
    background: #e7f5fc;
}

.ao-status.out-delivery {
    color: #a65c24;
    background: #fff0e5;
}

.ao-status.delivered {
    color: #178452;
    background: #e9f8f0;
}

.ao-status.cancelled {
    color: #c33d3d;
    background: #fff0f0;
}

.ao-row-actions {
    display: flex;
    align-items: center;
    gap: 6px;
}

.ao-view-btn,
.ao-next-btn {
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 7px;
    cursor: pointer;
    transition: 0.2s;
}

.ao-view-btn {
    color: #6658df;
    background: #f0edff;
    border: 1px solid #e5e1ff;
}

.ao-view-btn:hover {
    background: #e3dfff;
}

.ao-next-btn {
    color: #fff;
    background: #5b50df;
    border: 1px solid #5b50df;
}

.ao-next-btn:hover {
    background: #493dcc;
}

.ao-next-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.ao-loading,
.ao-empty {
    min-height: 250px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    gap: 12px;
    color: #929bad;
    text-align: center;
}

.ao-loading p,
.ao-empty p {
    margin: 0;
    font-size: 12px;
}

.ao-empty h3 {
    color: #354156;
    margin: 0;
    font-size: 16px;
}

/* Modal */

.ao-overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    background: rgba(15, 23, 42, 0.56);
    backdrop-filter: blur(3px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 18px;
}

.ao-details-modal {
    width: 100%;
    max-width: 760px;
    max-height: 94vh;
    display: flex;
    flex-direction: column;
    background: #fff;
    border-radius: 15px;
    overflow: hidden;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.ao-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 20px 23px;
    border-bottom: 1px solid #edf0f4;
}

.ao-modal-header span {
    color: #969fb0;
    font-size: 9px;
    font-weight: 750;
    letter-spacing: 1px;
}

.ao-modal-header h2 {
    color: #29364a;
    font-size: 19px;
    margin: 5px 0;
}

.ao-modal-header p {
    color: #929bad;
    font-size: 10px;
    margin: 0;
}

.ao-close-btn {
    width: 34px;
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 0;
    border-radius: 7px;
    background: #f3f4f7;
    color: #667085;
    cursor: pointer;
}

.ao-modal-body {
    padding: 21px 23px;
    overflow-y: auto;
}

.ao-detail-status {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
    padding: 14px;
    border: 1px solid #edf0f4;
    border-radius: 9px;
    background: #fafbfe;
}

.ao-detail-status > div {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 7px;
}

.ao-detail-status > div > span:first-child {
    color: #929bad;
    font-size: 10px;
}

.ao-detail-status strong {
    color: #3d485c;
    font-size: 12px;
}

.ao-section {
    margin-top: 23px;
}

.ao-section h3 {
    color: #29364a;
    font-size: 13px;
    margin: 0 0 14px;
    font-weight: 700;
}

.ao-progress {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 3px;
    overflow-x: auto;
    padding: 8px 0;
}

.ao-progress-step {
    position: relative;
    flex: 1;
    min-width: 75px;
    display: flex;
    align-items: center;
    flex-direction: column;
    gap: 8px;
    text-align: center;
}

.ao-progress-icon {
    width: 29px;
    height: 29px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: #f0f1f5;
    color: #9ba4b2;
    font-size: 10px;
    z-index: 1;
}

.ao-progress-icon.completed {
    color: #fff;
    background: #5b50df;
}

.ao-progress-icon.current {
    box-shadow: 0 0 0 4px #e9e6ff;
}

.ao-progress-step > span {
    color: #a0a8b5;
    font-size: 9px;
    line-height: 1.4;
    max-width: 80px;
}

.ao-progress-step > span.done-label {
    color: #5146ca;
    font-weight: 700;
}

.ao-progress-line {
    position: absolute;
    top: 14px;
    left: calc(50% + 17px);
    width: calc(100% - 28px);
    height: 2px;
    background: #eceef3;
}

.ao-progress-line.completed {
    background: #5b50df;
}

.ao-cancelled-note {
    margin-top: 17px;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 12px;
    color: #bd3c3c;
    background: #fff0f0;
    border-radius: 8px;
    font-size: 12px;
}

.ao-info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
}

.ao-info-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px;
    border: 1px solid #edf0f4;
    border-radius: 8px;
    color: #7164d9;
}

.ao-info-item > div {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
}

.ao-info-item small {
    color: #929bad;
    font-size: 10px;
}

.ao-info-item strong {
    color: #344054;
    font-size: 11px;
    line-height: 1.5;
    overflow-wrap: anywhere;
}

.ao-address-item {
    grid-column: 1 / -1;
}

.ao-items-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.ao-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 11px;
    border: 1px solid #edf0f4;
    border-radius: 9px;
}

.ao-item-image {
    width: 51px;
    height: 51px;
    border-radius: 8px;
    background: #f4f5f8;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #9ba4b2;
    flex-shrink: 0;
}

.ao-item-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.ao-item-info {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
    min-width: 0;
}

.ao-item-info strong {
    color: #354156;
    font-size: 11px;
}

.ao-item-info small {
    color: #929bad;
    font-size: 9px;
}

.ao-item-total {
    color: #29364a;
    font-size: 12px;
    white-space: nowrap;
}

.ao-payment-box {
    display: flex;
    flex-wrap: wrap;
    gap: 13px;
    padding: 12px;
    background: #f8f9fc;
    border-radius: 8px;
}

.ao-payment-box > div {
    display: flex;
    align-items: center;
    gap: 7px;
    color: #766bd5;
}

.ao-payment-box span {
    color: #929bad;
    font-size: 10px;
}

.ao-payment-box strong {
    color: #344054;
    font-size: 10px;
}

.ao-price-summary {
    max-width: 330px;
    margin: 16px 0 0 auto;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.ao-price-summary > div {
    display: flex;
    justify-content: space-between;
    gap: 15px;
    color: #8993a5;
    font-size: 11px;
}

.ao-price-summary strong {
    color: #465166;
}

.ao-price-summary .ao-grand-total {
    border-top: 1px solid #e9ecf1;
    padding-top: 12px;
    color: #29364a;
    font-size: 13px;
    font-weight: 700;
}

.ao-grand-total strong {
    color: #5146ca;
    font-size: 16px;
}

.ao-modal-footer {
    display: flex;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 10px;
    padding: 15px 23px;
    border-top: 1px solid #edf0f4;
    background: #fff;
}

.ao-mark-paid-btn,
.ao-modal-primary,
.ao-modal-cancel {
    min-height: 40px;
    padding: 0 15px;
    border-radius: 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
}

.ao-mark-paid-btn {
    background: #168653;
    color: #fff;
    border: 1px solid #168653;
}

.ao-mark-paid-btn:hover {
    background: #116b42;
}

.ao-mark-paid-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.ao-modal-primary {
    background: #5b50df;
    color: #fff;
    border: 1px solid #5b50df;
}

.ao-modal-primary:hover {
    background: #493dcc;
}

.ao-modal-cancel {
    background: #fff0f0;
    color: #c23e3e;
    border: 1px solid #f6d7d7;
}

.ao-modal-primary:disabled,
.ao-modal-cancel:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

/* Confirmation modal */

.ao-confirm-overlay {
    z-index: 1100;
}

.ao-confirm-modal {
    width: 100%;
    max-width: 400px;
    padding: 27px;
    background: #fff;
    border-radius: 14px;
    text-align: center;
}

.ao-confirm-icon {
    width: 58px;
    height: 58px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 15px;
    background: #fff4e5;
    color: #d98a28;
}

.ao-confirm-modal h2 {
    color: #29364a;
    font-size: 18px;
    margin: 0 0 10px;
}

.ao-confirm-modal p {
    color: #929bad;
    font-size: 12px;
    line-height: 1.7;
    margin: 0;
}

.ao-confirm-modal p strong {
    color: #465166;
}

.ao-confirm-actions {
    display: flex;
    gap: 9px;
    margin-top: 23px;
}

.ao-confirm-actions button {
    min-height: 40px;
    flex: 1;
    border-radius: 8px;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    padding: 0 10px;
}

.ao-confirm-back {
    background: #fff;
    color: #657086;
    border: 1px solid #e2e6ed;
}

.ao-confirm-delete {
    background: #d94c4c;
    color: #fff;
    border: 1px solid #d94c4c;
}

.ao-confirm-delete:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

/* Responsive */

@media (max-width: 1150px) {
    .ao-stats-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }
}

@media (max-width: 700px) {
    .ao-header {
        align-items: flex-start;
        flex-direction: column;
    }

    .ao-refresh-btn {
        width: 100%;
    }

    .ao-header h1 {
        font-size: 23px;
    }

    .ao-stats-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 9px;
    }

    .ao-stat-card {
        padding: 12px;
        gap: 9px;
    }

    .ao-stat-icon {
        width: 35px;
        height: 35px;
    }

    .ao-stat-card h2 {
        font-size: 20px;
    }

    .ao-stat-card span {
        font-size: 9px;
    }

    .ao-content-card {
        padding: 14px;
    }

    .ao-toolbar {
        flex-direction: column;
        align-items: stretch;
    }

    .ao-search {
        max-width: none;
    }

    .ao-filter {
        width: 100%;
    }

    .ao-filter select {
        flex: 1;
    }

    .ao-overlay {
        padding: 9px;
    }

    .ao-details-modal {
        max-height: 97vh;
    }

    .ao-modal-header,
    .ao-modal-body {
        padding: 16px;
    }

    .ao-modal-footer {
        padding: 12px 16px;
    }

    .ao-info-grid {
        grid-template-columns: 1fr;
    }

    .ao-address-item {
        grid-column: auto;
    }

    .ao-detail-status {
        align-items: flex-start;
        flex-direction: column;
    }

    .ao-progress-step {
        min-width: 72px;
    }
}

@media (max-width: 400px) {
    .ao-stats-grid {
        grid-template-columns: 1fr;
    }

    .ao-confirm-modal {
        padding: 20px 15px;
    }

    .ao-confirm-actions {
        flex-direction: column;
    }
}
`;

export default AdminOrders;
