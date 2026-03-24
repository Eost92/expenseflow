import { useState } from 'react';
import { Plus, Trash2, AlertTriangle } from 'lucide-react';
import { useBudgets, useCategories } from '../hooks/index.js';
import { budgetService } from '../services/index.js';
import { formatCurrency, MONTH_NAMES } from '../utils/index.js';
import styles from './Budgets.module.css';

const BudgetBar = ({ spent, amount, percentage }) => {
  const color = percentage >= 90 ? 'var(--rose-400)'
    : percentage >= 70 ? 'var(--amber-400)'
    : 'var(--indigo-400)';

  return (
    <div className={styles.barWrap}>
      <div className={styles.barTrack}>
        <div
          className={styles.barFill}
          style={{ width: `${percentage}%`, background: color }}
        />
      </div>
      <div className={styles.barLabels}>
        <span style={{ color }}>{formatCurrency(spent)}</span>
        <span className="text-muted">de {formatCurrency(amount)}</span>
      </div>
    </div>
  );
};

const Budgets = () => {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ categoryId: '', amount: '' });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const { budgets, loading, refetch } = useBudgets(month, year);
  const { categories } = useCategories();

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await budgetService.upsert({
        categoryId: form.categoryId,
        amount:     parseFloat(form.amount),
        month, year,
      });
      setForm({ categoryId: '', amount: '' });
      setShowForm(false);
      refetch();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este presupuesto?')) return;
    setDeletingId(id);
    try {
      await budgetService.remove(id);
      refetch();
    } finally {
      setDeletingId(null);
    }
  };

  const totalBudget = budgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent  = budgets.reduce((s, b) => s + b.spent, 0);
  const overBudget  = budgets.filter(b => b.percentage >= 100);

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={`${styles.header} animate-in`}>
        <div>
          <h1>Presupuestos</h1>
          <p className="text-secondary" style={{ marginTop: 4 }}>
            {MONTH_NAMES[month - 1]} {year}
          </p>
        </div>
        <div className={styles.headerRight}>
          <select
            className="input" style={{ width: 'auto' }}
            value={month} onChange={e => setMonth(Number(e.target.value))}
          >
            {MONTH_NAMES.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
          <select
            className="input" style={{ width: 'auto' }}
            value={year} onChange={e => setYear(Number(e.target.value))}
          >
            {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(v => !v)}
          >
            <Plus size={16} /> Añadir presupuesto
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className={`${styles.summaryGrid} animate-in stagger-1`}>
        <div className="glass-card" style={{ padding: 20 }}>
          <p className="text-muted" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
            Presupuesto total
          </p>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800 }}>
            {formatCurrency(totalBudget)}
          </p>
        </div>
        <div className="glass-card" style={{ padding: 20 }}>
          <p className="text-muted" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
            Gastado
          </p>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--rose-400)' }}>
            {formatCurrency(totalSpent)}
          </p>
        </div>
        <div className="glass-card" style={{ padding: 20 }}>
          <p className="text-muted" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
            Disponible
          </p>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--emerald-400)' }}>
            {formatCurrency(Math.max(0, totalBudget - totalSpent))}
          </p>
        </div>
        <div className="glass-card" style={{ padding: 20 }}>
          <p className="text-muted" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
            Categorías excedidas
          </p>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: overBudget.length ? 'var(--rose-400)' : 'var(--emerald-400)' }}>
            {overBudget.length}
          </p>
        </div>
      </div>

      {/* Alerts */}
      {overBudget.length > 0 && (
        <div className={`${styles.alertBox} animate-in stagger-2`}>
          <AlertTriangle size={16} />
          <span>
            Has superado el presupuesto en:{' '}
            <strong>{overBudget.map(b => b.category_name).join(', ')}</strong>
          </span>
        </div>
      )}

      {/* New budget form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className={`glass-card ${styles.addForm} animate-in`}
        >
          <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>
            Nuevo presupuesto para {MONTH_NAMES[month - 1]}
          </h3>
          <div className={styles.formRow}>
            <div className="field" style={{ flex: 1 }}>
              <label>Categoría</label>
              <select
                className="input"
                value={form.categoryId}
                onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}
                required
              >
                <option value="">Seleccionar...</option>
                {categories
                  .filter(c => !budgets.find(b => b.category_id === c.id))
                  .map(c => <option key={c.id} value={c.id}>{c.name}</option>)
                }
              </select>
            </div>
            <div className="field" style={{ flex: '0 0 160px' }}>
              <label>Importe (€)</label>
              <input
                type="number" className="input"
                value={form.amount}
                onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                min="0.01" step="0.01" placeholder="200.00"
                required
              />
            </div>
          </div>
          <div className={styles.formActions}>
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar presupuesto'}
            </button>
          </div>
        </form>
      )}

      {/* Budget list */}
      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          Cargando...
        </div>
      ) : budgets.length === 0 ? (
        <div className={`glass-card ${styles.empty}`}>
          <p>No hay presupuestos para este mes</p>
          <button
            className="btn btn-primary"
            style={{ marginTop: 12 }}
            onClick={() => setShowForm(true)}
          >
            <Plus size={15} /> Añadir el primero
          </button>
        </div>
      ) : (
        <div className={styles.budgetList}>
          {budgets.map((b, i) => (
            <div
              key={b.id}
              className={`glass-card ${styles.budgetCard} animate-in`}
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className={styles.budgetHeader}>
                <div className={styles.budgetMeta}>
                  <span
                    className={styles.categoryDot}
                    style={{ background: b.category_color || '#6366f1' }}
                  />
                  <span className={styles.categoryName}>{b.category_name}</span>
                  {b.percentage >= 90 && (
                    <span className={styles.warningBadge}>
                      {b.percentage >= 100 ? 'Excedido' : 'Alerta'}
                    </span>
                  )}
                </div>
                <div className={styles.budgetPercentage} style={{
                  color: b.percentage >= 90 ? 'var(--rose-400)'
                    : b.percentage >= 70 ? 'var(--amber-400)'
                    : 'var(--indigo-400)',
                }}>
                  {b.percentage}%
                </div>
                <button
                  className="btn btn-danger"
                  style={{ padding: '5px 8px' }}
                  onClick={() => handleDelete(b.id)}
                  disabled={deletingId === b.id}
                >
                  <Trash2 size={13} />
                </button>
              </div>

              <BudgetBar
                spent={b.spent}
                amount={b.amount}
                percentage={b.percentage}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Budgets;
