import { api } from './api.js';

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authService = {
  register: async (data) => (await api.post('/auth/register', data)).data,
  login:    async (data) => (await api.post('/auth/login', data)).data,
  getMe:    async ()     => (await api.get('/auth/me')).data,
};

// ─── Expenses ─────────────────────────────────────────────────────────────────
export const expenseService = {
  getAll: async (params = {}) =>
    (await api.get('/expenses', { params })).data,

  create: async (data) =>
    (await api.post('/expenses', data)).data,

  update: async (id, data) =>
    (await api.put(`/expenses/${id}`, data)).data,

  remove: async (id) =>
    api.delete(`/expenses/${id}`),

  exportCSV: (params = {}) => {
    const token = localStorage.getItem('token');
    const query = new URLSearchParams(params).toString();
    const url = `${import.meta.env.VITE_API_URL || '/api'}/expenses/export?${query}`;
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('Authorization', `Bearer ${token}`);
    // Usamos fetch para incluir el header de auth
    return fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.blob())
      .then(blob => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'gastos.csv';
        link.click();
      });
  },
};

// ─── Dashboard ────────────────────────────────────────────────────────────────
export const dashboardService = {
  getSummary: async (month, year) =>
    (await api.get('/dashboard/summary', { params: { month, year } })).data,

  getTrend: async () =>
    (await api.get('/dashboard/trend')).data,
};

// ─── Categories ───────────────────────────────────────────────────────────────
export const categoryService = {
  getAll: async () =>
    (await api.get('/categories')).data,

  create: async (data) =>
    (await api.post('/categories', data)).data,

  remove: async (id) =>
    api.delete(`/categories/${id}`),
};

// ─── Budgets ──────────────────────────────────────────────────────────────────
export const budgetService = {
  getAll: async (month, year) =>
    (await api.get('/budgets', { params: { month, year } })).data,

  upsert: async (data) =>
    (await api.post('/budgets', data)).data,

  remove: async (id) =>
    api.delete(`/budgets/${id}`),
};
