import { useState, useEffect } from 'react';
import { useTransactions } from '../context/TransactionContext';
import { useTargets } from '../context/TargetContext';
import { Target, TrendingUp, TrendingDown, Check, AlertTriangle } from 'lucide-react';
import './Targets.css';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function Targets() {
  const { transactions } = useTransactions();
  const { fetchTarget, saveTarget, getTarget, loading } = useTargets();

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [incomeTarget, setIncomeTarget] = useState('');
  const [expenseTarget, setExpenseTarget] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  // Load target for selected month
  useEffect(() => {
    fetchTarget(selectedMonth, selectedYear).catch(() => {});
  }, [selectedMonth, selectedYear, fetchTarget]);

  // Populate form when target loads
  useEffect(() => {
    const target = getTarget(selectedMonth, selectedYear);
    setIncomeTarget(target.income_target > 0 ? target.income_target.toString() : '');
    setExpenseTarget(target.expense_target > 0 ? target.expense_target.toString() : '');
  }, [selectedMonth, selectedYear, getTarget]);

  // Calculate actuals for selected month
  const monthTransactions = transactions.filter((t) => {
    const td = new Date(t.transaction_date || t.date);
    return td.getMonth() + 1 === selectedMonth && td.getFullYear() === selectedYear;
  });

  const actualIncome = monthTransactions
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + parseFloat(t.amount), 0);

  const actualExpense = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + parseFloat(t.amount), 0);

  const incTarget = parseFloat(incomeTarget) || 0;
  const expTarget = parseFloat(expenseTarget) || 0;

  const incomePercent = incTarget > 0 ? (actualIncome / incTarget) * 100 : 0;
  const expensePercent = expTarget > 0 ? (actualExpense / expTarget) * 100 : 0;

  const fmt = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      await saveTarget(selectedMonth, selectedYear, parseFloat(incomeTarget) || 0, parseFloat(expenseTarget) || 0);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Year options
  const yearOptions = [];
  for (let y = now.getFullYear() - 2; y <= now.getFullYear() + 1; y++) {
    yearOptions.push(y);
  }

  return (
    <div className="targets-page">
      <h1 className="page-title">Income & Expense Targets</h1>

      <div className="targets-selector">
        <select value={selectedMonth} onChange={(e) => setSelectedMonth(parseInt(e.target.value))} className="filter-select">
          {MONTHS.map((m, i) => (
            <option key={i + 1} value={i + 1}>{m}</option>
          ))}
        </select>
        <select value={selectedYear} onChange={(e) => setSelectedYear(parseInt(e.target.value))} className="filter-select">
          {yearOptions.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="action-error"><AlertTriangle size={14} /> {error}</div>
      )}

      <div className="targets-grid">
        {/* Income Target Card */}
        <div className="target-card income">
          <div className="target-card-header">
            <div className="target-card-icon income-icon">
              <TrendingUp size={22} />
            </div>
            <h2 className="target-card-title">Income Target</h2>
          </div>
          <div className="target-input-group">
            <span className="target-currency">$</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={incomeTarget}
              onChange={(e) => setIncomeTarget(e.target.value)}
              placeholder="0.00"
              className="target-input"
            />
          </div>
          <div className="target-actual">
            <span className="target-actual-label">Actual Income</span>
            <span className="target-actual-value income">{fmt(actualIncome)}</span>
          </div>
          {incTarget > 0 && (
            <div className="target-progress-section">
              <div className="target-progress-header">
                <span>{Math.min(Math.round(incomePercent), 100)}% achieved</span>
                <span className="target-progress-amounts">{fmt(actualIncome)} / {fmt(incTarget)}</span>
              </div>
              <div className="target-progress-track">
                <div
                  className="target-progress-fill income"
                  style={{ width: `${Math.min(incomePercent, 100)}%` }}
                />
              </div>
              {incomePercent >= 100 ? (
                <div className="target-status achieved">
                  <Check size={14} /> Target achieved!
                </div>
              ) : (
                <div className="target-status remaining">
                  {fmt(incTarget - actualIncome)} remaining
                </div>
              )}
            </div>
          )}
        </div>

        {/* Expense Target Card */}
        <div className="target-card expense">
          <div className="target-card-header">
            <div className="target-card-icon expense-icon">
              <TrendingDown size={22} />
            </div>
            <h2 className="target-card-title">Expense Target</h2>
          </div>
          <div className="target-input-group">
            <span className="target-currency">$</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={expenseTarget}
              onChange={(e) => setExpenseTarget(e.target.value)}
              placeholder="0.00"
              className="target-input"
            />
          </div>
          <div className="target-actual">
            <span className="target-actual-label">Actual Spending</span>
            <span className="target-actual-value expense">{fmt(actualExpense)}</span>
          </div>
          {expTarget > 0 && (
            <div className="target-progress-section">
              <div className="target-progress-header">
                <span>{Math.min(Math.round(expensePercent), 100)}% used</span>
                <span className="target-progress-amounts">{fmt(actualExpense)} / {fmt(expTarget)}</span>
              </div>
              <div className="target-progress-track">
                <div
                  className={`target-progress-fill ${expensePercent >= 100 ? 'over' : 'expense'}`}
                  style={{ width: `${Math.min(expensePercent, 100)}%` }}
                />
              </div>
              {expensePercent >= 100 ? (
                <div className="target-status exceeded">
                  <AlertTriangle size={14} /> Over budget by {fmt(actualExpense - expTarget)}
                </div>
              ) : (
                <div className="target-status remaining">
                  {fmt(expTarget - actualExpense)} remaining
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="targets-save-section">
        <button
          className="btn-primary targets-save-btn"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Targets'}
        </button>
      </div>
    </div>
  );
}
