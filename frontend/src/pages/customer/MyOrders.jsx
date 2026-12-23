import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  ArrowLeft,
  ShoppingBag,
  Truck,
  CalendarDays,
  MapPin,
  CreditCard,
  RefreshCw,
  XCircle
} from 'lucide-react';

import orderService from '../../features/orders/orderService';

/* ---------- Styles (kept in this file) ---------- */
const STYLES = `
/* =========================================================
   SNEHA DENIM: My Orders (matches Home.css)
   ========================================================= */

@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=DM+Sans:wght@400;500;700&display=swap");

.sdo {
  --indigo: #12294a;
  --indigo-2: #1e4170;
  --wash: #e3ecf7;
  --chalk: #f2f5f9;
  --copper: #2f5d8f;
  --copper-dark: #234a73;
  --thread: #8fb4de;
  --text: #1b2333;
  --muted: #5d6676;
  --line: #d6dfeb;
  --ok: #1f7a4d;
  --bad: #b3261e;
  --display: "Bricolage Grotesque", "Segoe UI", sans-serif;
  --body: "DM Sans", "Segoe UI", Arial, sans-serif;

  min-height: 100vh;
  background: var(--chalk);
  color: var(--text);
  font-family: var(--body);
  font-size: 15px;
  line-height: 1.5;
}

.sdo *,
.sdo *::before,
.sdo *::after {
  box-sizing: border-box;
}

.sdo button {
  font-family: inherit;
}

.sdo :focus-visible {
  outline: 2px solid var(--copper);
  outline-offset: 2px;
}

/* ---------- Banner ---------- */

.sdo-banner {
  background-color: var(--indigo);
  background-image: repeating-linear-gradient(135deg, #ffffff08 0, #ffffff08 2px, transparent 2px, transparent 6px),
    linear-gradient(135deg, #12294a 0%, #1e4170 55%, #2f5d8f 100%);
  color: #fff;
  padding: 28px 0 32px;
  border-radius: 0 0 30px 30px;
  position: relative;
  overflow: hidden;
}
.sdo-banner::after {
  content: "";
  position: absolute;
  inset: 10px 14px;
  border: 2px dashed rgba(255, 255, 255, 0.28);
  border-radius: 24px;
  pointer-events: none;
}
.sdo-banner .sdo-wrap {
  position: relative;
  z-index: 1;
}

.sdo-wrap {
  width: min(960px, calc(100% - 40px));
  margin-inline: auto;
}

.sdo-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 22px;
  padding: 8px 14px 8px 10px;
  border: 1.5px solid #ffffff4d;
  border-radius: 999px;
  background: transparent;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
}

.sdo-back:hover {
  background: #ffffff1a;
}

.sdo-banner h1 {
  margin: 0 0 6px;
  font-family: var(--display);
  font-size: clamp(32px, 5vw, 48px);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.05;
}

.sdo-banner p {
  margin: 0;
  color: #c6d3e6;
}

.sdo-main {
  margin-top: 16px;
  padding-bottom: 72px;
}

/* ---------- Notices ---------- */

.sdo-note {
  margin-bottom: 16px;
  padding: 12px 16px;
  border-radius: 12px;
  border: 1px solid;
  font-size: 14px;
}

.sdo-note.ok {
  background: #e6f4ec;
  border-color: #b7dfc8;
  color: #17603c;
}

.sdo-note.bad {
  background: #fdeceb;
  border-color: #f3c4c1;
  color: #8f1f19;
}

/* ---------- Filter tabs ---------- */

.sdo-tabs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 4px 0 18px;
  scrollbar-width: none;
}

.sdo-tabs::-webkit-scrollbar {
  display: none;
}

.sdo-tab {
  flex-shrink: 0;
  height: 38px;
  padding: 0 16px;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  background: #fff;
  color: var(--text);
  font-size: 14px;
  cursor: pointer;
}

.sdo-tab.on {
  background: var(--indigo);
  border-color: var(--indigo);
  color: #fff;
}

/* ---------- Order card ---------- */

.sdo-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.sdo-card {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 1px 2px #17233f0d;
}

.sdo-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 18px 22px;
  background: var(--wash);
  border-bottom: 2px dashed var(--thread);
}

.sdo-card-head h3 {
  margin: 0 0 4px;
  font-family: var(--display);
  font-size: 19px;
  font-weight: 800;
  color: var(--indigo);
}

.sdo-date {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}

.sdo-status {
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
}

.sdo-status.delivered {
  background: #dff3e7;
  color: #17603c;
}

.sdo-status.cancelled {
  background: #fde4e2;
  color: #a3241d;
}

.sdo-status.transit {
  background: #d8e6fb;
  color: #1c4ba0;
}

.sdo-status.pending {
  background: #fdf0cf;
  color: #7a4d06;
}

/* progress steps */

.sdo-steps {
  display: flex;
  padding: 20px 22px 6px;
}

.sdo-step {
  flex: 1;
  position: relative;
  text-align: center;
  color: var(--muted);
  font-size: 12px;
}

.sdo-step::before {
  content: "";
  position: absolute;
  top: 7px;
  left: -50%;
  right: 50%;
  border-top: 2px dashed var(--line);
}

.sdo-step:first-child::before {
  display: none;
}

.sdo-dot {
  position: relative;
  z-index: 1;
  display: block;
  width: 16px;
  height: 16px;
  margin: 0 auto 6px;
  border: 2px solid var(--line);
  border-radius: 50%;
  background: #fff;
}

.sdo-step.done {
  color: var(--indigo);
  font-weight: 700;
}

.sdo-step.done::before {
  border-top-color: var(--copper);
}

.sdo-step.done .sdo-dot {
  border-color: var(--copper);
  background: var(--copper);
}

/* items */

.sdo-items {
  padding: 14px 22px 4px;
}

.sdo-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 0;
}

.sdo-item + .sdo-item {
  border-top: 1px solid var(--line);
}

.sdo-thumb {
  width: 64px;
  height: 78px;
  flex-shrink: 0;
  border-radius: 10px;
  object-fit: cover;
  background: var(--wash);
}

.sdo-item-info {
  flex: 1;
  min-width: 0;
}

.sdo-item-info h4 {
  margin: 0 0 3px;
  font-size: 15px;
  font-weight: 700;
}

.sdo-item-info span {
  display: block;
  color: var(--muted);
  font-size: 13px;
}

.sdo-item strong {
  font-family: var(--display);
  font-size: 16px;
}

/* delivery */

.sdo-address {
  display: flex;
  gap: 12px;
  margin: 10px 22px 18px;
  padding: 14px 16px;
  border-radius: 12px;
  background: var(--chalk);
  border: 1px solid var(--line);
}

.sdo-address svg {
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--copper);
}

.sdo-address strong {
  display: block;
  margin-bottom: 2px;
  font-size: 14px;
}

.sdo-address p {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.6;
}

/* footer */

.sdo-card-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  padding: 16px 22px;
  border-top: 1px solid var(--line);
}

.sdo-pay {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  color: var(--muted);
  font-size: 13px;
}

.sdo-pay strong {
  color: var(--text);
}

.sdo-pay-badge {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}

.sdo-pay-badge.paid {
  background: #dff3e7;
  color: #17603c;
}

.sdo-pay-badge.pending {
  background: #fdf0cf;
  color: #7a4d06;
}

.sdo-total {
  text-align: right;
}

.sdo-total span {
  display: block;
  color: var(--muted);
  font-size: 12px;
}

.sdo-total strong {
  font-family: var(--display);
  font-size: 24px;
  color: var(--indigo);
}

.sdo-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 0 22px 18px;
}

.sdo-confirm {
  margin-right: auto;
  font-size: 14px;
  font-weight: 700;
  color: var(--bad);
}

/* ---------- Buttons ---------- */

.sdo-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 42px;
  padding: 0 20px;
  border: 2px solid var(--copper);
  border-radius: 999px;
  background: var(--copper);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s, color 0.2s;
}

.sdo-btn:hover {
  background: var(--copper-dark);
  border-color: var(--copper-dark);
}

.sdo-btn.line {
  background: #fff;
  color: var(--indigo);
  border-color: var(--indigo);
}

.sdo-btn.line:hover {
  background: var(--indigo);
  color: #fff;
}

.sdo-btn.danger {
  background: #fff;
  color: var(--bad);
  border-color: #e8b4b0;
}

.sdo-btn.danger:hover {
  background: var(--bad);
  border-color: var(--bad);
  color: #fff;
}

.sdo-btn.danger-solid {
  background: var(--bad);
  border-color: var(--bad);
}

.sdo-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ---------- Empty / loading ---------- */

.sdo-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 56px 20px;
  border: 2px dashed var(--thread);
  border-radius: 18px;
  background: #fff;
  text-align: center;
  color: var(--muted);
}

.sdo-empty svg {
  color: var(--copper);
}

.sdo-empty h2 {
  margin: 4px 0 0;
  font-family: var(--display);
  font-size: 26px;
  color: var(--indigo);
}

.sdo-empty p {
  max-width: 380px;
  margin: 0 0 10px;
}

.sdo-skel {
  height: 260px;
  border-radius: 18px;
  background: linear-gradient(90deg, var(--wash) 25%, #edf2f8 50%, var(--wash) 75%);
  background-size: 200% 100%;
  animation: sdo-shimmer 1.4s linear infinite;
}

@keyframes sdo-shimmer {
  to {
    background-position: -200% 0;
  }
}

/* ---------- Mobile ---------- */

@media (max-width: 600px) {
  .sdo-wrap {
    width: calc(100% - 28px);
  }

  .sdo-card-head,
  .sdo-items,
  .sdo-card-foot,
  .sdo-steps {
    padding-left: 16px;
    padding-right: 16px;
  }

  .sdo-address {
    margin-left: 16px;
    margin-right: 16px;
  }

  .sdo-actions {
    padding: 0 16px 16px;
  }

  .sdo-actions .sdo-btn {
    flex: 1;
  }

  .sdo-step {
    font-size: 11px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sdo *,
  .sdo *::before,
  .sdo *::after {
    transition: none !important;
    animation: none !important;
  }
}
`;

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=300&q=80';

// Steps shown in the progress line. CANCELLED orders skip it.
const STEPS = [
  { key: 'PLACED', label: 'Placed' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for delivery' },
  { key: 'DELIVERED', label: 'Delivered' }
];

const FILTERS = [
  { key: 'ALL', label: 'All orders' },
  { key: 'ACTIVE', label: 'In progress' },
  { key: 'DELIVERED', label: 'Delivered' },
  { key: 'CANCELLED', label: 'Cancelled' }
];

const statusOf = (order) => (order.status || '').toUpperCase();

const statusClass = (status) => {
  switch (status) {
    case 'DELIVERED':
      return 'delivered';
    case 'CANCELLED':
      return 'cancelled';
    case 'SHIPPED':
    case 'OUT_FOR_DELIVERY':
      return 'transit';
    default:
      return 'pending';
  }
};

const prettyStatus = (status) =>
  status
    ? status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, ' ')
    : 'Pending';

function MyOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [message, setMessage] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await orderService.getMyOrders();
      const orderList = Array.isArray(response)
        ? response
        : response?.content || [];

      setOrders(orderList);
    } catch (err) {
      console.error('Failed to load orders:', err);
      setError(
        err.response?.data?.message ||
        'We couldn\u2019t load your orders. Check your connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (order) => {
    try {
      setCancellingId(order.id);
      setMessage('');
      setCancelError('');

      const updatedOrder = await orderService.cancelOrder(order.id);

      setOrders((previous) =>
        previous.map((item) => (item.id === order.id ? updatedOrder : item))
      );
      setMessage(`Order ${order.orderNumber} was cancelled.`);
    } catch (err) {
      console.error('Order cancellation failed:', err);
      setCancelError(
        err.response?.data?.message ||
        'We couldn\u2019t cancel this order. Try again, or contact support.'
      );
    } finally {
      setCancellingId(null);
      setConfirmId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Date unavailable';
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatPrice = (amount) =>
    Number(amount || 0).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR'
    });

  const counts = useMemo(() => {
    const c = { ALL: orders.length, ACTIVE: 0, DELIVERED: 0, CANCELLED: 0 };
    orders.forEach((o) => {
      const s = statusOf(o);
      if (s === 'DELIVERED') c.DELIVERED += 1;
      else if (s === 'CANCELLED') c.CANCELLED += 1;
      else c.ACTIVE += 1;
    });
    return c;
  }, [orders]);

  const visibleOrders = useMemo(
    () =>
      orders.filter((o) => {
        const s = statusOf(o);
        if (filter === 'ALL') return true;
        if (filter === 'ACTIVE') return s !== 'DELIVERED' && s !== 'CANCELLED';
        return s === filter;
      }),
    [orders, filter]
  );

  return (
    <div className="sdo">
      <style>{STYLES}</style>
      <div className="sdo-banner">
        <div className="sdo-wrap">
          <button className="sdo-back" onClick={() => navigate('/shop')}>
            <ArrowLeft size={18} />
            Back to shop
          </button>
          <h1>My orders</h1>
          <p>Track, review and manage everything you've bought.</p>
        </div>
      </div>

      <div className="sdo-wrap sdo-main">
        {message && (
          <div className="sdo-note ok" role="status">
            {message}
          </div>
        )}
        {cancelError && (
          <div className="sdo-note bad" role="alert">
            {cancelError}
          </div>
        )}

        {loading ? (
          <div className="sdo-list" aria-busy="true">
            <div className="sdo-skel" />
            <div className="sdo-skel" />
          </div>
        ) : error ? (
          <div className="sdo-empty">
            <Package size={48} />
            <h2>Orders didn't load</h2>
            <p>{error}</p>
            <button className="sdo-btn" onClick={fetchOrders}>
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="sdo-empty">
            <Package size={52} />
            <h2>No orders yet</h2>
            <p>Your orders will show up here once you buy something.</p>
            <button className="sdo-btn" onClick={() => navigate('/shop')}>
              <ShoppingBag size={16} />
              Start shopping
            </button>
          </div>
        ) : (
          <>
            <div className="sdo-tabs" role="tablist" aria-label="Filter orders">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  role="tab"
                  aria-selected={filter === f.key}
                  className={`sdo-tab ${filter === f.key ? 'on' : ''}`}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label} ({counts[f.key]})
                </button>
              ))}
            </div>

            {visibleOrders.length === 0 ? (
              <div className="sdo-empty">
                <Package size={44} />
                <h2>Nothing here</h2>
                <p>You have no orders in this view.</p>
                <button className="sdo-btn line" onClick={() => setFilter('ALL')}>
                  Show all orders
                </button>
              </div>
            ) : (
              <div className="sdo-list">
                {visibleOrders.map((order) => {
                  const status = statusOf(order);
                  const cancelled = status === 'CANCELLED';
                  const stepIndex = STEPS.findIndex((s) => s.key === status);
                  const isPaid = order.paymentStatus?.toUpperCase() === 'PAID';
                  const canCancel = status === 'PLACED';
                  const confirming = confirmId === order.id;
                  const busy = cancellingId === order.id;

                  return (
                    <article className="sdo-card" key={order.id}>
                      <div className="sdo-card-head">
                        <div>
                          <h3>Order #{order.orderNumber}</h3>
                          <p className="sdo-date">
                            <CalendarDays size={14} />
                            {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <span className={`sdo-status ${statusClass(status)}`}>
                          {prettyStatus(status)}
                        </span>
                      </div>

                      {!cancelled && (
                        <div className="sdo-steps" aria-label="Order progress">
                          {STEPS.map((step, i) => (
                            <div
                              key={step.key}
                              className={`sdo-step ${i <= stepIndex ? 'done' : ''}`}
                            >
                              <span className="sdo-dot" />
                              {step.label}
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="sdo-items">
                        {order.items?.map((item) => (
                          <div className="sdo-item" key={item.id}>
                            <img
                              className="sdo-thumb"
                              src={item.productImageUrl || FALLBACK_IMAGE}
                              alt={item.productName}
                              onError={(e) => {
                                // Stop retrying if the fallback also fails
                                if (e.currentTarget.src !== FALLBACK_IMAGE) {
                                  e.currentTarget.src = FALLBACK_IMAGE;
                                }
                              }}
                            />
                            <div className="sdo-item-info">
                              <h4>{item.productName}</h4>
                              {item.selectedSize && (
                                <span>Size: {item.selectedSize}</span>
                              )}
                              <span>Qty: {item.quantity}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="sdo-address">
                        <MapPin size={18} />
                        <div>
                          <strong>Delivery address</strong>
                          <p>
                            {order.deliveryName}, {order.deliveryAddress},{' '}
                            {order.deliveryCity}, {order.deliveryState} -{' '}
                            {order.deliveryPincode}
                          </p>
                        </div>
                      </div>

                      <div className="sdo-card-foot">
                        <div className="sdo-pay">
                          <CreditCard size={16} />
                          <strong>{order.paymentMethod || 'N/A'}</strong>
                          <span className={`sdo-pay-badge ${isPaid ? 'paid' : 'pending'}`}>
                            {order.paymentStatus || 'PENDING'}
                          </span>
                        </div>
                        <div className="sdo-total">
                          <span>Total amount</span>
                          <strong>{formatPrice(order.totalAmount)}</strong>
                        </div>
                      </div>

                      <div className="sdo-actions">
                        {canCancel && confirming ? (
                          <>
                            <span className="sdo-confirm" role="alert">
                              Cancel order #{order.orderNumber}?
                            </span>
                            <button
                              className="sdo-btn line"
                              onClick={() => setConfirmId(null)}
                              disabled={busy}
                            >
                              Keep order
                            </button>
                            <button
                              className="sdo-btn danger-solid"
                              onClick={() => handleCancelOrder(order)}
                              disabled={busy}
                            >
                              <XCircle size={16} />
                              {busy ? 'Cancelling...' : 'Yes, cancel'}
                            </button>
                          </>
                        ) : (
                          <>
                            {canCancel && (
                              <button
                                className="sdo-btn danger"
                                onClick={() => setConfirmId(order.id)}
                              >
                                <XCircle size={16} />
                                Cancel order
                              </button>
                            )}
                            <button
                              className="sdo-btn"
                              onClick={() => navigate(`/my-orders/${order.id}`)}
                            >
                              <Truck size={16} />
                              View order
                            </button>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default MyOrders;