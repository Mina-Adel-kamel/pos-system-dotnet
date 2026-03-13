import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pos_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401 → logout
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('pos_token');
      localStorage.removeItem('pos_user');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────
export const authApi = {
  login: (email, password) => api.post('/auth/login', { email, password }),
};

// ── Dashboard ─────────────────────────────────────────────────
export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
  getWeeklySales: () => api.get('/dashboard/weekly-sales'),
  getCategorySales: () => api.get('/dashboard/category-sales'),
};

// ── Products ──────────────────────────────────────────────────
export const productsApi = {
  getAll: () => api.get('/products'),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  updateStock: (id, stock) => api.patch(`/products/${id}/stock`, { stock }),
  delete: (id) => api.delete(`/products/${id}`),
  getLowStock: () => api.get('/products/low-stock'),
  getExpiring: () => api.get('/products/expiring'),
};

// ── Customers ─────────────────────────────────────────────────
export const customersApi = {
  getAll: () => api.get('/customers'),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
  redeemPoints: (customerId, points) => api.post('/customers/redeem-points', { customerId, points }),
};

// ── Suppliers ─────────────────────────────────────────────────
export const suppliersApi = {
  getAll: () => api.get('/suppliers'),
  create: (data) => api.post('/suppliers', data),
  update: (id, data) => api.put(`/suppliers/${id}`, data),
  delete: (id) => api.delete(`/suppliers/${id}`),
};

// ── Users ─────────────────────────────────────────────────────
export const usersApi = {
  getAll: () => api.get('/users'),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

// ── Invoices ──────────────────────────────────────────────────
export const invoicesApi = {
  getAll: (params) => api.get('/invoices', { params }),
  getById: (id) => api.get(`/invoices/${id}`),
  create: (data) => api.post('/invoices', data),
  cancel: (id) => api.delete(`/invoices/${id}`),
};

// ── Purchases ─────────────────────────────────────────────────
export const purchasesApi = {
  getAll: () => api.get('/purchases'),
  create: (data) => api.post('/purchases', data),
};

// ── Expenses ──────────────────────────────────────────────────
export const expensesApi = {
  getAll: () => api.get('/expenses'),
  create: (data) => api.post('/expenses', data),
  delete: (id) => api.delete(`/expenses/${id}`),
};

// ── Shifts ────────────────────────────────────────────────────
export const shiftsApi = {
  getAll: () => api.get('/shifts'),
  getActive: () => api.get('/shifts/active'),
  open: (cashier, openingBalance) => api.post('/shifts/open', { cashier, openingBalance }),
  close: (shiftId) => api.post('/shifts/close', { shiftId }),
};

// ── Employees ─────────────────────────────────────────────────
export const employeesApi = {
  getAll: () => api.get('/employees'),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
};

// ── Attendance ────────────────────────────────────────────────
export const attendanceApi = {
  getAll: (month) => api.get('/attendance', { params: { month } }),
  mark: (data) => api.post('/attendance', data),
};

// ── Salaries ──────────────────────────────────────────────────
export const salariesApi = {
  getAll: (month) => api.get('/salaries', { params: { month } }),
  payAll: (salaries) => api.post('/salaries/pay-all', { salaries }),
};

// ── Settings ──────────────────────────────────────────────────
export const settingsApi = {
  getAll: () => api.get('/settings'),
  update: (settings) => api.post('/settings', { settings }),
};

// ── Logs ──────────────────────────────────────────────────────
export const logsApi = {
  getAll: (search) => api.get('/logs', { params: { search } }),
};

export default api;
