import pool from '../utils/db.js';

/**
 * Obtiene gastos/ingresos con filtros y paginación.
 * @param {string} userId
 * @param {{ type?, categoryId?, startDate?, endDate?, page?, limit? }} filters
 */
export const getExpenses = async (userId, filters = {}) => {
  const {
    type,
    categoryId,
    startDate,
    endDate,
    page = 1,
    limit = 20,
  } = filters;

  const params = [userId];
  const conditions = ['e.user_id = $1'];
  let paramIdx = 2;

  if (type) {
    conditions.push(`e.type = $${paramIdx++}`);
    params.push(type);
  }
  if (categoryId) {
    conditions.push(`e.category_id = $${paramIdx++}`);
    params.push(categoryId);
  }
  if (startDate) {
    conditions.push(`e.date >= $${paramIdx++}`);
    params.push(startDate);
  }
  if (endDate) {
    conditions.push(`e.date <= $${paramIdx++}`);
    params.push(endDate);
  }

  const offset = (page - 1) * limit;
  const where = conditions.join(' AND ');

  const [dataResult, countResult] = await Promise.all([
    pool.query(
      `SELECT e.*, c.name AS category_name, c.color AS category_color, c.icon AS category_icon
       FROM expenses e
       LEFT JOIN categories c ON e.category_id = c.id
       WHERE ${where}
       ORDER BY e.date DESC, e.created_at DESC
       LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
      [...params, limit, offset]
    ),
    pool.query(
      `SELECT COUNT(*) FROM expenses e WHERE ${where}`,
      params
    ),
  ]);

  return {
    data: dataResult.rows,
    total: parseInt(countResult.rows[0].count),
    page,
    limit,
    totalPages: Math.ceil(countResult.rows[0].count / limit),
  };
};

/**
 * Crea un nuevo gasto o ingreso.
 * @param {string} userId
 * @param {{ amount, description, type, categoryId?, date?, notes? }} data
 */
export const createExpense = async (userId, data) => {
  const { amount, description, type, categoryId, date, notes } = data;

  const { rows } = await pool.query(
    `INSERT INTO expenses (user_id, category_id, amount, description, type, date, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [userId, categoryId || null, amount, description, type, date || new Date(), notes || null]
  );

  return rows[0];
};

/**
 * Actualiza un gasto existente del usuario.
 */
export const updateExpense = async (userId, expenseId, data) => {
  const { amount, description, type, categoryId, date, notes } = data;

  const { rows } = await pool.query(
    `UPDATE expenses
     SET amount = $1, description = $2, type = $3,
         category_id = $4, date = $5, notes = $6, updated_at = NOW()
     WHERE id = $7 AND user_id = $8
     RETURNING *`,
    [amount, description, type, categoryId || null, date, notes || null, expenseId, userId]
  );

  if (!rows[0]) {
    const err = new Error('Gasto no encontrado');
    err.status = 404;
    throw err;
  }

  return rows[0];
};

/**
 * Elimina un gasto del usuario.
 */
export const deleteExpense = async (userId, expenseId) => {
  const { rowCount } = await pool.query(
    'DELETE FROM expenses WHERE id = $1 AND user_id = $2',
    [expenseId, userId]
  );

  if (rowCount === 0) {
    const err = new Error('Gasto no encontrado');
    err.status = 404;
    throw err;
  }
};

/**
 * Obtiene el resumen del dashboard para un periodo.
 */
export const getDashboardSummary = async (userId, month, year) => {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = new Date(year, month, 0).toISOString().split('T')[0];

  const [summary, byCategory, lastMonthSummary] = await Promise.all([
    pool.query(
      `SELECT
         COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
         COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses
       FROM expenses
       WHERE user_id = $1 AND date BETWEEN $2 AND $3`,
      [userId, startDate, endDate]
    ),
    pool.query(
      `SELECT c.name, c.color, c.icon,
              COALESCE(SUM(e.amount), 0) AS total
       FROM expenses e
       LEFT JOIN categories c ON e.category_id = c.id
       WHERE e.user_id = $1 AND e.type = 'expense'
         AND e.date BETWEEN $2 AND $3
       GROUP BY c.id, c.name, c.color, c.icon
       ORDER BY total DESC
       LIMIT 6`,
      [userId, startDate, endDate]
    ),
    pool.query(
      `SELECT
         COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
         COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses
       FROM expenses
       WHERE user_id = $1
         AND date_part('month', date) = $2
         AND date_part('year', date) = $3`,
      [userId, month === 1 ? 12 : month - 1, month === 1 ? year - 1 : year]
    ),
  ]);

  const { total_income, total_expenses } = summary.rows[0];
  const prev = lastMonthSummary.rows[0];

  return {
    totalIncome: parseFloat(total_income),
    totalExpenses: parseFloat(total_expenses),
    balance: parseFloat(total_income) - parseFloat(total_expenses),
    byCategory: byCategory.rows,
    previousMonth: {
      totalIncome: parseFloat(prev.total_income),
      totalExpenses: parseFloat(prev.total_expenses),
    },
  };
};

/**
 * Genera datos de los últimos 6 meses para gráfica de tendencia.
 */
export const getMonthlyTrend = async (userId) => {
  const { rows } = await pool.query(
    `SELECT
       date_part('year', date)  AS year,
       date_part('month', date) AS month,
       COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
       COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expenses
     FROM expenses
     WHERE user_id = $1
       AND date >= NOW() - INTERVAL '6 months'
     GROUP BY year, month
     ORDER BY year ASC, month ASC`,
    [userId]
  );

  return rows;
};

/**
 * Exporta gastos en formato CSV.
 */
export const exportToCSV = async (userId, filters = {}) => {
  const { startDate, endDate } = filters;
  const params = [userId];
  const conditions = ['e.user_id = $1'];
  let idx = 2;

  if (startDate) { conditions.push(`e.date >= $${idx++}`); params.push(startDate); }
  if (endDate) { conditions.push(`e.date <= $${idx++}`); params.push(endDate); }

  const { rows } = await pool.query(
    `SELECT e.date, e.type, e.description, e.amount, c.name AS category, e.notes
     FROM expenses e
     LEFT JOIN categories c ON e.category_id = c.id
     WHERE ${conditions.join(' AND ')}
     ORDER BY e.date DESC`,
    params
  );

  const header = 'Fecha,Tipo,Descripción,Importe,Categoría,Notas';
  const csvRows = rows.map(r =>
    `${r.date},${r.type},${JSON.stringify(r.description)},${r.amount},${r.category || ''},${r.notes ? JSON.stringify(r.notes) : ''}`
  );

  return [header, ...csvRows].join('\n');
};
