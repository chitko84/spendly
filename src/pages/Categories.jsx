import { useState } from 'react';
import { useTransactions } from '../context/TransactionContext';
import { useBudgets } from '../context/BudgetContext';
import { useCategories } from '../context/CategoryContext';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { AlertCircle, Check } from 'lucide-react';
import { ICON_MAP, VALID_ICON_NAMES, renderIcon } from '../data/iconMap';
import CustomSelect from '../components/CustomSelect';
import './Categories.css';

const ICON_OPTIONS = VALID_ICON_NAMES;

const TYPE_OPTIONS = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
  { value: 'both', label: 'Both' },
];

const COLOR_PRESETS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD',
  '#98D8C8', '#B0BEC5', '#6c5ce7', '#e17055', '#00b894', '#0984e3',
  '#fd79a8', '#a29bfe', '#fdcb6e', '#636e72', '#2d3436', '#d63031',
];

function CategoryModal({ category, onClose, onSave }) {
  const [name, setName] = useState(category?.name || '');
  const [type, setType] = useState(category?.type || 'expense');
  const [icon, setIcon] = useState(category?.icon || 'CircleEllipsis');
  const [color, setColor] = useState(category?.color || '#6366F1');
  const [localError, setLocalError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);
    if (!name.trim()) {
      setLocalError('Category name is required');
      return;
    }
    try {
      await onSave({ name: name.trim(), type, icon, color });
    } catch (err) {
      setLocalError(err.message);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal category-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{category ? 'Edit Category' : 'New Category'}</h2>

        {localError && (
          <div className="action-error"><AlertCircle size={14} /> {localError}</div>
        )}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Category Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Medical"
              required
            />
          </div>

          <div className="form-group">
            <label>Category Type</label>
            <CustomSelect
              value={type}
              onChange={setType}
              options={TYPE_OPTIONS}
            />
          </div>

          <div className="form-group">
            <label>Icon</label>
            <div className="icon-picker">
              {ICON_OPTIONS.map((iconName) => (
                <button
                  key={iconName}
                  type="button"
                  className={`icon-option ${icon === iconName ? 'selected' : ''}`}
                  onClick={() => setIcon(iconName)}
                  title={iconName}
                  style={icon === iconName ? { borderColor: color, background: color + '18' } : {}}
                >
                  <span className="icon-preview" style={{ color: icon === iconName ? color : undefined }}>
                    {renderIcon(iconName, 18)}
                  </span>
                  <span className="icon-label">{iconName}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Color</label>
            <div className="color-picker-row">
              <div className="color-presets">
                {COLOR_PRESETS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`color-swatch ${color === c ? 'selected' : ''}`}
                    style={{ background: c }}
                    onClick={() => setColor(c)}
                  >
                    {color === c && <Check size={12} color="#fff" />}
                  </button>
                ))}
              </div>
              <div className="custom-color">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                />
                <span className="color-hex">{color}</span>
              </div>
            </div>
          </div>

          <div className="category-preview">
            <span className="cat-preview-icon" style={{ background: color + '18', color }}>
              {renderIcon(icon, 20)}
            </span>
            <span className="cat-preview-name">{name || 'Category Name'}</span>
            <span className="cat-preview-type">{TYPE_OPTIONS.find((t) => t.value === type)?.label}</span>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-save">{category ? 'Save Changes' : 'Add Category'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}



export default function Categories() {
  const { transactions } = useTransactions();
  const { budgets } = useBudgets();
  const { categories, loading, addCategory, updateCategory, deleteCategory } = useCategories();
  const [modal, setModal] = useState(null);
  const [actionError, setActionError] = useState(null);

  const fmt = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const categoryStats = categories.map((cat) => {
    const txs = transactions.filter((t) => t.category_id === cat.id);
    const budgetCount = budgets.filter((b) => b.category_id === cat.id).length;
    const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + parseFloat(t.amount), 0);
    const expense = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + parseFloat(t.amount), 0);
    return { ...cat, count: txs.length, income, expense, total: income + expense, budgetCount };
  }).sort((a, b) => b.count - a.count);

  const maxCount = Math.max(...categoryStats.map((c) => c.count), 1);

  const handleSave = async (data) => {
    try {
      setActionError(null);
      if (modal === 'add') {
        await addCategory(data);
      } else {
        await updateCategory(modal.id, data);
      }
      setModal(null);
    } catch (err) {
      setActionError(err.message);
      throw err;
    }
  };

  const handleDelete = async (cat) => {
    try {
      setActionError(null);
      await deleteCategory(cat.id);
    } catch (err) {
      setActionError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="categories-page">
        <h1 className="page-title">Categories</h1>
        <div className="empty-text">Loading categories...</div>
      </div>
    );
  }

  return (
    <div className="categories-page">
      <div className="page-header">
        <h1 className="page-title">Categories</h1>
        <button className="btn-primary" onClick={() => setModal('add')}>
          <FaPlus /> Add Category
        </button>
      </div>

      {actionError && (
        <div className="action-error"><AlertCircle size={14} /> {actionError}</div>
      )}

      {categoryStats.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><AlertCircle size={48} /></div>
          <h3 className="empty-state-title">No categories yet</h3>
          <p className="empty-state-text">Add a category to start organizing your transactions.</p>
        </div>
      ) : (
        <div className="categories-grid">
          {categoryStats.map((cat) => {
  
            return (
              <div className="category-card" key={cat.id} style={{ borderTopColor: cat.color }}>
                <div className="cat-card-header">
                  <div className="cat-card-icon" style={{ background: cat.color + '18', color: cat.color }}>
                    {renderIcon(cat.icon, 20)}
                  </div>
                  <div className="cat-card-info">
                    <div className="cat-card-name">{cat.name}</div>
                    <div className="cat-card-type-badge">{cat.type}</div>
                  </div>
                  <div className="cat-card-actions">
                    <button className="icon-btn edit" onClick={() => setModal(cat)} title="Edit"><FaEdit /></button>
                    <button className="icon-btn delete" onClick={() => handleDelete(cat)} title="Delete"><FaTrash /></button>
                  </div>
                </div>
                <div className="cat-card-stats">
                  <div className="cat-stat">
                    <span className="cat-stat-label">Transactions</span>
                    <span className="cat-stat-value">{cat.count}</span>
                  </div>
                  <div className="cat-stat">
                    <span className="cat-stat-label">Income</span>
                    <span className="cat-stat-value income">{fmt(cat.income)}</span>
                  </div>
                  <div className="cat-stat">
                    <span className="cat-stat-label">Expenses</span>
                    <span className="cat-stat-value expense">{fmt(cat.expense)}</span>
                  </div>
                </div>
                {cat.count > 0 && (
                  <div className="cat-card-bar">
                    <div
                      className="cat-bar-fill"
                      style={{
                        width: `${Math.min((cat.count / maxCount) * 100, 100)}%`,
                        background: cat.color,
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {modal && (
        <CategoryModal
          category={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
