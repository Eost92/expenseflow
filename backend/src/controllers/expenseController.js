import { validationResult } from 'express-validator';
import * as expenseService from '../services/expenseService.js';

/** GET /api/expenses */
export const getExpenses = async (req, res, next) => {
  try {
    const result = await expenseService.getExpenses(req.user.id, req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

/** POST /api/expenses */
export const createExpense = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const expense = await expenseService.createExpense(req.user.id, req.body);
    res.status(201).json(expense);
  } catch (err) {
    next(err);
  }
};

/** PUT /api/expenses/:id */
export const updateExpense = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const expense = await expenseService.updateExpense(
      req.user.id,
      req.params.id,
      req.body
    );
    res.json(expense);
  } catch (err) {
    next(err);
  }
};

/** DELETE /api/expenses/:id */
export const deleteExpense = async (req, res, next) => {
  try {
    await expenseService.deleteExpense(req.user.id, req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

/** GET /api/dashboard/summary?month=6&year=2025 */
export const getDashboardSummary = async (req, res, next) => {
  try {
    const month = parseInt(req.query.month) || new Date().getMonth() + 1;
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const summary = await expenseService.getDashboardSummary(req.user.id, month, year);
    res.json(summary);
  } catch (err) {
    next(err);
  }
};

/** GET /api/dashboard/trend */
export const getMonthlyTrend = async (req, res, next) => {
  try {
    const trend = await expenseService.getMonthlyTrend(req.user.id);
    res.json(trend);
  } catch (err) {
    next(err);
  }
};

/** GET /api/expenses/export?startDate=...&endDate=... */
export const exportExpenses = async (req, res, next) => {
  try {
    const csv = await expenseService.exportToCSV(req.user.id, req.query);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="gastos.csv"');
    res.send('\uFEFF' + csv); // BOM para Excel
  } catch (err) {
    next(err);
  }
};
