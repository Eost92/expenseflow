import { useState } from 'react';
import { Plus, Pencil, Trash2, Search, Filter, X } from 'lucide-react';
import { useExpenses, useCategories } from '../hooks/index.js';
import { expenseService } from '../services/index.js';
import { formatCurrency, formatDate } from '../utils/index.js';
import ExpenseModal from '../components/ui/ExpenseModal.jsx';
import styles from './Expenses.module.css';

const Expenses = () => {
  const [filters, setFilters] = useState({ page: 1, limit: 20 });
  const [modal, setModal] = useState({ open: false, item: null });
  const [deletingId, setDeletingId] = useState(null);

  const { data, total, totalPages, loading, refetch } = useExpenses(filters);
  const { categories } = useCategories();

  const handleFilterChange = (key, value) => {
    setFilters(f => ({ ...f, [key]: value || undefined, page: 1 }));
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este movimiento?')) return;
    setDeletingId(id);
    try {
      await expenseService.remove(id);
      refetch();
    } finally {
      setDeletingId(null);
    }
  };

  const handleModalClose = (saved) => {
    setModal({ open: false, item: null });
    if (saved) refetch();
  };

  const clearFilters = () => setFilters({ page: 1, limit: 20 });
  const hasFilters = filters.type || filters.categoryId || filters.startDate || filters.endDate;

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={`${styles.header} animate-in`}>
        <div>
          <h1>Movimientos</h1>
          <p className="text-secondary" style={{ marginTop: 4 }}>
            {total} registros en total
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setModal({ open: true, item: null })}
        >
          <Plus size={16} /> Añadir
        </button>
      </div>

      {/* Filters */}
      <div className={`glass-card ${styles.filtersCard} animate-in stagger-1`}>
        <Filter size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />

        <input
          type="text"
          className={`input ${styles.searchInput}`}
          placeholder="Buscar descripción..."
          onChange={e => handleFilterChange('search', e.target.value)}
        />

        <select
          className="input"
          style={{ width: 'auto' }}
          value={filters.type || ''}
          onChange={e => handleFilterChange('type', e.target.value)}
        >
          <option value="">Todos</option>
          <option value="income">Ingresos</option>
          <option value="expense">Gastos</option>
        </select>

        <select
          className="input"
          style={{ width: 'auto' }}
          value={filters.categoryId || ''}
          onChange={e => handleFilterChange('categoryId', e.target.value)}
        >
          <option value="">Categoría</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <input
          type="date"
          className="input"
          style={{ width: 'auto' }}
          value={filters.startDate || ''}
          onChange={e => handleFilterChange('startDate', e.target.value)}
        />
        <span className="text-muted" style={{ fontSize: '0.8rem' }}>→</span>
        <input
          type="date"
          className="input"
          style={{ width: 'auto' }}
          value={filters.endDate || ''}
          onChange={e => handleFilterChange('endDate', e.target.value)}
        />

        {hasFilters && (
          <button className="btn btn-ghost" onClick={clearFilters} style={{ padding: '8px 12px' }}>
            <X size={14} /> Limpiar
          </button>
        )}
      </div>

      {/* Table */}
      <div className={`glass-card ${styles.tableCard} animate-in stagger-2`}>
        {loading ? (
          <div className={styles.loading}>Cargando...</div>
        ) : data.length === 0 ? (
          <div className={styles.empty}>
            <p>No hay movimientos</p>
            <button
              className="btn btn-primary"
              style={{ marginTop: 12 }}
              onClick={() => setModal({ open: true, item: null })}
            >
              <Plus size={15} /> Añadir el primero
            </button>
          </div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Descripción</th>
                <th>Categoría</th>
                <th>Tipo</th>
                <th style={{ textAlign: 'right' }}>Importe</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} className={styles.row}>
                  <td className="text-secondary" style={{ fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                    {formatDate(item.date)}
                  </td>
                  <td className={styles.descCell}>
                    <span>{item.description}</span>
                    {item.notes && <span className={styles.notes}>{item.notes}</span>}
                  </td>
                  <td>
                    {item.category_name ? (
                      <span className={styles.categoryPill} style={{ background: `${item.category_color}22`, color: item.category_color }}>
                        {item.category_name}
                      </span>
                    ) : <span className="text-muted">—</span>}
                  </td>
                  <td>
                    <span className={`badge badge-${item.type}`}>
                      {item.type === 'income' ? 'Ingreso' : 'Gasto'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 600 }}>
                    <span className={item.type === 'income' ? 'text-income' : 'text-expense'}>
                      {item.type === 'expense' ? '−' : '+'}{formatCurrency(item.amount)}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: '5px 8px' }}
                        onClick={() => setModal({ open: true, item })}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        className="btn btn-danger"
                        style={{ padding: '5px 8px' }}
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              className={`btn ${filters.page === p ? 'btn-primary' : 'btn-ghost'}`}
              style={{ padding: '6px 12px', minWidth: 36 }}
              onClick={() => setFilters(f => ({ ...f, page: p }))}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal.open && (
        <ExpenseModal
          item={modal.item}
          categories={categories}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
};

export default Expenses;
