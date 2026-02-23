import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Search, X, Upload, RotateCcw } from 'lucide-react';
import { getProducts, getCategories, createProduct, updateProduct, deleteProduct, uploadImage, getImageUrl } from '../../api';
import ProductImage from '../../components/ProductImage';
import toast from 'react-hot-toast';
import './ProductsPage.css';

const formatPrice = (p) =>
    new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(p);

const emptyVariant = () => ({ sku: '', price: '', stock_quantity: 0, unit: '', image_url: '', low_stock_threshold: 5 });
const emptyProduct = () => ({ name: '', description: '', category_id: '', is_active: true, variants: [emptyVariant()] });

const ProductsPage = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editData, setEditData] = useState(null);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState(emptyProduct());

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [pr, cr] = await Promise.all([getProducts(), getCategories()]);
            setProducts(pr.data.data || []);
            setCategories(cr.data.data || []);
        } catch { }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchAll(); }, []);

    const openAdd = () => { setForm(emptyProduct()); setEditData(null); setModalOpen(true); };
    const openEdit = (p) => {
        setForm({ name: p.product_name, description: p.description || '', category_id: p.category_id || '', is_active: p.is_active, variants: [] });
        setEditData(p);
        // fetch full product with variants
        import('../../api').then(api => api.getProductById(p.product_id)).then(r => {
            const prod = r.data.data;
            setForm(f => ({ ...f, variants: prod.variants?.length ? prod.variants : [emptyVariant()] }));
        });
        setModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('ต้องการลบสินค้านี้?')) return;
        try {
            await deleteProduct(id);
            toast.success('ลบสินค้าสำเร็จ');
            fetchAll();
        } catch { toast.error('เกิดข้อผิดพลาด'); }
    };

    const handleImageUpload = async (e, varIdx) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
            const res = await uploadImage(file);
            const url = res.data.url || res.data.path || '';
            setForm(f => ({ ...f, variants: f.variants.map((v, i) => i === varIdx ? { ...v, image_url: url } : v) }));
            toast.success('อัปโหลดรูปสำเร็จ');
        } catch { toast.error('อัปโหลดล้มเหลว'); }
    };

    const handleVarChange = (idx, key, val) =>
        setForm(f => ({ ...f, variants: f.variants.map((v, i) => i === idx ? { ...v, [key]: val } : v) }));
    const addVariant = () => setForm(f => ({ ...f, variants: [...f.variants, emptyVariant()] }));
    const removeVariant = (idx) => setForm(f => ({ ...f, variants: f.variants.filter((_, i) => i !== idx) }));

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = { ...form, category_id: form.category_id ? Number(form.category_id) : null };
            if (editData) {
                await updateProduct(editData.product_id, payload);
                toast.success('แก้ไขสินค้าสำเร็จ');
            } else {
                await createProduct(payload);
                toast.success('เพิ่มสินค้าสำเร็จ');
            }
            setModalOpen(false);
            fetchAll();
        } catch { toast.error('เกิดข้อผิดพลาด กรุณาลองใหม่'); }
        finally { setSaving(false); }
    };

    const filtered = products.filter(p =>
        (p.product_name || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <div className="admin-page-header">
                <div>
                    <h1 className="admin-page-title">สินค้าทั้งหมด</h1>
                    <p className="admin-page-subtitle">{products.length} รายการ</p>
                </div>
                <div className="products-actions">
                    <div className="admin-search-wrap">
                        <Search size={14} />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="ค้นหาสินค้า..." className="admin-search-input" />
                    </div>
                    <button className="btn btn-secondary btn-sm" onClick={fetchAll}><RotateCcw size={14} /></button>
                    <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> เพิ่มสินค้า</button>
                </div>
            </div>

            <div className="card" style={{ overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: 24 }}>
                        {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 48, borderRadius: 8, marginBottom: 8 }} />)}
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>รูป</th><th>ชื่อสินค้า</th><th>หมวดหมู่</th><th>ราคา</th><th>สต็อก</th><th>สถานะ</th><th>จัดการ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(p => (
                                <tr key={p.product_id}>
                                    <td>
                                        <div className="product-thumb">
                                            <ProductImage src={p.image_url} alt={p.product_name} />
                                        </div>
                                    </td>
                                    <td style={{ fontWeight: 600 }}>{p.product_name}</td>
                                    <td><span className="badge badge-cyan">{p.category_name || '—'}</span></td>
                                    <td style={{ color: 'var(--accent)' }}>
                                        {p.min_price ? formatPrice(p.min_price) : '—'}
                                        {p.max_price && p.max_price !== p.min_price ? ` – ${formatPrice(p.max_price)}` : ''}
                                    </td>
                                    <td>{p.total_stock ?? 0}</td>
                                    <td>
                                        <span className={`badge ${p.is_active ? 'badge-green' : 'badge-gray'}`}>
                                            {p.is_active ? 'ใช้งาน' : 'ปิด'}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: 6 }}>
                                            <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>
                                                <Pencil size={13} />
                                            </button>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.product_id)}>
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && (
                                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>
                                    ไม่พบสินค้า
                                </td></tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal */}
            {modalOpen && (
                <div className="modal-overlay" onClick={() => setModalOpen(false)}>
                    <div className="modal-box" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editData ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่'}</h2>
                            <button className="modal-close" onClick={() => setModalOpen(false)}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleSave} className="modal-body">
                            {/* Base Info */}
                            <div className="form-row">
                                <div className="input-group">
                                    <label className="input-label">ชื่อสินค้า *</label>
                                    <input className="input-field" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="ชื่อสินค้า" />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">หมวดหมู่</label>
                                    <select className="input-field" value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}>
                                        <option value="">-- ไม่ระบุ --</option>
                                        {categories.map(c => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="input-label">คำอธิบาย</label>
                                <textarea className="input-field" rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="รายละเอียดสินค้า" />
                            </div>
                            <div className="input-group">
                                <label className="input-label">สถานะ</label>
                                <select className="input-field" value={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.value === 'true' }))}>
                                    <option value="true">ใช้งาน</option>
                                    <option value="false">ปิด</option>
                                </select>
                            </div>

                            {/* Variants */}
                            <div className="variants-section">
                                <div className="variants-header">
                                    <h4>Variants / ตัวเลือก</h4>
                                    <button type="button" className="btn btn-outline btn-sm" onClick={addVariant}><Plus size={13} /> เพิ่ม</button>
                                </div>
                                {form.variants.map((v, i) => (
                                    <div key={i} className="variant-form-card">
                                        <div className="variant-form-header">
                                            <span>Variant {i + 1}</span>
                                            {form.variants.length > 1 && (
                                                <button type="button" className="remove-btn" onClick={() => removeVariant(i)}><Trash2 size={14} /></button>
                                            )}
                                        </div>
                                        <div className="variant-form-grid">
                                            <div className="input-group">
                                                <label className="input-label">SKU</label>
                                                <input className="input-field" value={v.sku} onChange={e => handleVarChange(i, 'sku', e.target.value)} placeholder="SKU-001" />
                                            </div>
                                            <div className="input-group">
                                                <label className="input-label">ราคา (บาท) *</label>
                                                <input type="number" className="input-field" value={v.price} onChange={e => handleVarChange(i, 'price', e.target.value)} required placeholder="0.00" />
                                            </div>
                                            <div className="input-group">
                                                <label className="input-label">สต็อก</label>
                                                <input type="number" className="input-field" value={v.stock_quantity} onChange={e => handleVarChange(i, 'stock_quantity', Number(e.target.value))} />
                                            </div>
                                            <div className="input-group">
                                                <label className="input-label">หน่วย</label>
                                                <input className="input-field" value={v.unit} onChange={e => handleVarChange(i, 'unit', e.target.value)} placeholder="ชิ้น / kg / กล่อง" />
                                            </div>
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">รูปภาพ</label>
                                            <div className="image-upload-row">
                                                <input className="input-field" value={v.image_url} onChange={e => handleVarChange(i, 'image_url', e.target.value)} placeholder="URL รูปภาพ" style={{ flex: 1 }} />
                                                <label className="btn btn-secondary btn-sm upload-label">
                                                    <Upload size={13} /> อัปโหลด
                                                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleImageUpload(e, i)} />
                                                </label>
                                            </div>
                                            {v.image_url && <img src={getImageUrl(v.image_url)} alt="preview" className="image-preview" />}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>ยกเลิก</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>
                                    {saving ? <div className="spinner" style={{ width: 16, height: 16 }} /> : (editData ? 'บันทึก' : 'เพิ่มสินค้า')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductsPage;
