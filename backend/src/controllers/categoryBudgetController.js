import { validationResult } from 'express-validator';
import * as service from '../services/categoryBudgetService.js';

// ─── Categories ───────────────────────────────────────────────────────────────

/** GET /api/categories */
export const getCategories = async (req, res, next) => {
  try {
    const categories = await service.getCategories(req.user.id);
    res.json(categories);
  } catch (err) {
    next(err);
  }
};

/** POST /api/categories */
export const createCategory = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const category = await service.createCategory(req.user.id, req.body);
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
};

/** DELETE /api/categories/:id */
export const deleteCategory = async (req, res, next) => {
  try {
    await service.deleteCategory(req.user.id, req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

// ─── Budgets ──────────────────────────────────────────────────────────────────

/** GET /api/budgets?month=6&year=2025 */
export const getBudgets = async (req, res, next) => {
  try {
    const month = parseInt(req.query.month) || new Date().getMonth() + 1;
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const budgets = await service.getBudgets(req.user.id, month, year);
    res.json(budgets);
  } catch (err) {
    next(err);
  }
};

/** POST /api/budgets */
export const upsertBudget = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const budget = await service.upsertBudget(req.user.id, req.body);
    res.status(201).json(budget);
  } catch (err) {
    next(err);
  }
};

/** DELETE /api/budgets/:id */
export const deleteBudget = async (req, res, next) => {
  try {
    await service.deleteBudget(req.user.id, req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};
