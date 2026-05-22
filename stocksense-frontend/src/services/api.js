const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Request failed: ${res.status}`);
  }
  return res.json();
}

// Shop
export const getShop = () => request("/shop");
export const setupShop = (data) =>
  request("/shop/setup", { method: "POST", body: JSON.stringify(data) });

// Inventory
export const getProducts = () => request("/inventory/products");
export const getProduct = (id) => request(`/inventory/products/${id}`);
export const createProduct = (data) =>
  request("/inventory/products", { method: "POST", body: JSON.stringify(data) });
export const updateProduct = (id, data) =>
  request(`/inventory/products/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteProduct = (id) =>
  request(`/inventory/products/${id}`, { method: "DELETE" });

// Sales
export const getSales = () => request("/inventory/sales");
export const recordSale = (data) =>
  request("/inventory/sales", { method: "POST", body: JSON.stringify(data) });

// Analytics
export const getDashboardStats = () => request("/analytics/dashboard");
export const getCategoryRankings = () => request("/analytics/categories");
export const getTopProducts = (limit = 10) =>
  request(`/analytics/top-products?limit=${limit}`);
export const getSalesTrend = () => request("/analytics/sales-trend");
export const getInventoryStatus = () => request("/analytics/inventory-status");

// Recommendations
export const generateRecommendations = () => request("/recommendations/generate");
export const getAlerts = () => request("/recommendations/alerts");
export const getRecommendationHistory = () => request("/recommendations/history");
