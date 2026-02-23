import axios from 'axios';

export const BACKEND_URL = 'http://localhost:5000';

// Convert relative path to full URL for images stored on the backend
export const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `${BACKEND_URL}${path.startsWith('/') ? '' : '/'}${path}`;
};

const API = axios.create({
    baseURL: `${BACKEND_URL}/api`,
    timeout: 10000,
});

// ─── Products ───────────────────────────────────────────
export const getProducts = (params = {}) => API.get('/products', { params });
export const getProductById = (id) => API.get(`/products/${id}`);
export const createProduct = (data) => API.post('/products', data);
export const updateProduct = (id, data) => API.put(`/products/${id}`, data);
export const deleteProduct = (id) => API.delete(`/products/${id}`);
export const getLowStockProducts = () => API.get('/products/alerts/low-stock');
export const getAllVariants = () => API.get('/products/variants');
export const adjustStock = (variantId, delta) => API.patch(`/products/variants/${variantId}/stock`, { delta });

// ─── Categories ─────────────────────────────────────────
export const getCategories = () => API.get('/categories');
export const createCategory = (data) => API.post('/categories', data);
export const updateCategory = (id, data) => API.put(`/categories/${id}`, data);
export const deleteCategory = (id) => API.delete(`/categories/${id}`);

// ─── Orders ─────────────────────────────────────────────
export const getOrders = (params = {}) => API.get('/orders', { params });
export const getOrderById = (id) => API.get(`/orders/${id}`);
export const createOrder = (data) => API.post('/orders', data);
export const updateOrder = (id, data) => API.patch(`/orders/${id}`, data);

// ─── Upload ─────────────────────────────────────────────
export const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await API.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    // Backend returns { success, imageUrl } — normalise to { url }
    if (res.data?.imageUrl) res.data.url = getImageUrl(res.data.imageUrl);
    return res;
};

// ─── OCR ─────────────────────────────────────────────────
export const ocrScan = (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return API.post('/ocr/scan', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000, // OCR can take longer
    });
};

export default API;
