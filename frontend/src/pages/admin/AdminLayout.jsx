
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    Warehouse,
    TicketPercent,
    Users,
    Store,
    LogOut,
    Menu,
    X
} from 'lucide-react';
import { useState } from 'react';
import { logout } from '../../features/auth/authSlice';

function AdminLayout() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    const navigation = [
        { name: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
        { name: 'Orders', path: '/admin/orders', icon: ShoppingBag },
        { name: 'Products', path: '/admin/products', icon: Package },
        { name: 'Inventory', path: '/admin/inventory', icon: Warehouse },
        { name: 'Coupons', path: '/admin/coupons', icon: TicketPercent },
        { name: 'Customers', path: '/admin/customers', icon: Users },
    ];

    return (
        <div className="admin-shell">
            {sidebarOpen && (
                <div
                    className="admin-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="admin-brand">
                    <div className="admin-brand-icon">
                        <Store size={23} />
                    </div>
                    <div>
                        <h2>MADY Basket</h2>
                        <span>ADMIN PANEL</span>
                    </div>
                    <button
                        className="admin-mobile-close"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <X size={21} />
                    </button>
                </div>

                <div className="admin-nav-label">MENU</div>

                <nav className="admin-navigation">
                    {navigation.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                end={item.end}
                                className={({ isActive }) =>
                                    `admin-nav-link ${isActive ? 'active' : ''}`
                                }
                                onClick={() => setSidebarOpen(false)}
                            >
                                <Icon size={19} />
                                <span>{item.name}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="admin-sidebar-bottom">
                    <div className="admin-profile">
                        <div className="admin-avatar">
                            {(user?.firstName || 'A').charAt(0).toUpperCase()}
                        </div>
                        <div className="admin-profile-info">
                            <strong>
                                {user?.firstName || 'Administrator'}
                            </strong>
                            <span>Administrator</span>
                        </div>
                    </div>

                    <button
                        className="admin-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={18} />
                        <span>Logout</span>
                    </button>

                    <button
                        className="admin-store-link"
                        onClick={() => navigate('/shop')}
                    >
                        <Store size={17} />
                        Back to Store
                    </button>
                </div>
            </aside>

            <main className="admin-main">
                <header className="admin-topbar">
                    <button
                        className="admin-mobile-menu"
                        onClick={() => setSidebarOpen(true)}
                    >
                        <Menu size={23} />
                    </button>

                    <div>
                        <span className="admin-topbar-label">MADY BASKET</span>
                        <h3>Administration</h3>
                    </div>

                    <div className="admin-topbar-user">
                        <div className="admin-avatar small">
                            {(user?.firstName || 'A').charAt(0).toUpperCase()}
                        </div>
                        <span>{user?.firstName || 'Admin'}</span>
                    </div>
                </header>

                <div className="admin-content">
                    <Outlet />
                </div>
            </main>

            <style>{`
                * { box-sizing: border-box; }

                .admin-shell {
                    min-height: 100vh;
                    background: #f6f8fb;
                    color: #172033;
                    font-family: Inter, Arial, sans-serif;
                }

                .admin-sidebar {
                    width: 255px;
                    position: fixed;
                    inset: 0 auto 0 0;
                    background: #fff;
                    border-right: 1px solid #e9edf3;
                    display: flex;
                    flex-direction: column;
                    padding: 25px 17px;
                    z-index: 100;
                }

                .admin-brand {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 0 5px 30px;
                    border-bottom: 1px solid #edf0f4;
                }

                .admin-brand-icon {
                    width: 43px;
                    height: 43px;
                    border-radius: 13px;
                    background: #e9f8ed;
                    color: #188b42;
                    display: grid;
                    place-items: center;
                }

                .admin-brand h2 {
                    margin: 0;
                    font-size: 18px;
                    font-weight: 800;
                    color: #172033;
                }

                .admin-brand span {
                    display: block;
                    margin-top: 4px;
                    font-size: 10px;
                    letter-spacing: 1.7px;
                    color: #8b95a5;
                    font-weight: 700;
                }

                .admin-nav-label {
                    font-size: 10px;
                    font-weight: 800;
                    letter-spacing: 1.5px;
                    color: #9aa3b1;
                    margin: 29px 10px 13px;
                }

                .admin-navigation {
                    display: flex;
                    flex-direction: column;
                    gap: 7px;
                }

                .admin-nav-link {
                    display: flex;
                    align-items: center;
                    gap: 13px;
                    padding: 13px 14px;
                    border-radius: 10px;
                    text-decoration: none;
                    color: #687386;
                    font-size: 14px;
                    font-weight: 600;
                    transition: .2s;
                }

                .admin-nav-link:hover {
                    background: #f3f8f4;
                    color: #16843e;
                }

                .admin-nav-link.active {
                    background: #eaf7ed;
                    color: #16843e;
                }

                .admin-sidebar-bottom {
                    margin-top: auto;
                    border-top: 1px solid #edf0f4;
                    padding-top: 18px;
                }

                .admin-profile {
                    display: flex;
                    align-items: center;
                    gap: 11px;
                    padding: 5px 4px 16px;
                }

                .admin-avatar {
                    width: 39px;
                    height: 39px;
                    flex-shrink: 0;
                    border-radius: 50%;
                    display: grid;
                    place-items: center;
                    background: #e6f5e9;
                    color: #16843e;
                    font-weight: 800;
                }

                .admin-avatar.small {
                    width: 35px;
                    height: 35px;
                }

                .admin-profile-info strong {
                    display: block;
                    font-size: 13px;
                }

                .admin-profile-info span {
                    display: block;
                    margin-top: 3px;
                    font-size: 11px;
                    color: #8b95a5;
                }

                .admin-logout, .admin-store-link {
                    width: 100%;
                    display: flex;
                    align-items: center;
                    gap: 11px;
                    padding: 11px;
                    background: transparent;
                    border: 0;
                    border-radius: 9px;
                    color: #697487;
                    cursor: pointer;
                    font-size: 13px;
                    font-weight: 600;
                    text-align: left;
                }

                .admin-logout:hover {
                    background: #fff0f0;
                    color: #d33d3d;
                }

                .admin-store-link:hover {
                    background: #f3f5f8;
                    color: #172033;
                }

                .admin-main {
                    margin-left: 255px;
                    min-height: 100vh;
                }

                .admin-topbar {
                    height: 79px;
                    background: #fff;
                    border-bottom: 1px solid #e9edf3;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 0 35px;
                }

                .admin-topbar-label {
                    color: #8b95a5;
                    font-size: 9px;
                    letter-spacing: 1.5px;
                    font-weight: 800;
                }

                .admin-topbar h3 {
                    margin: 3px 0 0;
                    font-size: 17px;
                }

                .admin-topbar-user {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    font-size: 13px;
                    font-weight: 700;
                }

                .admin-content {
                    padding: 32px 35px;
                    max-width: 1600px;
                    margin: auto;
                }

                .admin-mobile-menu, .admin-mobile-close, .admin-overlay {
                    display: none;
                }

                @media (max-width: 768px) {
                    .admin-sidebar {
                        transform: translateX(-100%);
                        transition: transform .25s ease;
                    }

                    .admin-sidebar.open {
                        transform: translateX(0);
                    }

                    .admin-main {
                        margin-left: 0;
                    }

                    .admin-topbar {
                        padding: 0 18px;
                    }

                    .admin-content {
                        padding: 23px 17px;
                    }

                    .admin-mobile-menu {
                        display: block;
                        background: none;
                        border: 0;
                        color: #172033;
                        cursor: pointer;
                        margin-right: 12px;
                    }

                    .admin-topbar {
                        justify-content: flex-start;
                    }

                    .admin-topbar-user {
                        margin-left: auto;
                    }

                    .admin-mobile-close {
                        display: block;
                        margin-left: auto;
                        background: none;
                        border: 0;
                        cursor: pointer;
                    }

                    .admin-overlay {
                        display: block;
                        position: fixed;
                        inset: 0;
                        background: rgba(15, 23, 42, .4);
                        z-index: 99;
                    }
                }
            `}</style>
        </div>
    );
}

export default AdminLayout;
