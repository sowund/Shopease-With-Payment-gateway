import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("shopease_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const registerUser = async (payload) => {
  const { data } = await api.post("/auth/register", payload);
  return data;
};

export const loginUser = async (payload) => {
  const { data } = await api.post("/auth/login", payload);
  return data;
};

export const fetchCurrentUser = async () => {
  const { data } = await api.get("/auth/me");
  return data.user;
};

// Products
export const fetchProducts = async (params = {}) => {
  const { data } = await api.get("/products", { params });
  return data.products;
};

// Payments & Orders
export const fetchRazorpayKey = async () => {
  const { data } = await api.get("/getkey");
  return data.key;
};

export const createPaymentOrder = async (payload) => {
  const { data } = await api.post("/payment/process", payload);
  return data;
};

export const verifyPayment = async (payload) => {
  const { data } = await api.post("/payment/verify", payload);
  return data;
};

export const reportPaymentFailed = async (payload) => {
  const { data } = await api.post("/payment/failed", payload);
  return data;
};

export const fetchMyOrders = async () => {
  const { data } = await api.get("/orders/my");
  return data.orders;
};

export const fetchOrderById = async (orderId) => {
  const { data } = await api.get(`/orders/${orderId}`);
  return data.order;
};

// Admin
export const fetchAdminOverview = async () => {
  const { data } = await api.get("/admin/overview");
  return data;
};

export const updateAdminOrderStatus = async (orderId, orderStatus) => {
  const { data } = await api.patch(`/admin/orders/${orderId}`, { orderStatus });
  return data.order;
};

export const createAdminProduct = async (payload) => {
  const { data } = await api.post("/admin/products", payload);
  return data.product;
};

export const updateAdminProduct = async (productId, payload) => {
  const { data } = await api.put(`/admin/products/${productId}`, payload);
  return data.product;
};

export const deleteAdminProduct = async (productId) => {
  const { data } = await api.delete(`/admin/products/${productId}`);
  return data;
};

export const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
