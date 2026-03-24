import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { expenseService } from '../../services/index.js';
import styles from './ExpenseModal.module.css';

const INITIAL_FORM = {
  description: '',
  amount: '',
  type: 'expense',
  categoryId: '',
  date: new Date().toISOString().split('T')[0],
  notes: '',
};

/**
 * Modal para crear y editar gastos/ingresos.
 * @param {{ item: object|null, categories: array, onClose: (saved: boolean) => void }} props
 */
const ExpenseModal = ({ item, categories, onClose }) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (item) {
      setForm({
        description: item.description,
        amount:      String(item.amount),
        type:        item.type,
        categoryId:  item.category_id || '',
        date:        item.date?.split('T')[0] || INITIAL_FORM.date,
        notes:       item.notes || '',
      });
    }
  }, [item]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const payload = {
      ...form,
      amount: parseFloat(form.amount),
      categoryId: form.categoryId || undefined,
    };

    try {
      if (item) {
        await expenseService.update(item.id, payload);
      } else {
        await expenseService.create(payload);
      }
      onClose(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose(false)}>
      <div className={`glass-card ${styles.modal} animate-in`}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <h3>{item ? 'Editar movimiento' : 'Nuevo movimiento'}</h3>
          <button className={styles.closeBtn} onClick={() => onClose(false)}>
            <X size={18} />
          </button>
        </div>

        {error && <div className={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Tipo */}
          <div className={styles.typeToggle}>
            {['expense', 'income'].map(t => (
              <button
                key={t}
                type="button"
                className={`${styles.typeBtn} ${form.type === t ? styles[`typeActive_${t}`] : ''}`}
                onClick={() => setForm(f => ({ ...f, type: t }))}
              >
                {t === 'expense' ? 'Gasto' : 'Ingreso'}
              </button>
            ))}
          </div>

          {/* Importe + descripción */}
          <div className={styles.row2}>
            <div className="field" style={{ flex: '0 0 140px' }}>
              <label htmlFor="amount">Importe (€)</label>
              <input
                id="amount" name="amount" type="number"
                className="input" value={form.amount}
                onChange={handleChange}
                min="0.01" step="0.01"
                placeholder="0.00" required
              />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label htmlFor="description">Descripción</label>
              <input
                id="description" name="description" type="text"
                className="input" value={form.description}
                onChange={handleChange}
                placeholder="Ej: Supermercado Mercadona" required
              />
            </div>
          </div>

          {/* Fecha + categoría */}
          <div className={styles.row2}>
            <div className="field" style={{ flex: 1 }}>
              <label htmlFor="date">Fecha</label>
              <input
                id="date" name="date" type="date"
                className="input" value={form.date}
                onChange={handleChange} required
              />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label htmlFor="categoryId">Categoría</label>
              <select
                id="categoryId" name="categoryId"
                className="input" value={form.categoryId}
                onChange={handleChange}
              >
                <option value="">Sin categoría</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Notas */}
          <div className="field">
            <label htmlFor="notes">Notas (opcional)</label>
            <input
              id="notes" name="notes" type="text"
              className="input" value={form.notes}
              onChange={handleChange}
              placeholder="Detalles adicionales..."
            />
          </div>

          {/* Actions */}
          <div className={styles.modalActions}>
            <button type="button" className="btn btn-ghost" onClick={() => onClose(false)}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Guardando...' : item ? 'Guardar cambios' : 'Añadir movimiento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExpenseModal;
