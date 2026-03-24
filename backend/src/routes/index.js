import { Router } from 'express';
import { body } from 'express-validator';
import * as authController from '../controllers/authController.js';
import * as expenseController from '../controllers/expenseController.js';
import * as categoryBudgetController from '../controllers/categoryBudgetController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

// ─── Auth ─────────────────────────────────────────────────────────────────────
router.post('/auth/register', [
  body('name').trim().notEmpty().withMessage('Nombre requerido'),
  body('email').isEmail().withMessage('Email inválido'),
  body('password').isLength({ min: 6 }).withMessage('Contraseña mínimo 6 caracteres'),
], authController.register);

router.post('/auth/login', [
  body('email').isEmail(),
  body('password').notEmpty(),
], authController.login);

router.get('/auth/me', authMiddleware, authController.getMe);

// ─── Dashboard ────────────────────────────────────────────────────────────────
router.get('/dashboard/summary', authMiddleware, expenseController.getDashboardSummary);
router.get('/dashboard/trend',   authMiddleware, expenseController.getMonthlyTrend);

// ─── Expenses ─────────────────────────────────────────────────────────────────
const expenseValidators = [
  body('amount').isFloat({ min: 0.01 }).withMessage('Importe debe ser positivo'),
  body('description').trim().notEmpty().withMessage('Descripción requerida'),
  body('type').isIn(['income', 'expense']).withMessage('Tipo debe ser income o expense'),
];

router.get('/expenses/export', authMiddleware, expenseController.exportExpenses);
router.get('/expenses',        authMiddleware, expenseController.getExpenses);
router.post('/expenses',       authMiddleware, expenseValidators, expenseController.createExpense);
router.put('/expenses/:id',    authMiddleware, expenseValidators, expenseController.updateExpense);
router.delete('/expenses/:id', authMiddleware, expenseController.deleteExpense);

// ─── Categories ───────────────────────────────────────────────────────────────
router.get('/categories',        authMiddleware, categoryBudgetController.getCategories);
router.post('/categories', authMiddleware, [
  body('name').trim().notEmpty(),
  body('color').optional().matches(/^#[0-9A-Fa-f]{6}$/),
], categoryBudgetController.createCategory);
router.delete('/categories/:id', authMiddleware, categoryBudgetController.deleteCategory);

// ─── Budgets ──────────────────────────────────────────────────────────────────
router.get('/budgets',        authMiddleware, categoryBudgetController.getBudgets);
router.post('/budgets', authMiddleware, [
  body('categoryId').isUUID(),
  body('amount').isFloat({ min: 0.01 }),
  body('month').isInt({ min: 1, max: 12 }),
  body('year').isInt({ min: 2020 }),
], categoryBudgetController.upsertBudget);
router.delete('/budgets/:id', authMiddleware, categoryBudgetController.deleteBudget);

export default router;
