import { useState } from 'react';
import { useTransactions } from '../context/TransactionContext';
import { useCategories } from '../context/CategoryContext';
import { FaPlus, FaEdit, FaTrash, FaSearch } from 'react-icons/fa';
import { AlertCircle, PlusCircle } from 'lucide-react';
import { renderIcon } from '../data/iconMap';
import CustomSelect from '../components/CustomSelect';
import './Transactions.css';

function TransactionModal({ transaction, onClose, onSave }) {
  const { categories, getExpenseCategories, getIncomeCategories } = useCategories();
  const expenseCats = getExpenseCategories();
  const incomeCats = getIncomeCategories();

  const formatDate = (d) => {
    if (!d) return new Date().toISOString().split('T')[0];
    if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
    return d.split('T')[0];
  };

  const [form, setForm] = useState(
    transaction
      ? { ...transaction, categoryId: transaction.category_id, date: formatDate(transaction.transaction_date || transaction.date) }
      : { title: '', amount: '', type: 'expense', categoryId: expenseCats[0]?.id || '', date: new Date().toISOString().split('T')[0], note: '' }
  );

  const set = (field) => (e) => {
    const val = e.target.value;
    if (field === 'type') {
      const cats = val === 'income' ? incomeCats : expenseCats;
      const newCategoryId = cats.length > 0 ? cats[0].id : '';
      setForm({ ...form, type: val, categoryId: newCategoryId });
    } else {
      setForm({ ...form, [field]: val });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.amount || !form.date || !form.categoryId) return;
    onSave({
      title: form.title,
      amount: parseFloat(form.amount),
      type: form.type,
      categoryId: parseInt(form.categoryId),
      transaction_date: form.date,
      note: form.note || '',
    });
  };

  const activeCategories = form.type === 'income' ? incomeCats : expenseCats;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{transaction ? 'Edit Transaction' : 'New Transaction'}</h2>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Title</label>
            <input type="text" value={form.title} onChange={set('title')} placeholder="e.g. Grocery shopping" required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Amount ($)</label>
              <input type="number" step="0.01" min="0" value={form.amount} onChange={set('amount')} placeholder="0.00" required />
            </div>
            <div className="form-group">
              <label>Type</label>
              <CustomSelect
                value={form.type}
                onChange={(val) => {
                  const cats = val === 'income' ? incomeCats : expenseCats;
                  const newCategoryId = cats.length > 0 ? cats[0].id : '';
                  setForm({ ...form, type: val, categoryId: newCategoryId });
                }}
                options={[{ value: 'expense', label: 'Expense' }, { value: 'income', label: 'Income' }]}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Category</label>
              {activeCategories.length === 0 ? (
                <div className="no-categories-msg">
                  No categories available. <a href="/categories">Create a category first.</a>
                </div>
              ) : (
                <CustomSelect
                  value={form.categoryId}
                  onChange={(val) => setForm({ ...form, categoryId: val })}
                  options={activeCategories.map((c) => ({ value: c.id, label: c.name }))}
                  placeholder="Select category"
                />
              )}
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={form.date || form.transaction_date} onChange={set('date')} required />
            </div>
          </div>
          <div className="form-group">
            <label>Note (optional)</label>
            <textarea value={form.note} onChange={set('note')} rows={2} placeholder="Add a note..." />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-save">{transaction ? 'Save Changes' : 'Add Transaction'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Transactions() {
  const { transactions, loading, addTransaction, updateTransaction, deleteTransaction } = useTransactions();
  const { categories, getCategoryById } = useCategories();
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [actionError, setActionError] = useState(null);

  const catMap = {};
  categories.forEach((c) => { catMap[c.id] = c; });

  const getCat = (id) => catMap[id] || { id: 0, name: 'Unknown', color: '#B0BEC5', icon: 'CircleEllipsis' };

  const filtered = transactions
    .filter((t) => filterType === 'all' || t.type === filterType)
    .filter((t) => filterCategory === 'all' || t.category_id === parseInt(filterCategory))
    .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.transaction_date || b.date) - new Date(a.transaction_date || a.date));

  const fmt = (n) => '$' + parseFloat(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const handleSave = async (tx) => {
    try {
      setActionError(null);
      if (modal === 'add') await addTransaction(tx);
      else await updateTransaction({ ...tx, id: modal.id });
      setModal(null);
    } catch (err) {
      setActionError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      setActionError(null);
      await deleteTransaction(id);
    } catch (err) {
      setActionError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="transactions-page">
        <h1 className="page-title">Transactions</h1>
        <div className="empty-text">Loading transactions...</div>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="transactions-page">
        <div className="page-header">
          <h1 className="page-title">Transactions</h1>
          <button className="btn-primary" onClick={() => setModal('add')}>
            <FaPlus /> Add Transaction
          </button>
        </div>
        <div className="empty-state">
          <div className="empty-state-icon"><PlusCircle size={48} /></div>
          <h3 className="empty-state-title">No transactions yet</h3>
          <p className="empty-state-text">Add your first income or expense to get started.</p>
        </div>
        {modal && (
          <TransactionModal
            transaction={modal === 'add' ? null : modal}
            onClose={() => setModal(null)}
            onSave={handleSave}
          />
        )}
      </div>
    );
  }

  return (
    <div className="transactions-page">
      <div className="page-header">
        <h1 className="page-title">Transactions</h1>
        <button className="btn-primary" onClick={() => setModal('add')}>
          <FaPlus /> Add Transaction
        </button>
      </div>

      {actionError && (
        <div className="action-error"><AlertCircle size={14} /> {actionError}</div>
      )}

      <div className="filters-bar">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <CustomSelect
          value={filterType}
          onChange={setFilterType}
          options={[{ value: 'all', label: 'All Types' }, { value: 'income', label: 'Income' }, { value: 'expense', label: 'Expense' }]}
        />
        <CustomSelect
          value={filterCategory}
          onChange={setFilterCategory}
          options={[{ value: 'all', label: 'All Categories' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
        />
      </div>

      <div className="transactions-table-wrap">
        <table className="transactions-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Date</th>
              <th>Note</th>
              <th className="text-right">Amount</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((tx) => {
              const cat = getCat(tx.category_id);
              return (
                <tr key={tx.id}>
                  <td className="td-title">{tx.title}</td>
                  <td>
                    <span className="category-badge" style={{ background: cat.color + '18', color: cat.color }}>
                      {renderIcon(cat.icon, 13)} {cat.name}
                    </span>
                  </td>
                  <td className="td-date">{(tx.transaction_date || tx.date || '').split('T')[0]}</td>
                  <td className="td-note">{tx.note || '—'}</td>
                  <td className={`td-amount ${tx.type}`}>
                    {tx.type === 'income' ? '+' : '−'}{fmt(tx.amount)}
                  </td>
                  <td className="td-actions">
                    <button className="icon-btn edit" onClick={() => setModal(tx)} title="Edit"><FaEdit /></button>
                    <button className="icon-btn delete" onClick={() => handleDelete(tx.id)} title="Delete"><FaTrash /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="empty-text">No transactions match your filters.</p>}
      </div>

      {modal && (
        <TransactionModal
          transaction={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
