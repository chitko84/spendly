import { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useTransactions } from '../context/TransactionContext';
import { useCategories } from '../context/CategoryContext';
import { useTheme } from '../context/ThemeContext';
import { BarChart3 } from 'lucide-react';
import { renderIcon } from '../data/iconMap';
import './Analytics.css';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <span className="tooltip-label">{d.name || d.month}</span>
      <span className="tooltip-value">${d.value.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
    </div>
  );
};

export default function Analytics() {
  const { transactions, loading } = useTransactions();
  const { categories, getCategoryById } = useCategories();
  const { theme } = useTheme();

  const chartTextColor = theme === 'dark' ? '#7d8590' : '#95a5a6';
  const chartGridColor = theme === 'dark' ? '#21262d' : '#f0f0f0';

  const expenseByCategory = useMemo(() => {
    const catMap = {};
    categories.forEach((c) => { catMap[c.id] = c; });

    const map = {};
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        map[t.category_id] = (map[t.category_id] || 0) + parseFloat(t.amount);
      });
    return categories
      .filter((c) => map[c.id])
      .map((c) => ({ name: c.name, value: map[c.id], color: c.color, icon: c.icon }))
      .sort((a, b) => b.value - a.value);
  }, [transactions, categories]);

  const monthlyExpenses = useMemo(() => {
    const now = new Date();
    const data = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = d.getMonth();
      const year = d.getFullYear();
      const total = transactions
        .filter((t) => {
          if (t.type !== 'expense') return false;
          const td = new Date(t.transaction_date || t.date);
          return td.getMonth() === month && td.getFullYear() === year;
        })
        .reduce((s, t) => s + parseFloat(t.amount), 0);
      data.push({ month: `${MONTHS[month]} ${year}`, value: total });
    }
    return data;
  }, [transactions]);

  const totalExpense = expenseByCategory.reduce((s, c) => s + c.value, 0);

  const fmt = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  if (loading) {
    return (
      <div className="analytics-page">
        <h1 className="page-title">Analytics</h1>
        <div className="empty-text">Loading analytics...</div>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="analytics-page">
        <h1 className="page-title">Analytics</h1>
        <div className="empty-state">
          <div className="empty-state-icon"><BarChart3 size={48} /></div>
          <h3 className="empty-state-title">No analytics available yet</h3>
          <p className="empty-state-text">Add some transactions to see your spending insights.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-page">
      <h1 className="page-title">Analytics</h1>

      <div className="analytics-grid">
        <div className="chart-card">
          <h2 className="chart-title">Expenses by Category</h2>
          <div className="pie-wrap">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={expenseByCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={120}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {expenseByCategory.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="pie-legend">
            {expenseByCategory.map((c) => (
              <div className="legend-item" key={c.name}>
                <span className="legend-dot" style={{ background: c.color }} />
                <span className="legend-label">{renderIcon(c.icon, 13)} {c.name}</span>
                <span className="legend-value">{fmt(c.value)}</span>
                <span className="legend-pct">{totalExpense > 0 ? ((c.value / totalExpense) * 100).toFixed(1) : 0}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <h2 className="chart-title">Monthly Expenses (Last 6 Months)</h2>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={monthlyExpenses} margin={{ top: 20, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: chartTextColor }} />
              <YAxis tick={{ fontSize: 12, fill: chartTextColor }} tickFormatter={(v) => `$${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6c5ce7" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
