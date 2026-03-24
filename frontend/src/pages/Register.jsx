import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Wallet } from 'lucide-react';
import { useAuth } from '../hooks/index.js';
import styles from './Auth.module.css';

const Register = () => {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={`glass-card ${styles.card} animate-in`}>
        <div className={styles.logoWrap}>
          <span className={styles.logoIcon}><Wallet size={22} /></span>
          <span className={styles.logoText}>ExpenseFlow</span>
        </div>

        <h1 className={styles.title}>Crea tu cuenta</h1>
        <p className={styles.subtitle}>Gratis, sin tarjeta de crédito</p>

        {error && <div className={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className="field">
            <label htmlFor="name">Nombre</label>
            <input
              id="name" name="name" type="text"
              className="input" value={form.name}
              onChange={handleChange} placeholder="Tu nombre"
              required autoComplete="name"
            />
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email" name="email" type="email"
              className="input" value={form.email}
              onChange={handleChange} placeholder="tu@email.com"
              required autoComplete="email"
            />
          </div>

          <div className="field">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password" name="password" type="password"
              className="input" value={form.password}
              onChange={handleChange} placeholder="Mínimo 6 caracteres"
              required minLength={6} autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            className={`btn btn-primary ${styles.submitBtn}`}
            disabled={loading}
          >
            {loading ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        <p className={styles.switchText}>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className={styles.link}>Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
