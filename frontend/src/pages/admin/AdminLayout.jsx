import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { LayoutDashboard, Package, Tag, ShoppingBag, Home, LogOut, Zap, ScanLine, Layers } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getLowStockProducts } from '../../api';
import './AdminLayout.css';

const AdminLayout = () => {
    const { user, isAdmin, logout } = useAuth();
    const [lowStockCount, setLowStockCount] = useState(0);

    useEffect(() => {
        const fetchLowStock = async () => {
            try {
                const res = await getLowStockProducts();
                setLowStockCount(res.data.data?.length || 0);
            } catch (err) {
                console.error("Failed to fetch low stock count:", err);
            }
        };
        if (isAdmin) {
            fetchLowStock();
            const interval = setInterval(fetchLowStock, 60000); // Refresh every minute
            return () => clearInterval(interval);
        }
    }, [isAdmin]);

    if (!isAdmin) return <Navigate to="/login" replace />;

    const navItems = [
        { to: '/admin/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
        { to: '/admin/products', icon: <Package size={18} />, label: 'สินค้า' },
        {
            to: '/admin/stock',
            icon: <Layers size={18} />,
            label: 'จัดการสต็อก',
            badge: lowStockCount > 0 ? lowStockCount : null
        },
        { to: '/admin/categories', icon: <Tag size={18} />, label: 'หมวดหมู่' },
        { to: '/admin/orders', icon: <ShoppingBag size={18} />, label: 'คำสั่งซื้อ' },
        { to: '/admin/ocr', icon: <ScanLine size={18} />, label: 'OCR นำเข้า' },
    ];

    return (
        <div className="admin-layout">
            {/* Sidebar */}
            <aside className="admin-sidebar">
                <div className="admin-sidebar-logo">
                    <div className="logo-icon"><Zap size={16} fill="currentColor" /></div>
                    <span>Chambot</span>
                    <span className="admin-badge">Admin</span>
                </div>

                <nav className="admin-nav">
                    {navItems.map(item => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
                        >
                            <div className="admin-nav-icon-wrap">
                                {item.icon}
                                {item.badge && <span className="nav-badge-dot">{item.badge}</span>}
                            </div>
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="admin-sidebar-footer">
                    <div className="admin-user">
                        <div className="admin-user-avatar">{user?.phone?.slice(-2)}</div>
                        <div className="admin-user-info">
                            <p className="admin-user-name">{user?.phone}</p>
                            <p className="admin-user-role">ผู้ดูแลระบบ</p>
                        </div>
                    </div>
                    <div className="admin-sidebar-actions">
                        <NavLink to="/" className="sidebar-action-btn" title="กลับหน้าร้าน">
                            <Home size={16} />
                        </NavLink>
                        <button className="sidebar-action-btn danger" onClick={logout} title="ออกจากระบบ">
                            <LogOut size={16} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="admin-main">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminLayout;
