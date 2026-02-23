import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, ChevronDown } from 'lucide-react';
import { getOrders, updateOrder } from '../../api';
import toast from 'react-hot-toast';

const formatPrice = (p) =>
    new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(p || 0);

const STATUS_OPTIONS = ['pending', 'processing', 'completed', 'cancelled'];
const PAYMENT_OPTIONS = ['unpaid', 'paid', 'refunded'];
const SHIPMENT_OPTIONS = ['preparing', 'shipped', 'delivered'];

const getOrderBadge = (s) => {
    const map = { pending: 'badge-orange', processing: 'badge-cyan', completed: 'badge-green', cancelled: 'badge-red' };
    return `badge ${map[s] || 'badge-gray'}`;
};
const getPayBadge = (s) => {
    const map = { paid: 'badge-green', unpaid: 'badge-orange', refunded: 'badge-red' };
    return `badge ${map[s] || 'badge-gray'}`;
};

const OrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [expandedId, setExpandedId] = useState(null);
    const [updating, setUpdating] = useState({});

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const params = {};
            if (statusFilter) params.status = statusFilter;
            if (search) params.search = search;
            const res = await getOrders(params);
            setOrders(res.data.data || []);
        } catch { }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchOrders(); }, [statusFilter]);

    const handleUpdate = async (id, payload) => {
        setUpdating(u => ({ ...u, [id]: true }));
        try {
            await updateOrder(id, payload);
            toast.success('อัปเดตสำเร็จ');
            fetchOrders();
        } catch { toast.error('เกิดข้อผิดพลาด'); }
        finally { setUpdating(u => ({ ...u, [id]: false })); }
    };

    const filtered = orders.filter(o =>
        String(o.order_id).includes(search) || (o.tracking_number || '').includes(search)
    );

    return (
        <div>
            <div className="admin-page-header">
                <div>
                    <h1 className="admin-page-title">คำสั่งซื้อ</h1>
                    <p className="admin-page-subtitle">{orders.length} รายการ</p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <div className="admin-search-wrap">
                        <Search size={14} />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Order ID / tracking..." className="admin-search-input" />
                    </div>
                    <select className="input-field" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                        <option value="">ทุกสถานะ</option>
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button className="btn btn-secondary btn-sm" onClick={fetchOrders}><RefreshCw size={14} /></button>
                </div>
            </div>

            <div className="card" style={{ overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: 24 }}>
                        {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 52, borderRadius: 8, marginBottom: 8 }} />)}
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>ยอดรวม</th>
                                <th>สถานะ</th>
                                <th>ชำระเงิน</th>
                                <th>จัดส่ง</th>
                                <th>วันที่</th>
                                <th>จัดการ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(o => (
                                <React.Fragment key={o.order_id}>
                                    <tr>
                                        <td style={{ fontWeight: 700 }}>#{o.order_id}</td>
                                        <td style={{ color: 'var(--accent)', fontWeight: 600 }}>{formatPrice(o.total_amount)}</td>
                                        <td><span className={getOrderBadge(o.status)}>{o.status}</span></td>
                                        <td><span className={getPayBadge(o.payment_status)}>{o.payment_status}</span></td>
                                        <td>
                                            <span className={`badge ${o.shipment_status === 'delivered' ? 'badge-green' : o.shipment_status === 'shipped' ? 'badge-cyan' : 'badge-gray'}`}>
                                                {o.shipment_status || 'preparing'}
                                            </span>
                                        </td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                                            {o.created_at ? new Date(o.created_at).toLocaleDateString('th-TH') : '—'}
                                        </td>
                                        <td>
                                            <button
                                                className="btn btn-secondary btn-sm"
                                                onClick={() => setExpandedId(expandedId === o.order_id ? null : o.order_id)}
                                            >
                                                {expandedId === o.order_id ? 'ย่อ' : 'แก้ไข'}
                                                <ChevronDown size={12} style={{ transform: expandedId === o.order_id ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                                            </button>
                                        </td>
                                    </tr>
                                    {expandedId === o.order_id && (
                                        <tr>
                                            <td colSpan={7} style={{ padding: 0 }}>
                                                <div className="order-edit-panel">
                                                    <div className="order-edit-grid">
                                                        <div className="input-group">
                                                            <label className="input-label">สถานะคำสั่งซื้อ</label>
                                                            <select className="input-field" defaultValue={o.status}
                                                                onChange={e => handleUpdate(o.order_id, { status: e.target.value })}>
                                                                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                                            </select>
                                                        </div>
                                                        <div className="input-group">
                                                            <label className="input-label">สถานะชำระเงิน</label>
                                                            <select className="input-field" defaultValue={o.payment_status}
                                                                onChange={e => handleUpdate(o.order_id, { payment_status: e.target.value })}>
                                                                {PAYMENT_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                                            </select>
                                                        </div>
                                                        <div className="input-group">
                                                            <label className="input-label">สถานะจัดส่ง</label>
                                                            <select className="input-field" defaultValue={o.shipment_status || 'preparing'}
                                                                onChange={e => handleUpdate(o.order_id, { shipment_status: e.target.value })}>
                                                                {SHIPMENT_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                                            </select>
                                                        </div>
                                                        <div className="input-group">
                                                            <label className="input-label">เลข Tracking</label>
                                                            <div style={{ display: 'flex', gap: 8 }}>
                                                                <input className="input-field" defaultValue={o.tracking_number || ''}
                                                                    placeholder="Tracking number" id={`tracking-${o.order_id}`} />
                                                                <button className="btn btn-primary btn-sm"
                                                                    onClick={() => handleUpdate(o.order_id, { tracking_number: document.getElementById(`tracking-${o.order_id}`).value })}
                                                                >บันทึก</button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {updating[o.order_id] && <div style={{ display: 'flex', justifyContent: 'center', padding: 10 }}><div className="spinner" /></div>}
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                            {filtered.length === 0 && (
                                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>ไม่พบคำสั่งซื้อ</td></tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default OrdersPage;
