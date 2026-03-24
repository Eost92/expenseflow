import { useContext, useState, useEffect, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import { expenseService, dashboardService, categoryService, budgetService } from '../services/index.js';

// ─── useAuth ──────────────────────────────────────────────────────────────────
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
};

// ─── useExpenses ──────────────────────────────────────────────────────────────
export const useExpenses = (filters = {}) => {
  const [data, setData] = useState({ data: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const result = await expenseService.getAll(filters);
      setData(result);
    } catch (err) {
      setError(err.response?.data?.error || 'Error cargando gastos');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => { fetch(); }, [fetch]);

  return { ...data, loading, error, refetch: fetch };
};

// ─── useDashboard ─────────────────────────────────────────────────────────────
export const useDashboard = (month, year) => {
  const [summary, setSummary] = useState(null);
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [s, t] = await Promise.all([
          dashboardService.getSummary(month, year),
          dashboardService.getTrend(),
        ]);
        setSummary(s);
        setTrend(t);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [month, year]);

  return { summary, trend, loading };
};

// ─── useCategories ────────────────────────────────────────────────────────────
export const useCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const data = await categoryService.getAll();
      setCategories(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { categories, loading, refetch: fetch };
};

// ─── useBudgets ───────────────────────────────────────────────────────────────
export const useBudgets = (month, year) => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const data = await budgetService.getAll(month, year);
      setBudgets(data);
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => { fetch(); }, [fetch]);

  return { budgets, loading, refetch: fetch };
};
