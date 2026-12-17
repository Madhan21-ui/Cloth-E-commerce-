
import { useEffect, useMemo, useState } from 'react';
import {
    Users,
    UserCheck,
    UserX,
    Search,
    RefreshCw,
    Mail,
    Phone,
    ShoppingBag,
    Wallet,
    CalendarDays,
    X,
    Eye,
    ChevronRight,
    UserRound,
    TrendingUp
} from 'lucide-react';
import api from '../../services/api';

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    }).format(Number(amount || 0));

const formatDate = (date) => {
    if (!date) return 'No orders yet';

    return new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
};

export default function AdminCustomers() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    const fetchCustomers = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/admin/customers');

            setCustomers(
                Array.isArray(response.data) ? response.data : []
            );
        } catch (err) {
            console.error('Failed to fetch customers:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load customers. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchCustomers();
    }, []);
    const stats = useMemo(() => {
        const active = customers.filter((customer) => customer.active).length;
        const inactive = customers.length - active;

        const revenue = customers.reduce(
            (sum, customer) =>
                sum + Number(customer.totalSpending || 0),
            0
        );

        const orders = customers.reduce(
            (sum, customer) =>
                sum + Number(customer.totalOrders || 0),
            0
        );

        return {
            total: customers.length,
            active,
            inactive,
            revenue,
            orders
        };
    }, [customers]);

    const filteredCustomers = useMemo(() => {
        const query = search.trim().toLowerCase();

        return customers.filter((customer) => {
            const name =
                `${customer.firstName || ''} ${customer.lastName || ''}`
                    .toLowerCase();

            const matchesSearch =
                !query ||
                name.includes(query) ||
                (customer.email || '').toLowerCase().includes(query) ||
                (customer.phone || '').toLowerCase().includes(query);

            const matchesStatus =
                statusFilter === 'ALL' ||
                (statusFilter === 'ACTIVE' && customer.active) ||
                (statusFilter === 'INACTIVE' && !customer.active);

            return matchesSearch && matchesStatus;
        });
    }, [customers, search, statusFilter]);

    return (
        <div className="customers-page">
            <style>{`
                .customers-page {
                    padding: 28px;
                    color: #172033;
                    font-family: inherit;
                    min-height: 100%;
                    background: #f7f8fc;
                }

                .customers-page * {
                    box-sizing: border-box;
                }

                .customers-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 16px;
                    margin-bottom: 26px;
                    flex-wrap: wrap;
                }

                .customers-heading h1 {
                    font-size: 27px;
                    font-weight: 800;
                    letter-spacing: -0.7px;
                    margin: 0;
                    color: #172033;
                }

                .customers-heading p {
                    margin: 7px 0 0;
                    color: #8490a5;
                    font-size: 13px;
                }

                .customers-refresh {
                    border: 1px solid #e5e9f2;
                    background: white;
                    color: #344054;
                    padding: 11px 16px;
                    border-radius: 11px;
                    font-weight: 650;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    cursor: pointer;
                    transition: .2s;
                }

                .customers-refresh:hover {
                    background: #f1f4fa;
                    border-color: #cbd5e1;
                }

                .customers-stats {
                    display: grid;
                    grid-template-columns: repeat(4, minmax(0, 1fr));
                    gap: 17px;
                    margin-bottom: 25px;
                }

                .customer-stat {
                    background: white;
                    border: 1px solid #edf0f5;
                    border-radius: 16px;
                    padding: 20px;
                    box-shadow: 0 3px 12px rgba(20, 32, 55, .025);
                    min-width: 0;
                }

                .customer-stat-top {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 19px;
                }

                .customer-stat-icon {
                    width: 43px;
                    height: 43px;
                    display: grid;
                    place-items: center;
                    border-radius: 13px;
                }

                .customer-stat-icon.purple {
                    background: #f0ebff;
                    color: #7752d5;
                }

                .customer-stat-icon.green {
                    background: #e8f8ef;
                    color: #1a9b5b;
                }

                .customer-stat-icon.orange {
                    background: #fff2e6;
                    color: #e58a37;
                }

                .customer-stat-icon.blue {
                    background: #e9f2ff;
                    color: #3478dc;
                }

                .customer-stat-label {
                    color: #8993a6;
                    font-size: 12px;
                    font-weight: 650;
                }

                .customer-stat-value {
                    font-size: 25px;
                    font-weight: 800;
                    color: #202b40;
                    letter-spacing: -.6px;
                    overflow-wrap: anywhere;
                }

                .customer-stat-note {
                    color: #98a1b2;
                    font-size: 11px;
                    margin-top: 6px;
                }

                .customers-panel {
                    background: white;
                    border: 1px solid #edf0f5;
                    border-radius: 17px;
                    overflow: hidden;
                    box-shadow: 0 3px 12px rgba(20, 32, 55, .025);
                }

                .customers-panel-header {
                    padding: 21px 22px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 15px;
                    flex-wrap: wrap;
                    border-bottom: 1px solid #edf0f5;
                }

                .customers-panel-title h2 {
                    font-size: 16px;
                    font-weight: 750;
                    margin: 0;
                    color: #202b40;
                }

                .customers-panel-title p {
                    font-size: 12px;
                    color: #98a1b2;
                    margin: 5px 0 0;
                }

                .customers-controls {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    flex-wrap: wrap;
                }

                .customer-search {
                    position: relative;
                    width: 255px;
                }

                .customer-search svg {
                    position: absolute;
                    left: 12px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #9aa4b5;
                }

                .customer-search input {
                    width: 100%;
                    height: 41px;
                    border: 1px solid #e7eaf0;
                    border-radius: 10px;
                    padding: 0 12px 0 37px;
                    outline: none;
                    font-size: 12px;
                    color: #344054;
                    background: #fff;
                }

                .customer-search input:focus {
                    border-color: #a78bfa;
                    box-shadow: 0 0 0 3px rgba(139, 92, 246, .08);
                }

                .customer-filter {
                    height: 41px;
                    border: 1px solid #e7eaf0;
                    border-radius: 10px;
                    background: white;
                    padding: 0 12px;
                    color: #475467;
                    outline: none;
                    font-size: 12px;
                    cursor: pointer;
                }

                .customers-table-wrap {
                    width: 100%;
                    overflow-x: auto;
                }

                .customers-table {
                    width: 100%;
                    border-collapse: collapse;
                    min-width: 850px;
                    text-align: left;
                }

                .customers-table th {
                    padding: 14px 20px;
                    background: #fafbfe;
                    color: #929bad;
                    font-size: 10px;
                    font-weight: 750;
                    text-transform: uppercase;
                    letter-spacing: .65px;
                    white-space: nowrap;
                }

                .customers-table td {
                    padding: 16px 20px;
                    border-top: 1px solid #f0f2f6;
                    color: #4b566b;
                    font-size: 12px;
                    white-space: nowrap;
                }

                .customers-table tbody tr {
                    transition: background .15s;
                }

                .customers-table tbody tr:hover {
                    background: #fafbff;
                }

                .customer-profile {
                    display: flex;
                    align-items: center;
                    gap: 11px;
                }

                .customer-avatar {
                    width: 39px;
                    height: 39px;
                    flex-shrink: 0;
                    display: grid;
                    place-items: center;
                    border-radius: 12px;
                    color: #7250c9;
                    background: #f0ebff;
                    font-size: 13px;
                    font-weight: 800;
                    text-transform: uppercase;
                }

                .customer-name {
                    font-weight: 750;
                    color: #263247;
                    font-size: 12px;
                }

                .customer-id {
                    font-size: 10px;
                    color: #a0a8b7;
                    margin-top: 4px;
                }

                .customer-contact {
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                }

                .customer-contact span:first-child {
                    color: #455168;
                }

                .customer-contact span:last-child {
                    color: #9aa3b2;
                    font-size: 11px;
                }

                .customer-status {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    border-radius: 30px;
                    padding: 6px 10px;
                    font-size: 10px;
                    font-weight: 750;
                }

                .customer-status.active {
                    color: #16834c;
                    background: #eaf8f0;
                }

                .customer-status.inactive {
                    color: #c04a4a;
                    background: #fff0f0;
                }

                .customer-status-dot {
                    height: 6px;
                    width: 6px;
                    border-radius: 50%;
                    background: currentColor;
                }

                .customer-orders {
                    font-weight: 750;
                    color: #344054;
                }

                .customer-spending {
                    color: #202b40;
                    font-weight: 750;
                }

                .customer-view-btn {
                    width: 33px;
                    height: 33px;
                    display: grid;
                    place-items: center;
                    border: 1px solid #e8eaf0;
                    border-radius: 9px;
                    background: white;
                    color: #667085;
                    cursor: pointer;
                    transition: .2s;
                }

                .customer-view-btn:hover {
                    background: #f0ebff;
                    color: #7651d0;
                    border-color: #ddd2ff;
                }

                .customers-empty {
                    text-align: center;
                    padding: 55px 20px;
                    color: #98a1b2;
                }

                .customers-empty svg {
                    margin-bottom: 12px;
                    color: #b6bdca;
                }

                .customers-empty h3 {
                    color: #344054;
                    font-size: 15px;
                    margin: 0 0 6px;
                }

                .customers-empty p {
                    font-size: 12px;
                    margin: 0;
                }

                .customers-error {
                    margin: 20px;
                    padding: 14px;
                    border-radius: 10px;
                    background: #fff1f1;
                    color: #c03939;
                    font-size: 13px;
                }

                .customers-loading {
                    padding: 55px 20px;
                    text-align: center;
                    color: #8a94a6;
                    font-size: 13px;
                }

                .customer-modal-overlay {
                    position: fixed;
                    inset: 0;
                    z-index: 1000;
                    background: rgba(15, 23, 42, .48);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 18px;
                    backdrop-filter: blur(3px);
                }

                .customer-modal {
                    width: 100%;
                    max-width: 480px;
                    max-height: 90vh;
                    overflow-y: auto;
                    border-radius: 19px;
                    background: white;
                    box-shadow: 0 20px 60px rgba(0, 0, 0, .17);
                }

                .customer-modal-header {
                    padding: 22px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 1px solid #edf0f5;
                }

                .customer-modal-header h2 {
                    font-size: 17px;
                    margin: 0;
                    color: #202b40;
                }

                .customer-modal-close {
                    width: 33px;
                    height: 33px;
                    border: 0;
                    border-radius: 9px;
                    background: #f3f4f7;
                    color: #667085;
                    display: grid;
                    place-items: center;
                    cursor: pointer;
                }

                .customer-modal-profile {
                    text-align: center;
                    padding: 25px 20px;
                }

                .customer-modal-avatar {
                    width: 65px;
                    height: 65px;
                    display: grid;
                    place-items: center;
                    margin: 0 auto 12px;
                    border-radius: 19px;
                    background: #f0ebff;
                    color: #7250c9;
                    font-size: 21px;
                    font-weight: 800;
                }

                .customer-modal-profile h3 {
                    margin: 0;
                    color: #202b40;
                    font-size: 17px;
                }

                .customer-modal-profile p {
                    margin: 6px 0 12px;
                    color: #929bad;
                    font-size: 12px;
                }

                .customer-modal-stats {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 12px;
                    padding: 0 20px 20px;
                }

                .customer-modal-stat {
                    background: #f8f9fc;
                    border-radius: 12px;
                    padding: 15px;
                }

                .customer-modal-stat span {
                    display: block;
                    font-size: 11px;
                    color: #98a1b2;
                    margin-bottom: 7px;
                }

                .customer-modal-stat strong {
                    font-size: 16px;
                    color: #273349;
                }

                .customer-modal-details {
                    padding: 0 20px 22px;
                }

                .customer-detail-row {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 13px 0;
                    border-top: 1px solid #f0f2f6;
                    color: #7b879b;
                }

                .customer-detail-row svg {
                    color: #8a6bd1;
                    flex-shrink: 0;
                }

                .customer-detail-row div {
                    min-width: 0;
                }

                .customer-detail-row span {
                    display: block;
                    font-size: 10px;
                    color: #9aa3b2;
                    margin-bottom: 4px;
                }

                .customer-detail-row strong {
                    font-size: 12px;
                    color: #344054;
                    overflow-wrap: anywhere;
                }

                @media (max-width: 1100px) {
                    .customers-stats {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }

                @media (max-width: 650px) {
                    .customers-page {
                        padding: 17px;
                    }

                    .customers-heading h1 {
                        font-size: 23px;
                    }

                    .customers-stats {
                        gap: 10px;
                    }

                    .customer-stat {
                        padding: 14px;
                    }

                    .customer-stat-value {
                        font-size: 20px;
                    }

                    .customers-panel-header {
                        padding: 17px;
                    }

                    .customers-controls {
                        width: 100%;
                    }

                    .customer-search {
                        width: 100%;
                        flex: 1;
                    }

                    .customer-filter {
                        flex: 1;
                    }
                }
            `}</style>

            <div className="customers-header">
                <div className="customers-heading">
                    <h1>Customers</h1>
                    <p>Manage your customers and monitor their shopping activity.</p>
                </div>

                <button
                    className="customers-refresh"
                    onClick={fetchCustomers}
                    disabled={loading}
                >
                    <RefreshCw size={15} />
                    Refresh
                </button>
            </div>

            <div className="customers-stats">
                <div className="customer-stat">
                    <div className="customer-stat-top">
                        <div className="customer-stat-icon purple">
                            <Users size={21} />
                        </div>
                        <span className="customer-stat-label">CUSTOMERS</span>
                    </div>
                    <div className="customer-stat-value">{stats.total}</div>
                    <div className="customer-stat-note">Registered customer accounts</div>
                </div>

                <div className="customer-stat">
                    <div className="customer-stat-top">
                        <div className="customer-stat-icon green">
                            <UserCheck size={21} />
                        </div>
                        <span className="customer-stat-label">ACTIVE</span>
                    </div>
                    <div className="customer-stat-value">{stats.active}</div>
                    <div className="customer-stat-note">Currently active accounts</div>
                </div>

                <div className="customer-stat">
                    <div className="customer-stat-top">
                        <div className="customer-stat-icon orange">
                            <ShoppingBag size={21} />
                        </div>
                        <span className="customer-stat-label">TOTAL ORDERS</span>
                    </div>
                    <div className="customer-stat-value">{stats.orders}</div>
                    <div className="customer-stat-note">Orders across all customers</div>
                </div>

                <div className="customer-stat">
                    <div className="customer-stat-top">
                        <div className="customer-stat-icon blue">
                            <Wallet size={21} />
                        </div>
                        <span className="customer-stat-label">CUSTOMER SPENDING</span>
                    </div>
                    <div className="customer-stat-value">
                        {formatCurrency(stats.revenue)}
                    </div>
                    <div className="customer-stat-note">Excluding cancelled orders</div>
                </div>
            </div>

            <div className="customers-panel">
                <div className="customers-panel-header">
                    <div className="customers-panel-title">
                        <h2>All Customers</h2>
                        <p>{filteredCustomers.length} customers found</p>
                    </div>

                    <div className="customers-controls">
                        <div className="customer-search">
                            <Search size={16} />
                            <input
                                type="text"
                                placeholder="Search name, email or phone..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <select
                            className="customer-filter"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="ALL">All Status</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                        </select>
                    </div>
                </div>

                {error && (
                    <div className="customers-error">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="customers-loading">
                        <RefreshCw size={20} />
                        <p>Loading customers...</p>
                    </div>
                ) : filteredCustomers.length === 0 ? (
                    <div className="customers-empty">
                        <Users size={35} />
                        <h3>No customers found</h3>
                        <p>Try changing your search or status filter.</p>
                    </div>
                ) : (
                    <div className="customers-table-wrap">
                        <table className="customers-table">
                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Contact</th>
                                    <th>Joined Date</th>
                                    <th>Orders</th>
                                    <th>Total Spending</th>
                                    <th>Status</th>
                                    <th>Details</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCustomers.map((customer) => {
                                    const initials =
                                        `${customer.firstName?.[0] || ''}${customer.lastName?.[0] || ''}`;

                                    return (
                                        <tr key={customer.id}>
                                            <td>
                                                <div className="customer-profile">
                                                    <div className="customer-avatar">
                                                        {initials || 'C'}
                                                    </div>
                                                    <div>
                                                        <div className="customer-name">
                                                            {customer.firstName} {customer.lastName}
                                                        </div>
                                                        <div className="customer-id">
                                                            ID: #{customer.id}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="customer-contact">
                                                    <span>{customer.email}</span>
                                                    <span>{customer.phone || 'No phone number'}</span>
                                                </div>
                                            </td>

                                            <td>{formatDate(customer.createdAt)}</td>

                                            <td>
                                                <span className="customer-orders">
                                                    {customer.totalOrders || 0}
                                                </span>
                                            </td>

                                            <td>
                                                <span className="customer-spending">
                                                    {formatCurrency(customer.totalSpending)}
                                                </span>
                                            </td>

                                            <td>
                                                <span className={`customer-status ${customer.active ? 'active' : 'inactive'}`}>
                                                    <span className="customer-status-dot" />
                                                    {customer.active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>

                                            <td>
                                                <button
                                                    className="customer-view-btn"
                                                    title="View customer details"
                                                    onClick={() => setSelectedCustomer(customer)}
                                                >
                                                    <Eye size={15} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {selectedCustomer && (
                <div
                    className="customer-modal-overlay"
                    onClick={() => setSelectedCustomer(null)}
                >
                    <div
                        className="customer-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="customer-modal-header">
                            <h2>Customer Details</h2>
                            <button
                                className="customer-modal-close"
                                onClick={() => setSelectedCustomer(null)}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="customer-modal-profile">
                            <div className="customer-modal-avatar">
                                {selectedCustomer.firstName?.[0] || 'C'}
                                {selectedCustomer.lastName?.[0] || ''}
                            </div>

                            <h3>
                                {selectedCustomer.firstName} {selectedCustomer.lastName}
                            </h3>

                            <p>Customer ID: #{selectedCustomer.id}</p>

                            <span className={`customer-status ${selectedCustomer.active ? 'active' : 'inactive'}`}>
                                <span className="customer-status-dot" />
                                {selectedCustomer.active ? 'Active Account' : 'Inactive Account'}
                            </span>
                        </div>

                        <div className="customer-modal-stats">
                            <div className="customer-modal-stat">
                                <span>Total Orders</span>
                                <strong>{selectedCustomer.totalOrders || 0}</strong>
                            </div>

                            <div className="customer-modal-stat">
                                <span>Total Spending</span>
                                <strong>{formatCurrency(selectedCustomer.totalSpending)}</strong>
                            </div>
                        </div>

                        <div className="customer-modal-details">
                            <div className="customer-detail-row">
                                <Mail size={17} />
                                <div>
                                    <span>Email Address</span>
                                    <strong>{selectedCustomer.email}</strong>
                                </div>
                            </div>

                            <div className="customer-detail-row">
                                <Phone size={17} />
                                <div>
                                    <span>Phone Number</span>
                                    <strong>{selectedCustomer.phone || 'Not provided'}</strong>
                                </div>
                            </div>

                            <div className="customer-detail-row">
                                <CalendarDays size={17} />
                                <div>
                                    <span>Registration Date</span>
                                    <strong>{formatDate(selectedCustomer.createdAt)}</strong>
                                </div>
                            </div>

                            <div className="customer-detail-row">
                                <TrendingUp size={17} />
                                <div>
                                    <span>Last Order</span>
                                    <strong>{formatDate(selectedCustomer.lastOrderDate)}</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
