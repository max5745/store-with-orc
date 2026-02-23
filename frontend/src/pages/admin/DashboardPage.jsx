import React, { useEffect, useState } from 'react';
import { Package, ShoppingBag, AlertTriangle, TrendingUp, ArrowUp, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getProducts, getOrders, getLowStockProducts } from '../../api';
import ProductImage from '../../components/ProductImage';
import './DashboardPage.css';

const StatCard = ({ icon, label, value, color, sub }) => (
    <div className="stat-card card">
        <div className="stat-card-icon" style={{ background: color }}>
            {icon}
        </div>
        <div className="stat-card-info">
            <p className="stat-card-label">{label}</p>
            <p className="stat-card-value">{value}</p>
            {sub && <p className="stat-card-sub">{sub}</p>}
        </div>
    </div>
);

const DashboardPage = () => {
    const [stats, setStats] = useState({ products: 0, orders: 0, lowStock: 0, pending: 0 });
    const [lowStockItems, setLowStockItems] = useState([]);
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetch = async () => {
            try {
                const [prodRes, ordersRes, lowRes] = await Promise.allSettled([
                    getProducts(), getOrders(), getLowStockProducts()
                ]);
                const products = prodRes.status === 'fulfilled' ? prodRes.value.data.data || [] : [];
                const orders = ordersRes.status === 'fulfilled' ? ordersRes.value.data.data || [] : [];
                const low = lowRes.status === 'fulfilled' ? lowRes.value.data.data || [] : [];
                setStats({
                    products: products.length,
                    orders: orders.length,
                    lowStock: low.length,
                    pending: orders.filter(o => o.status === 'pending').length,
                });
                setLowStockItems(low.slice(0, 5));
                setRecentOrders(orders.slice(0, 5));
            } catch { }
            finally { setLoading(false); }
        };
        fetch();
    }, []);

    const getStatusBadge = (status) => {
        const map = { pending: 'badge-orange', processing: 'badge-cyan', completed: 'badge-green', cancelled: 'badge-red' };
        return `badge ${map[status] || 'badge-gray'}`;
    };

    return (
        <div>
            <div className="admin-page-header">
                <div>
                    <h1 className="admin-page-title">Dashboard</h1>
                    <p className="admin-page-subtitle">ภาพรวมร้านค้า Chambot</p>
                </div>
            </div>

            {/* Stats */}
            <div className="stats-grid">
                <StatCard icon={<Package size={22} />} label="สินค้าทั้งหมด" value={stats.products} color="rgba(16,185,129,0.15)" sub="รายการในระบบ" />
                <StatCard icon={<ShoppingBag size={22} />} label="คำสั่งซื้อ" value={stats.orders} color="rgba(6,182,212,0.15)" sub="ทั้งหมด" />
                <StatCard icon={<AlertTriangle size={22} />} label="สต็อกต่ำ" value={stats.lowStock} color="rgba(245,158,11,0.15)" sub="ต้องเติม" />
                <StatCard icon={<TrendingUp size={22} />} label="รอดำเนินการ" value={stats.pending} color="rgba(99,102,241,0.15)" sub="คำสั่งซื้อ pending" />
            </div>

            <div className="dashboard-grid">
                {/* Low Stock */}
                <div className="card dashboard-card">
                    <div className="dashboard-card-header">
                        <h3><AlertTriangle size={16} style={{ color: 'var(--warning)' }} /> สินค้าสต็อกต่ำ</h3>
                        <Link to="/admin/stock" className="view-all-link"> จัดการทั้งหมด <ChevronRight size={14} /></Link>
                    </div>
                    {loading ? <div style={{ padding: 20 }}><div className="skeleton" style={{ height: 120, borderRadius: 8 }} /></div> : lowStockItems.length === 0 ? (
                        <p style={{ padding: '20px', color: 'var(--text-muted)', fontSize: 14 }}>ไม่มีสินค้าสต็อกต่ำ 🎉</p>
                    ) : (
                        <table className="data-table">
                            <thead><tr><th>รูป</th><th>สินค้า</th><th>SKU</th><th>สต็อก</th></tr></thead>
                            <tbody>
                                {lowStockItems.map(i => (
                                    <tr key={i.variant_id}>
                                        <td>
                                            <div style={{ width: 32, height: 32, borderRadius: 4, overflow: 'hidden' }}>
                                                <ProductImage src={i.image_url} alt={i.product_name} size={14} />
                                            </div>
                                        </td>
                                        <td>{i.product_name}</td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{i.sku}</td>
                                        <td><span className="badge badge-orange">{i.stock_quantity}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Recent Orders */}
                <div className="card dashboard-card">
                    <div className="dashboard-card-header">
                        <h3><ShoppingBag size={16} style={{ color: 'var(--cyan)' }} /> คำสั่งซื้อล่าสุด</h3>
                    </div>
                    {loading ? <div style={{ padding: 20 }}><div className="skeleton" style={{ height: 120, borderRadius: 8 }} /></div> : recentOrders.length === 0 ? (
                        <p style={{ padding: '20px', color: 'var(--text-muted)', fontSize: 14 }}>ยังไม่มีคำสั่งซื้อ</p>
                    ) : (
                        <table className="data-table">
                            <thead><tr><th>Order ID</th><th>ยอด</th><th>สถานะ</th></tr></thead>
                            <tbody>
                                {recentOrders.map(o => (
                                    <tr key={o.order_id}>
                                        <td>#{o.order_id}</td>
                                        <td style={{ color: 'var(--accent)' }}>
                                            {new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(o.total_amount || 0)}
                                        </td>
                                        <td><span className={getStatusBadge(o.status)}>{o.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
