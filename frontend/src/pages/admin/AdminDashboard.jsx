
import { useEffect, useState } from 'react';
import {
    Package,
    ShoppingBag,
    Users,
    IndianRupee,
    RefreshCw,
    TrendingUp,
    Clock,
    ArrowUpRight
} from 'lucide-react';
import api from '../../services/api';
import './AdminDashboard.css';

function AdminDashboard() {
    const [dashboard, setDashboard] = useState({
        totalProducts: 0,
        totalOrders: 0,
        totalCustomers: 0,
        totalRevenue: 0,
        recentOrders: [],
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/admin/dashboard');
            setDashboard(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load dashboard data. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const formatCurrency = (amount) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2,
        }).format(amount || 0);

    const formatDate = (date) => {
        if (!date) return '-';

        return new Date(date).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const stats = [
        {
            title: 'Total Products',
            value: dashboard.totalProducts,
            icon: Package,
            className: 'products',
            description: 'Products in your store',
        },
        {
            title: 'Total Orders',
            value: dashboard.totalOrders,
            icon: ShoppingBag,
            className: 'orders',
            description: 'Orders received',
        },
        {
            title: 'Total Customers',
            value: dashboard.totalCustomers,
            icon: Users,
            className: 'customers',
            description: 'Registered customers',
        },
        {
            title: 'Total Revenue',
            value: formatCurrency(dashboard.totalRevenue),
            icon: IndianRupee,
            className: 'revenue',
            description: 'Revenue excluding cancelled orders',
        },
    ];

    return (
        <div className="admin-dashboard">

            <div className="admin-page-heading">
                <div>
                    <span className="admin-eyebrow">OVERVIEW</span>
                    <h1>Dashboard</h1>
                    <p>Welcome back! Here's what's happening with your store.</p>
                </div>

                <button
                    className="admin-refresh-button"
                    onClick={fetchDashboard}
                    disabled={loading}
                >
                    <RefreshCw size={16} className={loading ? 'spinning' : ''} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="admin-error">
                    {error}
                    <button onClick={fetchDashboard}>Try again</button>
                </div>
            )}

            <div className="admin-stats-grid">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div className="admin-stat-card" key={stat.title}>
                            <div className="admin-stat-top">
                                <div className={`admin-stat-icon ${stat.className}`}>
                                    <Icon size={22} />
                                </div>
                                <ArrowUpRight size={18} className="admin-stat-arrow" />
                            </div>

                            <div className="admin-stat-value">
                                {loading ? (
                                    <span className="admin-skeleton-value" />
                                ) : (
                                    stat.value
                                )}
                            </div>

                            <h3>{stat.title}</h3>
                            <p>{stat.description}</p>
                        </div>
                    );
                })}
            </div>

            <div className="admin-section-heading">
                <div>
                    <h2>Recent Orders</h2>
                    <p>Latest orders placed by your customers</p>
                </div>

                <div className="admin-live-label">
                    <span />
                    Live data
                </div>
            </div>

            <div className="admin-orders-card">
                {loading ? (
                    <div className="admin-table-loading">
                        <RefreshCw size={22} className="spinning" />
                        <span>Loading orders...</span>
                    </div>
                ) : dashboard.recentOrders?.length > 0 ? (
                    <div className="admin-table-scroll">
                        <table className="admin-orders-table">
                            <thead>
                                <tr>
                                    <th>ORDER ID</th>
                                    <th>CUSTOMER</th>
                                    <th>DATE</th>
                                    <th>AMOUNT</th>
                                    <th>STATUS</th>
                                </tr>
                            </thead>

                            <tbody>
                                {dashboard.recentOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td>
                                            <strong className="admin-order-number">
                                                {order.orderNumber}
                                            </strong>
                                        </td>

                                        <td>
                                            <div className="admin-customer-cell">
                                                <div className="admin-customer-avatar">
                                                    {(order.customerName || 'C')
                                                        .charAt(0)
                                                        .toUpperCase()}
                                                </div>
                                                <span>{order.customerName || 'Customer'}</span>
                                            </div>
                                        </td>

                                        <td className="admin-date-cell">
                                            {formatDate(order.createdAt)}
                                        </td>

                                        <td className="admin-amount-cell">
                                            {formatCurrency(order.totalAmount)}
                                        </td>

                                        <td>
                                            <span
                                                className={`admin-order-status ${String(
                                                    order.status || ''
                                                ).toLowerCase()}`}
                                            >
                                                {order.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="admin-empty-orders">
                        <ShoppingBag size={34} />
                        <h3>No orders yet</h3>
                        <p>Your recent orders will appear here.</p>
                    </div>
                )}
            </div>

            <div className="admin-dashboard-footer">
                <div>
                    <TrendingUp size={17} />
                    <span>Store performance overview</span>
                </div>
                <div>
                    <Clock size={15} />
                    <span>Data from your MADY Basket database</span>
                </div>
            </div>
        </div>
    );
}

export default AdminDashboard;
