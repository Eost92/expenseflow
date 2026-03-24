-- ExpenseFlow — Schema inicial
-- Autor: Ernesto (ebarcina92@gmail.com)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Usuarios
CREATE TABLE users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  currency    VARCHAR(3) NOT NULL DEFAULT 'EUR',
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categorías (globales de sistema + personalizadas por usuario)
CREATE TABLE categories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  name        VARCHAR(50) NOT NULL,
  color       VARCHAR(7) NOT NULL DEFAULT '#6366f1',
  icon        VARCHAR(50) NOT NULL DEFAULT 'tag',
  is_default  BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Gastos e ingresos
CREATE TABLE expenses (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id  UUID REFERENCES categories(id) ON DELETE SET NULL,
  amount       DECIMAL(12,2) NOT NULL CHECK (amount > 0),
  description  VARCHAR(255) NOT NULL,
  type         VARCHAR(10) NOT NULL CHECK (type IN ('income', 'expense')),
  date         DATE NOT NULL DEFAULT CURRENT_DATE,
  notes        TEXT,
  created_at   TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at   TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Presupuestos mensuales por categoría
CREATE TABLE budgets (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id  UUID REFERENCES categories(id) ON DELETE CASCADE,
  amount       DECIMAL(12,2) NOT NULL CHECK (amount > 0),
  month        INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  year         INTEGER NOT NULL CHECK (year >= 2020),
  created_at   TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at   TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, category_id, month, year)
);

-- Índices de rendimiento
CREATE INDEX idx_expenses_user_date ON expenses(user_id, date DESC);
CREATE INDEX idx_expenses_user_type ON expenses(user_id, type);
CREATE INDEX idx_expenses_category   ON expenses(category_id);
CREATE INDEX idx_budgets_user_period ON budgets(user_id, year, month);

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_expenses_updated_at
  BEFORE UPDATE ON expenses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_budgets_updated_at
  BEFORE UPDATE ON budgets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Categorías por defecto del sistema (user_id NULL = globales)
INSERT INTO categories (name, color, icon, is_default) VALUES
  ('Alimentación',   '#f59e0b', 'shopping-cart', true),
  ('Transporte',     '#3b82f6', 'car',            true),
  ('Vivienda',       '#8b5cf6', 'home',           true),
  ('Salud',          '#10b981', 'heart',          true),
  ('Entretenimiento','#ec4899', 'film',           true),
  ('Ropa',           '#f97316', 'shirt',          true),
  ('Educación',      '#06b6d4', 'book',           true),
  ('Restaurantes',   '#ef4444', 'utensils',       true),
  ('Viajes',         '#84cc16', 'plane',          true),
  ('Otros',          '#6b7280', 'tag',            true),
  ('Salario',        '#22c55e', 'briefcase',      true),
  ('Freelance',      '#a855f7', 'laptop',         true);
