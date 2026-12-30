import { useState } from 'react';
import { useTransactions } from '../context/TransactionContext';
import { useBudgets } from '../context/BudgetContext';
import { useCategories } from '../context/CategoryContext';
import { getCurrentMonthSpending, getBudgetStatus } from '../data/budgetHelpers';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { AlertTriangle, Target } from 'lucide-react';
import { renderIcon } from '../data/iconMap';
import CustomSelect from '../components/CustomSelect';
import './Budgets.css';

function BudgetModal({ existing, onClose, onSave }) {
  const { budgets } = useBudgets();
  const { getExpenseCategories } = useCategories();
  const expenseCategories = getExpenseCategories();
  const existingIds = existing ? [existing.category_id] : budgets.map((b) => b.category_id);
  const available = existing
    ? expenseCategories
    : expenseCategories.filter((c) => !existingIds.includes(c.id));

  const [categoryId, setCategoryId] = useState(existing?.category_id?.toString() || available[0]?.id?.toString() || '');
  const [amount, setAmount] = useState(existing?.amount?.toString() || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!categoryId || !amount || parseFloat(amount) <= 0) return;
    onSave(parseInt(categoryId), parseFloat(amount));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{existing ? 'Edit Budget' : 'New Budget'}</h2>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Category</label>
            {available.length === 0 ? (
              <div className="no-categories-msg">
                No expense categories available. <a href="/categories">Create one first.</a>
              </div>
            ) : (
              <CustomSelect
                value={categoryId}
                onChange={(val) => setCategoryId(val)}
                options={available.map((c) => ({ value: String(c.id), label: c.name }))}
                placeholder="Select category"
              />
            )}
          </div>
          <div className="form-group">
            <label>Monthly Budget ($)</label>
            <input
              type="number"
              step="0.01"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-save">{existing ? 'Save Changes' : 'Add Budget'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function BudgetCard({ budget, spent, percentUsed, status, onEdit, onDelete, getCategoryById }) {
  const cat = getCategoryById(budget.category_id);
  const remaining = Math.max(budget.amount - spent, 0);
  const isOver = spent > budget.amount;
  const overAmount = spent - budget.amount;
  const barWidth = Math.min(percentUsed, 100);

  return (
    <div className={`budget-card status-${status.level}`}>
      <div className="budget-card-header">
        <div className="budget-card-left">
          <div className="budget-card-icon" style={{ background: cat.color + '18', color: cat.color }}>
            {renderIcon(cat.icon, 20)}
          </div>
          <div className="budget-card-info">
            <span className="budget-card-name">{cat.name}</span>
            <span className="budget-card-status" style={{ color: status.color }}>{status.label}</span>
          </div>
        </div>
        <div className="budget-card-actions">
          <button className="icon-btn edit" onClick={() => onEdit(budget)} title="Edit"><FaEdit /></button>
          <button className="icon-btn delete" onClick={() => onDelete(budget.id)} title="Delete"><FaTrash /></button>
        </div>
      </div>

      <div className="budget-card-amounts">
        <span className="budget-spent">${spent.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
        <span className="budget-of"> of </span>
        <span className="budget-limit">${budget.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
      </div>

      <div className="budget-progress-track">
        <div
          className="budget-progress-fill"
          style={{
            width: `${barWidth}%`,
            background: isOver ? '#e17055' : status.color,
          }}
        />
      </div>

      <div className="budget-card-footer">
        <span className="budget-percent">{Math.round(percentUsed)}% used</span>
        {isOver ? (
          <span className="budget-remaining over">
            <AlertTriangle size={12} /> Over by ${overAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </span>
        ) : (
          <span className="budget-remaining">${remaining.toLocaleString('en-US', { minimumFractionDigits: 2 })} remaining</span>
        )}
      </div>

      {isOver && (
        <div className="budget-exceeded-banner">
          <AlertTriangle size={14} />
          <span>{cat.name} budget exceeded by ${overAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
        </div>
      )}
    </div>
  );
}

export default function Budgets() {
  const { transactions, loading: txLoading } = useTransactions();
  const { budgets, loading: budgetLoading, addBudget, updateBudget, deleteBudget } = useBudgets();
  const { categories, getExpenseCategories, getCategoryById } = useCategories();
  const [modal, setModal] = useState(null);
  const [actionError, setActionError] = useState(null);

  const loading = txLoading || budgetLoading || categories.length === 0;
  const getSpending = (categoryId) => getCurrentMonthSpending(transactions, categoryId);

  const now = new Date();
  const monthName = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });

  const expenseCategories = getExpenseCategories();

  const handleSave = async (categoryId, amount) => {
    try {
      setActionError(null);
      if (modal === 'add') await addBudget(categoryId, amount);
      else await updateBudget(modal.id, amount);
      setModal(null);
    } catch (err) {
      setActionError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      setActionError(null);
      await deleteBudget(id);
    } catch (err) {
      setActionError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="budgets-page">
        <h1 className="page-title">Budgets</h1>
        <div className="empty-text">Loading budgets...</div>
      </div>
    );
  }

  return (
    <div className="budgets-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Budgets</h1>
          <p className="page-subtitle">{monthName}</p>
        </div>
        <button className="btn-primary" onClick={() => setModal('add')} disabled={
          budgets.length >= expenseCategories.length
        }>
          <FaPlus /> Add Budget
        </button>
      </div>

      {actionError && (
        <div className="action-error"><AlertTriangle size={14} /> {actionError}</div>
      )}

      {budgets.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Target size={48} /></div>
          <h3 className="empty-state-title">No budgets created yet</h3>
          <p className="empty-state-text">Create a monthly budget to start tracking your spending.</p>
        </div>
      ) : (
        <div className="budgets-grid">
          {budgets.map((b) => {
            const spent = getSpending(b.category_id);
            const percentUsed = b.amount > 0 ? (spent / b.amount) * 100 : 0;
            const status = getBudgetStatus(percentUsed);
            return (
              <BudgetCard
                key={b.id}
                budget={b}
                spent={spent}
                percentUsed={percentUsed}
                status={status}
                onEdit={(budget) => setModal(budget)}
                onDelete={handleDelete}
                getCategoryById={getCategoryById}
              />
            );
          })}
        </div>
      )}

      {modal && (
        <BudgetModal
          existing={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
