
import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';

import {
    UserRound,
    Package,
    MapPin,
    Heart,
    LogOut,
    ArrowLeft,
    Mail,
    Phone,
    ShieldCheck,
    Home,
    Briefcase,
    Trash2,
    RefreshCw,
} from 'lucide-react';

import { logout } from '../../features/auth/authSlice';
import addressService from '../../features/addresses/addressService';
import orderService from '../../features/orders/orderService';

import {
    getWishlist,
    removeFromWishlist,
} from '../../features/wishlist/wishlistSlice';

const TABS = [
    { id: 'profile', label: 'My Profile', icon: UserRound },
    { id: 'orders', label: 'My Orders', icon: Package },
    { id: 'addresses', label: 'My Addresses', icon: MapPin },
    { id: 'wishlist', label: 'My Wishlist', icon: Heart },
];

function MyAccount() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { user } = useSelector((state) => state.auth);

    const {
        items: wishlistItems,
        isLoading: wishlistLoading,
        isError: wishlistError,
        message: wishlistMessage,
    } = useSelector((state) => state.wishlist);

    const [activeTab, setActiveTab] = useState('profile');

    // Address states
    const [addresses, setAddresses] = useState([]);
    const [addressLoading, setAddressLoading] = useState(false);
    const [addressError, setAddressError] = useState('');

    // Order states
    const [orders, setOrders] = useState([]);
    const [orderLoading, setOrderLoading] = useState(false);
    const [orderError, setOrderError] = useState('');

    const fullName =
        `${user?.firstName || ''} ${user?.lastName || ''}`.trim();

    const initials =
        `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`
            .toUpperCase() || 'M';

    const role = user?.role || 'CUSTOMER';

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    // Profile details
    const details = [
        { icon: UserRound, label: 'Full name', value: fullName },
        { icon: Mail, label: 'Email address', value: user?.email },
        { icon: Phone, label: 'Phone number', value: user?.phone },
        { icon: ShieldCheck, label: 'Account type', value: role },
    ];

    // Fetch customer addresses
    useEffect(() => {
        if (activeTab !== 'addresses') return;

        let isMounted = true;

        const fetchAddresses = async () => {
            try {
                setAddressLoading(true);
                setAddressError('');

                const data = await addressService.getAddresses();

                if (isMounted) {
                    setAddresses(data);
                }
            } catch (error) {
                if (isMounted) {
                    setAddressError(
                        error.response?.data?.message ||
                        'Unable to load your addresses. Please try again.'
                    );
                }
            } finally {
                if (isMounted) {
                    setAddressLoading(false);
                }
            }
        };

        fetchAddresses();

        return () => {
            isMounted = false;
        };
    }, [activeTab]);

    // Fetch customer orders
    useEffect(() => {
        if (activeTab !== 'orders') return;

        let isMounted = true;

        const fetchOrders = async () => {
            try {
                setOrderLoading(true);
                setOrderError('');

                const data = await orderService.getMyOrders();

                const orderList = Array.isArray(data)
                    ? data
                    : data?.content || [];

                if (isMounted) {
                    setOrders(orderList);
                }
            } catch (error) {
                console.error('Failed to fetch orders:', error);

                if (isMounted) {
                    setOrderError(
                        error.response?.data?.message ||
                        'Unable to load your orders. Please try again.'
                    );
                }
            } finally {
                if (isMounted) {
                    setOrderLoading(false);
                }
            }
        };

        fetchOrders();

        return () => {
            isMounted = false;
        };
    }, [activeTab]);

    // Fetch wishlist when wishlist tab opens
    useEffect(() => {
        if (activeTab === 'wishlist') {
            dispatch(getWishlist());
        }
    }, [activeTab, dispatch]);

    // Remove wishlist item
    const handleRemoveWishlist = (id) => {
        dispatch(removeFromWishlist(id));
    };

    // Format price
    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2,
        }).format(Number(price) || 0);
    };

    // Format order date
    const formatOrderDate = (date) => {
        if (!date) return 'Date unavailable';

        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    // Order status styling
    const getOrderStatusStyle = (status) => {
        switch (status?.toUpperCase()) {
            case 'DELIVERED':
                return {
                    background: '#dcfce7',
                    color: '#15803d',
                };

            case 'CANCELLED':
                return {
                    background: '#fee2e2',
                    color: '#dc2626',
                };

            case 'SHIPPED':
                return {
                    background: '#dbeafe',
                    color: '#1d4ed8',
                };

            case 'PROCESSING':
                return {
                    background: '#ede9fe',
                    color: '#6d28d9',
                };

            default:
                return {
                    background: '#fef3c7',
                    color: '#92400e',
                };
        }
    };

    // Open full order details
    const handleViewOrder = (orderId) => {
        navigate(`/my-orders/${orderId}`);
    };

    return (
        <div className="ma-page">

            <style>{`
                .ma-page {
                    --ma-ink: #12294a;
                    --ma-text: #0f1c2e;
                    --ma-muted: #5b6b82;
                    --ma-line: #d6dfeb;
                    --ma-tint: #e3ecf7;
                    --ma-sage: #8fb4de;
                    --ma-bg: #f2f5f9;

                    min-height: 100vh;
                    padding-bottom: 72px;
                    background: var(--ma-bg);
                    color: var(--ma-text);
                    font-family: inherit;
                }

                .ma-page *,
                .ma-page *::before,
                .ma-page *::after {
                    box-sizing: border-box;
                }

                .ma-container {
                    width: min(1040px, calc(100% - 40px));
                    margin-inline: auto;
                }

                .ma-topbar {
                    padding: 22px 0;
                }

                .ma-back {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    color: var(--ma-muted);
                    font-size: 13px;
                    font-weight: 600;
                    text-decoration: none;
                    transition: color .2s;
                }

                .ma-back:hover {
                    color: var(--ma-ink);
                }

                .ma-hero {
                    display: flex;
                    align-items: center;
                    gap: 22px;
                    padding: 32px;
                    border-radius: 8px;
                    background: linear-gradient(135deg, #12294a 0%, #1e4170 55%, #2f5d8f 100%);
                    color: #fff;
                }

                .ma-avatar {
                    flex-shrink: 0;
                    width: 72px;
                    height: 72px;
                    display: grid;
                    place-items: center;
                    border-radius: 50%;
                    background: var(--ma-sage);
                    color: var(--ma-ink);
                    font-size: 26px;
                    font-weight: 800;
                }

                .ma-hero h1 {
                    margin: 0 0 4px;
                    font-size: clamp(24px, 3.4vw, 32px);
                    font-weight: 750;
                    letter-spacing: -1px;
                    line-height: 1.15;
                }

                .ma-hero p {
                    margin: 0;
                    color: rgba(255, 255, 255, 0.78);
                    font-size: 14px;
                    word-break: break-word;
                }

                .ma-chip {
                    display: inline-block;
                    margin-top: 12px;
                    padding: 4px 10px;
                    border-radius: 999px;
                    background: #ffffff1a;
                    color: #dce9f8;
                    font-size: 11px;
                    font-weight: 700;
                    letter-spacing: .3px;
                }

                .ma-layout {
                    display: grid;
                    grid-template-columns: 250px minmax(0, 1fr);
                    gap: 16px;
                    margin-top: 16px;
                    align-items: start;
                }

                .ma-nav,
                .ma-panel {
                    border: 1px solid var(--ma-line);
                    border-radius: 8px;
                    background: #fff;
                }

                .ma-nav {
                    padding: 10px;
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                }

                .ma-tab {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    width: 100%;
                    padding: 12px 14px;
                    border: 0;
                    border-radius: 6px;
                    background: transparent;
                    color: #42536b;
                    font: inherit;
                    font-size: 14px;
                    font-weight: 600;
                    text-align: left;
                    cursor: pointer;
                    transition: background .2s, color .2s;
                }

                .ma-tab:hover {
                    background: var(--ma-tint);
                    color: var(--ma-ink);
                }

                .ma-tab.is-active {
                    background: linear-gradient(135deg, #12294a 0%, #1e4170 55%, #2f5d8f 100%);
                    color: #fff;
                }

                .ma-logout {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    width: 100%;
                    margin-top: 8px;
                    padding: 12px 14px;
                    border: 0;
                    border-top: 1px solid var(--ma-line);
                    border-radius: 0 0 6px 6px;
                    background: transparent;
                    color: #b04a4a;
                    font: inherit;
                    font-size: 14px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: background .2s;
                }

                .ma-logout:hover {
                    background: #fbefee;
                }

                .ma-tab:focus-visible,
                .ma-logout:focus-visible,
                .ma-back:focus-visible,
                .ma-shop:focus-visible,
                .ma-manage-address:focus-visible,
                .ma-view-order:focus-visible {
                    outline: 3px solid #8fb4de;
                    outline-offset: 2px;
                }

                .ma-panel {
                    padding: 8px 28px;
                    min-height: 340px;
                }

                .ma-panel-title {
                    margin: 20px 0 6px;
                    color: var(--ma-ink);
                    font-size: 20px;
                    font-weight: 750;
                    letter-spacing: -.4px;
                }

                .ma-row {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    padding: 18px 0;
                    border-bottom: 1px solid #e8eef5;
                }

                .ma-row:last-child {
                    border-bottom: 0;
                }

                .ma-row-icon {
                    flex-shrink: 0;
                    width: 42px;
                    height: 42px;
                    display: grid;
                    place-items: center;
                    border-radius: 10px;
                    background: var(--ma-tint);
                    color: var(--ma-ink);
                }

                .ma-row small {
                    display: block;
                    margin-bottom: 3px;
                    color: var(--ma-muted);
                    font-size: 12px;
                }

                .ma-row strong {
                    font-size: 15px;
                    font-weight: 650;
                    word-break: break-word;
                }

                .ma-row strong.is-empty {
                    color: #a3aba3;
                    font-weight: 500;
                }

                .ma-empty {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    padding: 56px 16px;
                    text-align: center;
                }

                .ma-empty-icon {
                    width: 64px;
                    height: 64px;
                    display: grid;
                    place-items: center;
                    margin-bottom: 18px;
                    border-radius: 50%;
                    background: var(--ma-tint);
                    color: var(--ma-ink);
                }

                .ma-empty h3 {
                    margin: 0 0 6px;
                    color: var(--ma-ink);
                    font-size: 18px;
                }

                .ma-empty p {
                    margin: 0 0 22px;
                    max-width: 320px;
                    color: var(--ma-muted);
                    font-size: 13px;
                    line-height: 1.6;
                }

                .ma-shop,
                .ma-manage-address {
                    display: inline-block;
                    padding: 12px 22px;
                    border: 0;
                    border-radius: 4px;
                    background: linear-gradient(135deg, #12294a 0%, #1e4170 55%, #2f5d8f 100%);
                    color: #fff;
                    font-size: 13px;
                    font-weight: 700;
                    text-decoration: none;
                    cursor: pointer;
                    transition: background .2s;
                }

                .ma-shop:hover,
                .ma-manage-address:hover {
                    background: #234a73;
                }

                /* ADDRESS STYLES */

                .ma-address-list {
                    display: grid;
                    gap: 12px;
                    padding: 20px 0;
                }

                .ma-address-card {
                    border: 1px solid var(--ma-line);
                    border-radius: 8px;
                    padding: 18px;
                }

                .ma-address-header {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 12px;
                    color: var(--ma-ink);
                }

                .ma-default {
                    margin-left: auto;
                    background: var(--ma-tint);
                    color: var(--ma-ink);
                    padding: 5px 10px;
                    border-radius: 20px;
                    font-size: 11px;
                    font-weight: 700;
                }

                .ma-address-card h3 {
                    margin: 0 0 8px;
                    font-size: 16px;
                }

                .ma-address-card p {
                    margin: 5px 0;
                    color: var(--ma-muted);
                    font-size: 13px;
                    line-height: 1.5;
                }

                .ma-error {
                    color: #b04a4a;
                    font-size: 13px;
                }

                /* ORDER STYLES */

                .ma-order-list {
                    display: grid;
                    gap: 14px;
                    padding: 20px 0;
                }

                .ma-order-card {
                    border: 1px solid var(--ma-line);
                    border-radius: 8px;
                    padding: 18px;
                    background: #fff;
                }

                .ma-order-top {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    flex-wrap: wrap;
                    gap: 10px;
                    padding-bottom: 13px;
                    border-bottom: 1px solid var(--ma-line);
                }

                .ma-order-number {
                    color: var(--ma-ink);
                    font-size: 14px;
                    font-weight: 750;
                }

                .ma-order-date {
                    margin-top: 5px;
                    color: var(--ma-muted);
                    font-size: 12px;
                }

                .ma-order-status {
                    padding: 6px 11px;
                    border-radius: 20px;
                    font-size: 11px;
                    font-weight: 750;
                }

                .ma-order-product {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 14px 0;
                    border-bottom: 1px solid #e8eef5;
                }

                .ma-order-image {
                    width: 60px;
                    height: 60px;
                    flex-shrink: 0;
                    object-fit: cover;
                    border-radius: 6px;
                    background: var(--ma-tint);
                }

                .ma-order-product-info {
                    flex: 1;
                    min-width: 0;
                }

                .ma-order-product-info strong {
                    display: block;
                    color: var(--ma-text);
                    font-size: 13px;
                    overflow-wrap: anywhere;
                }

                .ma-order-product-info p {
                    margin: 5px 0 0;
                    color: var(--ma-muted);
                    font-size: 12px;
                }

                .ma-order-price {
                    color: var(--ma-ink);
                    font-size: 13px;
                    font-weight: 700;
                    white-space: nowrap;
                }

                .ma-order-footer {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    flex-wrap: wrap;
                    gap: 12px;
                    padding-top: 14px;
                }

                .ma-order-payment {
                    color: var(--ma-muted);
                    font-size: 12px;
                }

                .ma-order-payment-line {
                    display: flex;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 8px;
                }

                .ma-payment-method {
                    color: #475569;
                    font-size: 12px;
                    font-weight: 650;
                }

                .ma-payment-status {
                    display: inline-flex;
                    align-items: center;
                    padding: 5px 10px;
                    border-radius: 20px;
                    font-size: 10px;
                    font-weight: 750;
                    letter-spacing: .2px;
                }

                .ma-payment-status.is-paid {
                    color: #15803d;
                    background: #dcfce7;
                }

                .ma-payment-status.is-pending {
                    color: #92400e;
                    background: #fef3c7;
                }

                .ma-order-total small {
                    display: block;
                    margin-bottom: 4px;
                    color: var(--ma-muted);
                    font-size: 11px;
                }

                .ma-order-total strong {
                    color: var(--ma-ink);
                    font-size: 18px;
                }

                .ma-order-actions {
                    display: flex;
                    justify-content: flex-end;
                    margin-top: 14px;
                    padding-top: 12px;
                    border-top: 1px solid #e8eef5;
                }

                .ma-view-order {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    padding: 10px 17px;
                    border: 1px solid var(--ma-ink);
                    border-radius: 5px;
                    background: linear-gradient(135deg, #12294a 0%, #1e4170 55%, #2f5d8f 100%);
                    color: #fff;
                    font-size: 12px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: background .2s;
                }

                .ma-view-order:hover {
                    background: #234a73;
                }

                /* WISHLIST STYLES */

                .ma-wishlist-list {
                    display: grid;
                    gap: 14px;
                    padding: 20px 0;
                }

                .ma-wishlist-card {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    padding: 14px;
                    border: 1px solid var(--ma-line);
                    border-radius: 8px;
                    background: #fff;
                }

                .ma-wishlist-image {
                    width: 85px;
                    height: 85px;
                    flex-shrink: 0;
                    display: grid;
                    place-items: center;
                    object-fit: contain;
                    border-radius: 6px;
                    background: var(--ma-tint);
                    color: var(--ma-ink);
                }

                img.ma-wishlist-image {
                    display: block;
                }

                .ma-wishlist-details {
                    flex: 1;
                    min-width: 0;
                }

                .ma-wishlist-details h3 {
                    margin: 0 0 7px;
                    color: var(--ma-ink);
                    font-size: 15px;
                }

                .ma-wishlist-details p {
                    margin: 4px 0;
                    color: var(--ma-muted);
                    font-size: 13px;
                }

                .ma-wishlist-price {
                    color: var(--ma-ink) !important;
                    font-size: 15px !important;
                    font-weight: 750;
                }

                .ma-wishlist-remove {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 38px;
                    height: 38px;
                    flex-shrink: 0;
                    border: 1px solid #eadada;
                    border-radius: 6px;
                    background: #fff;
                    color: #b04444;
                    cursor: pointer;
                }

                .ma-wishlist-remove:hover {
                    background: #fff2f2;
                }

                .ma-wishlist-remove:disabled {
                    opacity: .5;
                    cursor: not-allowed;
                }

                @media (max-width: 760px) {
                    .ma-layout {
                        grid-template-columns: 1fr;
                    }

                    .ma-nav {
                        flex-direction: row;
                        overflow-x: auto;
                        padding: 8px;
                        scrollbar-width: none;
                    }

                    .ma-nav::-webkit-scrollbar {
                        display: none;
                    }

                    .ma-tab {
                        width: auto;
                        flex-shrink: 0;
                        white-space: nowrap;
                    }

                    .ma-logout {
                        width: auto;
                        flex-shrink: 0;
                        margin: 0;
                        white-space: nowrap;
                        border-top: 0;
                        border-radius: 6px;
                    }

                    .ma-hero {
                        padding: 24px 20px;
                        gap: 16px;
                    }

                    .ma-avatar {
                        width: 60px;
                        height: 60px;
                        font-size: 22px;
                    }

                    .ma-panel {
                        padding: 4px 20px;
                        min-height: 0;
                    }
                }

                @media (max-width: 500px) {
                    .ma-wishlist-card {
                        align-items: flex-start;
                        gap: 10px;
                    }

                    .ma-wishlist-image {
                        width: 65px;
                        height: 65px;
                    }

                    .ma-order-card {
                        padding: 13px;
                    }

                    .ma-order-image {
                        width: 50px;
                        height: 50px;
                    }

                    .ma-view-order {
                        width: 100%;
                    }

                    .ma-order-actions {
                        justify-content: stretch;
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .ma-tab,
                    .ma-back,
                    .ma-shop,
                    .ma-logout,
                    .ma-manage-address,
                    .ma-view-order {
                        transition: none;
                    }
                }
            `}</style>

            <div className="ma-container">

                {/* Back to store */}
                <div className="ma-topbar">
                    <Link to="/shop" className="ma-back">
                        <ArrowLeft size={16} />
                        Back to store
                    </Link>
                </div>

                {/* Account header */}
                <section className="ma-hero">
                    <div className="ma-avatar">{initials}</div>

                    <div>
                        <h1>
                            Welcome back, {user?.firstName || 'Customer'}
                        </h1>

                        <p>
                            {user?.email || 'Manage your account below'}
                        </p>

                        <span className="ma-chip">{role}</span>
                    </div>
                </section>

                <div className="ma-layout">

                    {/* Sidebar */}
                    <nav className="ma-nav" aria-label="Account sections">

                        {TABS.map(({ id, label, icon: Icon }) => (
                            <button
                                key={id}
                                className={`ma-tab ${activeTab === id ? 'is-active' : ''}`}
                                onClick={() => setActiveTab(id)}
                                aria-current={
                                    activeTab === id ? 'page' : undefined
                                }
                            >
                                <Icon size={18} />
                                {label}
                            </button>
                        ))}

                        <button
                            className="ma-logout"
                            onClick={handleLogout}
                        >
                            <LogOut size={18} />
                            Log out
                        </button>

                    </nav>

                    {/* Main content */}
                    <section className="ma-panel">

                        {/* MY PROFILE */}
                        {activeTab === 'profile' && (
                            <>
                                <h2 className="ma-panel-title">
                                    Personal details
                                </h2>

                                {details.map(({ icon: Icon, label, value }) => (
                                    <div className="ma-row" key={label}>
                                        <span className="ma-row-icon">
                                            <Icon size={20} />
                                        </span>

                                        <div>
                                            <small>{label}</small>

                                            <strong className={value ? '' : 'is-empty'}>
                                                {value || 'Not provided'}
                                            </strong>
                                        </div>
                                    </div>
                                ))}
                            </>
                        )}

                        {/* MY ADDRESSES */}
                        {activeTab === 'addresses' && (
                            <>
                                <h2 className="ma-panel-title">
                                    My Saved Addresses
                                </h2>

                                <p style={{
                                    color: 'var(--ma-muted)',
                                    fontSize: '13px',
                                }}>
                                    Manage your delivery addresses.
                                </p>

                                <div style={{ marginTop: '18px' }}>
                                    <Link
                                        to="/my-addresses"
                                        className="ma-manage-address"
                                    >
                                        <MapPin
                                            size={16}
                                            style={{
                                                verticalAlign: 'middle',
                                                marginRight: '7px',
                                            }}
                                        />
                                        Add / Manage Addresses
                                    </Link>
                                </div>

                                {addressLoading ? (
                                    <div className="ma-empty">
                                        <p>Loading your addresses...</p>
                                    </div>
                                ) : addressError ? (
                                    <p className="ma-error">{addressError}</p>
                                ) : addresses.length === 0 ? (
                                    <div className="ma-empty">
                                        <span className="ma-empty-icon">
                                            <MapPin size={28} />
                                        </span>

                                        <h3>No saved addresses</h3>

                                        <p>
                                            Add a delivery address to check out faster.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="ma-address-list">
                                        {addresses.map((address) => (
                                            <div
                                                className="ma-address-card"
                                                key={address.id}
                                            >
                                                <div className="ma-address-header">
                                                    {address.addressType === 'Work' ? (
                                                        <Briefcase size={20} />
                                                    ) : (
                                                        <Home size={20} />
                                                    )}

                                                    <strong>{address.addressType}</strong>

                                                    {address.isDefault && (
                                                        <span className="ma-default">
                                                            Default
                                                        </span>
                                                    )}
                                                </div>

                                                <h3>{address.fullName}</h3>
                                                <p>{address.phone}</p>
                                                <p>{address.addressLine}</p>

                                                <p>
                                                    {address.city}, {address.state}
                                                    {' - '}
                                                    {address.pincode}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}

                        {/* MY ORDERS */}
                        {activeTab === 'orders' && (
                            <>
                                <h2 className="ma-panel-title">
                                    My Orders
                                </h2>

                                <p style={{
                                    color: 'var(--ma-muted)',
                                    fontSize: '13px',
                                }}>
                                    View and track all your purchases.
                                </p>

                                {orderLoading ? (
                                    <div className="ma-empty">
                                        <RefreshCw size={30} />
                                        <p>Loading your orders...</p>
                                    </div>
                                ) : orderError ? (
                                    <div className="ma-empty">
                                        <Package size={30} />
                                        <h3>Unable to load orders</h3>

                                        <p className="ma-error">
                                            {orderError}
                                        </p>

                                        <button
                                            className="ma-shop"
                                            onClick={() => setActiveTab('profile')}
                                        >
                                            Back to Profile
                                        </button>
                                    </div>
                                ) : orders.length === 0 ? (
                                    <div className="ma-empty">
                                        <span className="ma-empty-icon">
                                            <Package size={28} />
                                        </span>

                                        <h3>No orders yet</h3>

                                        <p>
                                            When you place an order, you can track it here.
                                        </p>

                                        <Link to="/" className="ma-shop">
                                            Start shopping
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="ma-order-list">
                                        {orders.map((order) => (
                                            <div
                                                className="ma-order-card"
                                                key={order.id}
                                            >
                                                <div className="ma-order-top">
                                                    <div>
                                                        <div className="ma-order-number">
                                                            Order #{order.orderNumber}
                                                        </div>

                                                        <div className="ma-order-date">
                                                            Ordered on: {formatOrderDate(order.createdAt)}
                                                        </div>
                                                    </div>

                                                    <span
                                                        className="ma-order-status"
                                                        style={getOrderStatusStyle(order.status)}
                                                    >
                                                        {order.status}
                                                    </span>
                                                </div>

                                                {order.items?.map((item) => (
                                                    <div
                                                        className="ma-order-product"
                                                        key={item.id}
                                                    >
                                                        {item.productImageUrl && (
                                                            <img
                                                                className="ma-order-image"
                                                                src={item.productImageUrl}
                                                                alt={item.productName}
                                                                onError={(e) => {
                                                                    e.currentTarget.style.display = 'none';
                                                                }}
                                                            />
                                                        )}

                                                        <div className="ma-order-product-info">
                                                            <strong>
                                                                {item.productName}
                                                            </strong>

                                                            <p>
                                                                Quantity: {item.quantity}
                                                            </p>
                                                        </div>

                                                        <span className="ma-order-price">
                                                            {formatPrice(item.lineTotal)}
                                                        </span>
                                                    </div>
                                                ))}

                                                <div className="ma-order-footer">
                                                    <div className="ma-order-payment">
                                                        <div className="ma-order-payment-line">
                                                            <span className="ma-payment-method">
                                                                {order.paymentMethod || 'N/A'}
                                                            </span>
                                                            <span className={`ma-payment-status ${order.paymentStatus?.toUpperCase() === 'PAID' ? 'is-paid' : 'is-pending'
                                                                }`}>
                                                                {order.paymentStatus || 'PENDING'}
                                                            </span>
                                                        </div>

                                                        <p style={{ margin: '6px 0 0' }}>
                                                            {order.deliveryCity}, {order.deliveryPincode}
                                                        </p>
                                                    </div>

                                                    <div className="ma-order-total">
                                                        <small>Total Amount</small>

                                                        <strong>
                                                            {formatPrice(order.totalAmount)}
                                                        </strong>
                                                    </div>
                                                </div>

                                                {/* VIEW ORDER DETAILS BUTTON */}
                                                <div className="ma-order-actions">
                                                    <button
                                                        className="ma-view-order"
                                                        onClick={() => handleViewOrder(order.id)}
                                                    >
                                                        <Package size={16} />
                                                        View Order Details
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}

                        {/* MY WISHLIST */}
                        {activeTab === 'wishlist' && (
                            <>
                                <h2 className="ma-panel-title">
                                    My Wishlist
                                </h2>

                                <p style={{
                                    color: 'var(--ma-muted)',
                                    fontSize: '13px',
                                }}>
                                    Your favourite products in one place.
                                </p>

                                {wishlistLoading && wishlistItems.length === 0 ? (
                                    <div className="ma-empty">
                                        <p>Loading your wishlist...</p>
                                    </div>
                                ) : wishlistError && wishlistItems.length === 0 ? (
                                    <div className="ma-empty">
                                        <p className="ma-error">
                                            {wishlistMessage || 'Unable to load your wishlist.'}
                                        </p>

                                        <button
                                            className="ma-shop"
                                            onClick={() => dispatch(getWishlist())}
                                        >
                                            Try Again
                                        </button>
                                    </div>
                                ) : wishlistItems.length === 0 ? (
                                    <div className="ma-empty">
                                        <span className="ma-empty-icon">
                                            <Heart size={28} />
                                        </span>

                                        <h3>Your wishlist is empty</h3>

                                        <p>
                                            Save your favourite products and they will appear here.
                                        </p>

                                        <Link to="/" className="ma-shop">
                                            Start shopping
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="ma-wishlist-list">
                                        {wishlistItems.map((item) => (
                                            <div
                                                className="ma-wishlist-card"
                                                key={item.id}
                                            >
                                                {item.imageUrl ? (
                                                    <img
                                                        className="ma-wishlist-image"
                                                        src={item.imageUrl}
                                                        alt={item.productName}
                                                    />
                                                ) : (
                                                    <span className="ma-wishlist-image">
                                                        <Package size={30} />
                                                    </span>
                                                )}

                                                <div className="ma-wishlist-details">
                                                    <h3>{item.productName}</h3>

                                                    <p className="ma-wishlist-price">
                                                        {formatPrice(item.price)}
                                                    </p>

                                                    <p>
                                                        {item.stock > 0
                                                            ? 'In stock'
                                                            : 'Out of stock'}
                                                    </p>
                                                </div>

                                                <button
                                                    className="ma-wishlist-remove"
                                                    title="Remove from wishlist"
                                                    aria-label={`Remove ${item.productName} from wishlist`}
                                                    disabled={wishlistLoading}
                                                    onClick={() => handleRemoveWishlist(item.id)}
                                                >
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}

                    </section>
                </div>
            </div>
        </div>
    );
}

export default MyAccount;
