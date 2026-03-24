import pool from '../utils/db.js';

/**
 * Obtiene categorías del sistema + las personalizadas del usuario.
 */
export const getCategories = async (userId) => {
  const { rows } = await pool.query(
    `SELECT * FROM categories
     WHERE user_id IS NULL OR user_id = $1
     ORDER BY is_default DESC, name ASC`,
    [userId]
  );
  return rows;
};

/**
 * Crea una categoría personalizada para el usuario.
 */
export const createCategory = async (userId, { name, color, icon }) => {
  const { rows } = await pool.query(
    `INSERT INTO categories (user_id, name, color, icon)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [userId, name, color || '#6366f1', icon || 'tag']
  );
  return rows[0];
};

/**
 * Elimina una categoría personalizada del usuario.
 */
export const deleteCategory = async (userId, categoryId) => {
  const { rowCount } = await pool.query(
    'DELETE FROM categories WHERE id = $1 AND user_id = $2',
    [categoryId, userId]
  );
  if (rowCount === 0) {
    const err = new Error('Categoría no encontrada o no es tuya');
    err.status = 404;
    throw err;
  }
};

// ─── Budgets ──────────────────────────────────────────────────────────────────

/**
 * Obtiene presupuestos del usuario para un mes/año con gasto actual.
 */
export const getBudgets = async (userId, month, year) => {
  const { rows } = await pool.query(
    `SELECT
       b.*,
       c.name AS category_name,
       c.color AS category_color,
       c.icon AS category_icon,
       COALESCE(
         (SELECT SUM(e.amount)
          FROM expenses e
          WHERE e.user_id = b.user_id
            AND e.category_id = b.category_id
            AND e.type = 'expense'
            AND date_part('month', e.date) = b.month
            AND date_part('year', e.date) = b.year),
         0
       ) AS spent
     FROM budgets b
     LEFT JOIN categories c ON b.category_id = c.id
     WHERE b.user_id = $1 AND b.month = $2 AND b.year = $3
     ORDER BY c.name ASC`,
    [userId, month, year]
  );

  return rows.map(r => ({
    ...r,
    spent: parseFloat(r.spent),
    amount: parseFloat(r.amount),
    percentage: Math.min(100, Math.round((parseFloat(r.spent) / parseFloat(r.amount)) * 100)),
  }));
};

/**
 * Crea o actualiza un presupuesto (upsert).
 */
export const upsertBudget = async (userId, { categoryId, amount, month, year }) => {
  const { rows } = await pool.query(
    `INSERT INTO budgets (user_id, category_id, amount, month, year)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (user_id, category_id, month, year)
     DO UPDATE SET amount = EXCLUDED.amount, updated_at = NOW()
     RETURNING *`,
    [userId, categoryId, amount, month, year]
  );
  return rows[0];
};

/**
 * Elimina un presupuesto.
 */
export const deleteBudget = async (userId, budgetId) => {
  const { rowCount } = await pool.query(
    'DELETE FROM budgets WHERE id = $1 AND user_id = $2',
    [budgetId, userId]
  );
  if (rowCount === 0) {
    const err = new Error('Presupuesto no encontrado');
    err.status = 404;
    throw err;
  }
};
