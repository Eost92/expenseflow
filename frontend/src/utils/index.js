import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Formatea un número como moneda.
 * @param {number} amount
 * @param {string} currency
 */
export const formatCurrency = (amount, currency = 'EUR') =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency }).format(amount);

/**
 * Formatea una fecha ISO a formato legible.
 * @param {string|Date} date
 * @param {string} fmt
 */
export const formatDate = (date, fmt = 'd MMM yyyy') =>
  format(typeof date === 'string' ? parseISO(date) : date, fmt, { locale: es });

/**
 * Calcula el porcentaje con límite en 100.
 * @param {number} value
 * @param {number} total
 */
export const calcPercentage = (value, total) =>
  total === 0 ? 0 : Math.min(100, Math.round((value / total) * 100));

/**
 * Nombres de los meses en español.
 */
export const MONTH_NAMES = [
  'Enero','Febrero','Marzo','Abril','Mayo','Junio',
  'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre',
];

/**
 * Retorna la variación porcentual entre dos valores.
 * @param {number} current
 * @param {number} previous
 */
export const calcVariation = (current, previous) => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
};
