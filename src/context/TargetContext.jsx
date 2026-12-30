import { createContext, useContext, useState, useCallback } from 'react';
import * as api from '../services/api';
import { useAuth } from './AuthContext';

const TargetContext = createContext();

export function TargetProvider({ children }) {
  const { user } = useAuth();
  const [targets, setTargets] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTarget = useCallback(async (month, year) => {
    if (!user) return { income_target: 0, expense_target: 0 };
    const key = `${year}-${month}`;
    try {
      setLoading(true);
      setError(null);
      const data = await api.getTarget(month, year);
      setTargets((prev) => ({ ...prev, [key]: data }));
      return data;
    } catch (err) {
      console.error('Failed to fetch target:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const saveTarget = useCallback(async (month, year, incomeTarget, expenseTarget) => {
    const key = `${year}-${month}`;
    try {
      setLoading(true);
      setError(null);
      const data = await api.upsertTarget({ month, year, incomeTarget, expenseTarget });
      setTargets((prev) => ({ ...prev, [key]: data }));
      return data;
    } catch (err) {
      console.error('Failed to save target:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getTarget = useCallback((month, year) => {
    const key = `${year}-${month}`;
    return targets[key] || { income_target: 0, expense_target: 0 };
  }, [targets]);

  return (
    <TargetContext.Provider value={{ targets, loading, error, fetchTarget, saveTarget, getTarget }}>
      {children}
    </TargetContext.Provider>
  );
}

export function useTargets() {
  const ctx = useContext(TargetContext);
  if (!ctx) throw new Error('useTargets must be used within TargetProvider');
  return ctx;
}
