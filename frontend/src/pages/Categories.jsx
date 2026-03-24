import { useState } from 'react';
import { Plus, Trash2, Lock } from 'lucide-react';
import { useCategories } from '../hooks/index.js';
import { categoryService } from '../services/index.js';
import styles from './Categories.module.css';

const PRESET_COLORS = [
  '#6366f1','#8b5cf6','#ec4899','#f43f5e',
  '#f97316','#f59e0b','#10b981','#06b6d4',
  '#3b82f6','#84cc16','#64748b','#a78bfa',
];

const INITIAL_FORM = { name: '', color: '#6366f1', icon: 'tag' };

const Categories = () => {
  const { categories, loading, refetch } = useCategories();
  const [form, setForm] = useState(INITIAL_FORM);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  const systemCats  = categories.filter(c => c.is_default);
  const customCats  = categories.filter(c => !c.is_default);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await categoryService.create(form);
      setForm(INITIAL_FORM);
      setShowForm(false);
      refetch();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar esta categoría? Los gastos asociados perderán su categoría.')) return;
    setDeletingId(id);
    try {
      await categoryService.remove(id);
      refetch();
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className={styles.page}>
      <div className={`${styles.header} animate-in`}>
        <div>
          <h1>Categorías</h1>
          <p className="text-secondary" style={{ marginTop: 4 }}>
            {systemCats.length} del sistema · {customCats.length} personalizadas
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(v => !v)}
        >
          <Plus size={16} /> Nueva categoría
        </button>
      </div>

      {/* New category form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className={`glass-card ${styles.addForm} animate-in`}
        >
          <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>Nueva categoría</h3>

          {error && (
            <div className={styles.errorBox}>{error}</div>
          )}

          <div className={styles.formRow}>
            <div className="field" style={{ flex: 1 }}>
              <label>Nombre</label>
              <input
                type="text" className="input"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Ej: Gimnasio" required maxLength={50}
              />
            </div>
          </div>

          <div className="field">
            <label>Color</label>
            <div className={styles.colorPicker}>
              {PRESET_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  className={`${styles.colorSwatch} ${form.color === color ? styles.colorSelected : ''}`}
                  style={{ background: color }}
                  onClick={() => setForm(f => ({ ...f, color }))}
                  aria-label={`Color ${color}`}
                />
              ))}
              <input
                type="color"
                className={styles.colorInput}
                value={form.color}
                onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                title="Color personalizado"
              />
            </div>
          </div>

          {/* Preview */}
          <div className={styles.preview}>
            <span className={styles.categoryPill} style={{ background: `${form.color}22`, color: form.color }}>
              {form.name || 'Vista previa'}
            </span>
          </div>

          <div className={styles.formActions}>
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Crear categoría'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          Cargando...
        </div>
      ) : (
        <>
          {/* Custom categories */}
          {customCats.length > 0 && (
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Mis categorías</h2>
              <div className={styles.catGrid}>
                {customCats.map((c, i) => (
                  <div
                    key={c.id}
                    className={`glass-card ${styles.catCard} animate-in`}
                    style={{ animationDelay: `${i * 0.05}s` }}
                  >
                    <span
                      className={styles.catDot}
                      style={{ background: c.color }}
                    />
                    <span className={styles.catName}>{c.name}</span>
                    <button
                      className="btn btn-danger"
                      style={{ padding: '5px 8px', marginLeft: 'auto' }}
                      onClick={() => handleDelete(c.id)}
                      disabled={deletingId === c.id}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* System categories */}
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Categorías del sistema</h2>
            <div className={styles.catGrid}>
              {systemCats.map((c, i) => (
                <div
                  key={c.id}
                  className={`glass-card ${styles.catCard} ${styles.catSystem} animate-in`}
                  style={{ animationDelay: `${i * 0.04}s` }}
                >
                  <span
                    className={styles.catDot}
                    style={{ background: c.color }}
                  />
                  <span className={styles.catName}>{c.name}</span>
                  <Lock size={12} className={styles.lockIcon} />
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Categories;
