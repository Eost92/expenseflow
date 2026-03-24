# ExpenseFlow 💸

Aplicación de gestión de gastos personales construida con React, Node.js y PostgreSQL.

**Autor:** Ernesto — ebarcina92@gmail.com

---

## Stack

| Capa       | Tecnología                              |
|------------|-----------------------------------------|
| Frontend   | React 18 · Vite · Recharts · CSS Modules |
| Backend    | Node.js · Express · JWT · bcryptjs      |
| Base datos | PostgreSQL 16                           |
| Infra      | Docker Compose · pgAdmin                |

## Funcionalidades

- Autenticación con JWT (register / login)
- Registro de ingresos y gastos con categorías
- Dashboard con gráficas (tendencia, donut por categoría, barras comparativas)
- Presupuestos mensuales con alertas de gasto
- Categorías personalizables
- Exportar movimientos a CSV
- Diseño glassmorphism dark mode

---

## Setup en 3 pasos

### 1. Clonar y configurar variables de entorno

```bash
git clone https://github.com/ebarcina92/expenseflow.git
cd expenseflow
cp .env.example .env
```

Edita `.env` y genera un JWT_SECRET seguro:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 2. Levantar con Docker Compose

```bash
docker-compose up -d
```

Los servicios estarán disponibles en:

| Servicio   | URL                       |
|------------|---------------------------|
| Frontend   | http://localhost:3000     |
| API        | http://localhost:4000/api |
| pgAdmin    | http://localhost:8080     |

### 3. Registrar usuario

Abre http://localhost:3000/register y crea tu cuenta.

---

## Estructura del proyecto

```
expenseflow/
├── backend/
│   └── src/
├		├── Config/ 	   # SQL de inicialización
│       ├── controllers/   # Lógica de request/response
│       ├── services/      # Lógica de negocio y SQL
│       ├── middleware/    # Auth, error handler
│       ├── routes/        # Definición de endpoints
│       └── utils/         # DB pool, helpers
├── frontend/
│   └── src/
│       ├── components/    # UI reutilizable + layout
│       ├── pages/         # Dashboard, Expenses, Budgets, Categories
│       ├── hooks/         # useAuth, useExpenses, useDashboard…
│       ├── services/      # Llamadas a la API
│       ├── context/       # AuthContext
│       └── utils/         # formatCurrency, formatDate…    
└── docker-compose.yml
```

## API Reference

### Auth
```
POST /api/auth/register   { name, email, password }
POST /api/auth/login      { email, password }
GET  /api/auth/me         🔒
```

### Expenses
```
GET    /api/expenses              🔒  ?type, categoryId, startDate, endDate, page, limit
POST   /api/expenses              🔒  { amount, description, type, categoryId?, date?, notes? }
PUT    /api/expenses/:id          🔒
DELETE /api/expenses/:id          🔒
GET    /api/expenses/export       🔒  ?startDate, endDate → CSV
```

### Dashboard
```
GET /api/dashboard/summary   🔒  ?month, year
GET /api/dashboard/trend     🔒
```

### Categories
```
GET    /api/categories        🔒
POST   /api/categories        🔒  { name, color?, icon? }
DELETE /api/categories/:id    🔒
```

### Budgets
```
GET    /api/budgets           🔒  ?month, year
POST   /api/budgets           🔒  { categoryId, amount, month, year }
DELETE /api/budgets/:id       🔒
```

---

## Comandos útiles

```bash
# Ver logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Reconstruir tras cambios en package.json
docker-compose up -d --build

# Conectar a PostgreSQL directamente
docker exec -it expenseflow_db psql -U expenseflow_user -d expenseflow

# Parar todo
docker-compose down

# Parar y borrar datos (¡cuidado!)
docker-compose down -v
```

---

## Licencia

MIT © Ernesto (ebarcina92@gmail.com)
