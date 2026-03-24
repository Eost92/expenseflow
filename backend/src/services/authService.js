import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../utils/db.js';

const SALT_ROUNDS = 12;

/**
 * Registra un nuevo usuario.
 * @param {{ name: string, email: string, password: string }} data
 * @returns {Promise<{ user: object, token: string }>}
 */
export const registerUser = async ({ name, email, password }) => {
  const existing = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [email.toLowerCase()]
  );

  if (existing.rows.length > 0) {
    const err = new Error('Email ya registrado');
    err.status = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, currency, created_at`,
    [name, email.toLowerCase(), passwordHash]
  );

  const user = rows[0];
  const token = generateToken(user);

  return { user, token };
};

/**
 * Autentica un usuario con email y contraseña.
 * @param {{ email: string, password: string }} data
 * @returns {Promise<{ user: object, token: string }>}
 */
export const loginUser = async ({ email, password }) => {
  const { rows } = await pool.query(
    `SELECT id, name, email, password_hash, currency, created_at
     FROM users WHERE email = $1`,
    [email.toLowerCase()]
  );

  const user = rows[0];

  if (!user) {
    const err = new Error('Credenciales inválidas');
    err.status = 401;
    throw err;
  }

  const isValid = await bcrypt.compare(password, user.password_hash);

  if (!isValid) {
    const err = new Error('Credenciales inválidas');
    err.status = 401;
    throw err;
  }

  const { password_hash, ...safeUser } = user;
  const token = generateToken(safeUser);

  return { user: safeUser, token };
};

/**
 * Genera un JWT firmado con los datos del usuario.
 * @param {{ id: string, email: string }} user
 * @returns {string}
 */
const generateToken = (user) => jwt.sign(
  { id: user.id, email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);
