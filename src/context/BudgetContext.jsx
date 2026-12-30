import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '../services/api';
import { useAuth } from './AuthContext';

const BudgetContext = createContext();

export function BudgetProvider({ children }) {
  const { user } = useAuth();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBudgets = useCallback(async () => {
    if (!user) {
      setBudgets([]);
      setLoading(false);
      return;
    }
    try {
      setError(null);
      const now = new Date();
      const data = await api.getBudgets(now.getMonth() + 1, now.getFullYear());
      setBudgets(data);
    } catch (err) {
      console.error('Failed to fetch budgets:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    setLoading(true);
    fetchBudgets();
  }, [fetchBudgets]);

  const addBudget = async (categoryId, amount) => {
    try {
      const now = new Date();
      const created = await api.createBudget({
        categoryId,
        amount,
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      });
      setBudgets((prev) => [...prev, created]);
      return created;
    } catch (err) {
      console.error('Failed to create budget:', err);
      throw err;
    }
  };

  const updateBudget = async (id, amount) => {
    try {
      const updated = await api.updateBudget(id, { amount });
      setBudgets((prev) =>
        prev.map((b) => (b.id === updated.id ? updated : b))
      );
      return updated;
    } catch (err) {
      console.error('Failed to update budget:', err);
      throw err;
    }
  };

  const deleteBudget = async (id) => {
    try {
      await api.deleteBudget(id);
      setBudgets((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      console.error('Failed to delete budget:', err);
      throw err;
    }
  };

  return (
    <BudgetContext.Provider
      value={{ budgets, loading, error, addBudget, updateBudget, deleteBudget }}
    >
      {children}
    </BudgetContext.Provider>
  );
}

export function useBudgets() {
  const ctx = useContext(BudgetContext);
  if (!ctx) throw new Error('useBudgets must be used within BudgetProvider');
  return ctx;
}
