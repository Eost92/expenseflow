import { useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight, Download } from 'lucide-react';
import { useDashboard } from '../hooks/index.js';
import { useAuth } from '../hooks/index.js';
import { formatCurrency, formatDate, MONTH_NAMES, calcVariation } from '../utils/index.js';
import { expenseService } from '../services/index.js';
import styles from './Dashboard.module.css';

const CHART_COLORS = ['#818cf8','#a78bfa','#34d399','#fbbf24','#fb7185','#38bdf8'];

const StatCard = ({ label, value, sub, trend, icon: Icon, color, delay }) => (
  <div className={`glass-card ${styles.statCard} animate-in stagger-${delay}`}>
    <div className={styles.statHeader}>
      <span className={styles.statLabel}>{label}</span>
      <span className={styles.statIcon} style={{ background: `${color}22`, color }}>
        <Icon size={16} />
      </span>
    </div>
    <div className={styles.statValue} style={{ color }}>
      {value}
    </div>
    {trend !== undefined && (
      <div className={`${styles.statTrend} ${trend >= 0 ? styles.trendUp : styles.trendDown}`}>
        {trend >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
        <span>{Math.abs(trend)}% vs mes anterior</span>
      </div>
    )}
    {sub && <div className={styles.statSub}>{sub}</div>}
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.tooltip}>
      <p className={styles.tooltipLabel}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const { summary, trend, loading } = useDashboard(month, year);

  const trendData = trend.map(r => ({
    name: MONTH_NAMES[parseInt(r.month) - 1]?.slice(0, 3),
    Ingresos: parseFloat(r.income),
    Gastos: parseFloat(r.expenses),
  }));

  const handleExport = () => expenseService.exportCSV();

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.skeletonGrid}>
          {[1,2,3,4].map(i => (
            <div key={i} className={`glass-card ${styles.statCard} skeleton`} style={{ height: 120 }} />
          ))}
        </div>
      </div>
    );
  }

  const expenseTrend = calcVariation(summary?.totalExpenses, summary?.previousMonth?.totalExpenses);
  const incomeTrend = calcVariation(summary?.totalIncome, summary?.previousMonth?.totalIncome);

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={`${styles.header} animate-in`}>
        <div>
          <h1>Hola, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-secondary" style={{ marginTop: 4 }}>
            Resumen de {MONTH_NAMES[month - 1]} {year}
          </p>
        </div>
        <div className={styles.headerActions}>
          <select
            className="input"
            style={{ width: 'auto' }}
            value={month}
            onChange={e => setMonth(Number(e.target.value))}
          >
            {MONTH_NAMES.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
          <select
            className="input"
            style={{ width: 'auto' }}
            value={year}
            onChange={e => setYear(Number(e.target.value))}
          >
            {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <button className="btn btn-ghost" onClick={handleExport}>
            <Download size={15} /> Exportar CSV
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className={styles.statsGrid}>
        <StatCard
          delay={1} label="Balance" icon={Wallet} color="var(--indigo-400)"
          value={formatCurrency(summary?.balance ?? 0)}
          sub={summary?.balance >= 0 ? 'Positivo ✓' : 'Déficit ✗'}
        />
        <StatCard
          delay={2} label="Ingresos" icon={TrendingUp} color="var(--color-income)"
          value={formatCurrency(summary?.totalIncome ?? 0)}
          trend={incomeTrend}
        />
        <StatCard
          delay={3} label="Gastos" icon={TrendingDown} color="var(--color-expense)"
          value={formatCurrency(summary?.totalExpenses ?? 0)}
          trend={expenseTrend}
        />
        <StatCard
          delay={4} label="Ratio ahorro" icon={ArrowUpRight} color="var(--amber-400)"
          value={
            summary?.totalIncome > 0
              ? `${Math.round((summary.balance / summary.totalIncome) * 100)}%`
              : '—'
          }
          sub="Del total de ingresos"
        />
      </div>

      {/* Charts row */}
      <div className={styles.chartsGrid}>
        {/* Area chart - tendencia */}
        <div className={`glass-card ${styles.chartCard} animate-in stagger-3`}>
          <h3 className={styles.chartTitle}>Tendencia 6 meses</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gradIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34d399" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#fb7185" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#fb7185" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v/1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="Ingresos" stroke="#34d399" strokeWidth={2} fill="url(#gradIncome)" />
              <Area type="monotone" dataKey="Gastos" stroke="#fb7185" strokeWidth={2} fill="url(#gradExpense)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart - por categoría */}
        <div className={`glass-card ${styles.chartCard} animate-in stagger-4`}>
          <h3 className={styles.chartTitle}>Gastos por categoría</h3>
          {summary?.byCategory?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={summary.byCategory}
                  cx="50%" cy="50%"
                  innerRadius={55} outerRadius={85}
                  paddingAngle={3}
                  dataKey="total"
                  nameKey="name"
                >
                  {summary.byCategory.map((entry, i) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color || CHART_COLORS[i % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(v) => <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>{v}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className={styles.emptyChart}>Sin gastos este mes</div>
          )}
        </div>
      </div>

      {/* Bar chart - comparativa */}
      <div className={`glass-card ${styles.barCard} animate-in stagger-5`}>
        <h3 className={styles.chartTitle}>Ingresos vs Gastos</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barGap={4}>
            <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v/1000}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="Ingresos" fill="#34d399" radius={[4,4,0,0]} />
            <Bar dataKey="Gastos" fill="#fb7185" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;
