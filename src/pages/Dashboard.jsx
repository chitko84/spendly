import { useTransactions } from '../context/TransactionContext';
import { useBudgets } from '../context/BudgetContext';
import { useCategories } from '../context/CategoryContext';
import { getCurrentMonthSpending, getBudgetStatus } from '../data/budgetHelpers';
import { FaArrowUp, FaArrowDown, FaExchangeAlt, FaWallet } from 'react-icons/fa';
import { AlertTriangle } from 'lucide-react';
import { renderIcon } from '../data/iconMap';
import { Link } from 'react-router-dom';
import './Dashboard.css';

function StatCard({ icon, label, value, color }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: color + '18', color }}>
        {icon}
      </div>
      <div className="stat-info">
        <span className="stat-label">{label}</span>
        <span className="stat-value">{value}</span>
      </div>
    </div>
  );
}

function BudgetOverview() {
  const { budgets } = useBudgets();
  const { transactions } = useTransactions();
  const { getCategoryById } = useCategories();

  if (budgets.length === 0) return null;

  let totalBudget = 0;
  let totalSpent = 0;
  let overBudgetCount = 0;

  const items = budgets.map((b) => {
    const spent = getCurrentMonthSpending(transactions, b.category_id);
    const percentUsed = b.amount > 0 ? (spent / b.amount) * 100 : 0;
    const status = getBudgetStatus(percentUsed);
    const cat = getCategoryById(b.category_id);
    const isOver = spent > b.amount;
    totalBudget += b.amount;
    totalSpent += spent;
    if (isOver) overBudgetCount++;
    return { ...b, spent, percentUsed, status, cat, isOver };
  });

  const remaining = Math.max(totalBudget - totalSpent, 0);
  const overallPercent = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
  const overallStatus = getBudgetStatus(overallPercent);

  const fmt = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="budget-overview-section">
      <div className="budget-overview-header">
        <h2 className="section-title">Budget Overview</h2>
        <Link to="/budgets" className="budget-overview-link">View all</Link>
      </div>

      <div className="budget-overview-summary">
        <div className="budget-summary-item">
          <span className="budget-summary-label">Monthly Budget</span>
          <span className="budget-summary-value">{fmt(totalBudget)}</span>
        </div>
        <div className="budget-summary-item">
          <span className="budget-summary-label">Spent</span>
          <span className="budget-summary-value" style={{ color: overallStatus.color }}>{fmt(totalSpent)}</span>
        </div>
        <div className="budget-summary-item">
          <span className="budget-summary-label">Remaining</span>
          <span className="budget-summary-value">{fmt(remaining)}</span>
        </div>
        {overBudgetCount > 0 && (
          <div className="budget-summary-item warning">
            <AlertTriangle size={14} />
            <span className="budget-summary-label">{overBudgetCount} over budget</span>
          </div>
        )}
      </div>

      <div className="budget-overview-bar-track">
        <div
          className="budget-overview-bar-fill"
          style={{
            width: `${Math.min(overallPercent, 100)}%`,
            background: overallStatus.color,
          }}
        />
      </div>

      <div className="budget-overview-items">
        {items.map((item) => {
          const barWidth = Math.min(item.percentUsed, 100);
          return (
            <div className="budget-overview-item" key={item.id}>
              <div className="bo-item-top">
                <div className="bo-item-left">
                  <span className="bo-dot" style={{ background: item.status.color }} />
                  <span className="bo-name">{item.cat.name}</span>
                </div>
                <span className="bo-amounts">
                  {fmt(item.spent)} / {fmt(item.amount)}
                </span>
              </div>
              <div className="bo-bar-track">
                <div
                  className="bo-bar-fill"
                  style={{
                    width: `${barWidth}%`,
                    background: item.isOver ? '#e17055' : item.status.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { transactions, loading } = useTransactions();
  const { getCategoryById } = useCategories();

  if (loading) {
    return (
      <div className="dashboard">
        <h1 className="page-title">Dashboard</h1>
        <div className="empty-text">Loading dashboard...</div>
      </div>
    );
  }

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + parseFloat(t.amount), 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + parseFloat(t.amount), 0);
  const balance = totalIncome - totalExpense;

  const recent = [...transactions]
    .sort((a, b) => new Date(b.transaction_date || b.date) - new Date(a.transaction_date || a.date))
    .slice(0, 7);

  const fmt = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="dashboard">
      <h1 className="page-title">Dashboard</h1>

      <div className="stats-grid">
        <StatCard icon={<FaWallet />} label="Total Balance" value={fmt(balance)} color="#6c5ce7" />
        <StatCard icon={<FaArrowUp />} label="Total Income" value={fmt(totalIncome)} color="#00b894" />
        <StatCard icon={<FaArrowDown />} label="Total Expenses" value={fmt(totalExpense)} color="#e17055" />
        <StatCard icon={<FaExchangeAlt />} label="Transactions" value={transactions.length} color="#0984e3" />
      </div>

      <div className="dashboard-bottom-grid">
        <div className="recent-section">
          <h2 className="section-title">Recent Transactions</h2>
          <div className="recent-list">
            {recent.map((tx) => {
              const cat = getCategoryById(tx.category_id);
              return (
                <div className="recent-item" key={tx.id}>
                  <div className="recent-item-icon" style={{ background: cat.color + '22', color: cat.color }}>
                    {renderIcon(cat.icon, 18)}
                  </div>
                  <div className="recent-item-info">
                    <span className="recent-item-title">{tx.title}</span>
                    <span className="recent-item-cat">{cat.name} · {(tx.transaction_date || tx.date || '').split('T')[0]}</span>
                  </div>
                  <span className={`recent-item-amount ${tx.type}`}>
                    {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                  </span>
                </div>
              );
            })}
            {recent.length === 0 && <p className="empty-text">No transactions yet. Add one to get started!</p>}
          </div>
        </div>

        <BudgetOverview />
      </div>
    </div>
  );
}
