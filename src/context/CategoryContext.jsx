import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '../services/api';

const CategoryContext = createContext();

export function CategoryProvider({ children }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCategories = useCallback(async () => {
    try {
      setError(null);
      const data = await api.getCategories();
      setCategories(data);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const addCategory = async (category) => {
    try {
      const created = await api.createCategory(category);
      setCategories((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      return created;
    } catch (err) {
      console.error('Failed to create category:', err);
      throw err;
    }
  };

  const updateCategory = async (id, category) => {
    try {
      const updated = await api.updateCategory(id, category);
      setCategories((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c)).sort((a, b) => a.name.localeCompare(b.name))
      );
      return updated;
    } catch (err) {
      console.error('Failed to update category:', err);
      throw err;
    }
  };

  const deleteCategory = async (id) => {
    try {
      await api.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error('Failed to delete category:', err);
      throw err;
    }
  };

  const getCategoryById = (id) => {
    return categories.find((c) => c.id === id) || categories[categories.length - 1] || { id: 0, name: 'Unknown', color: '#B0BEC5', icon: 'CircleEllipsis', slug: 'other' };
  };

  const getCategoryBySlug = (slug) => {
    return categories.find((c) => c.slug === slug) || categories[categories.length - 1] || { id: 0, name: 'Unknown', color: '#B0BEC5', icon: 'CircleEllipsis', slug: 'other' };
  };

  const getExpenseCategories = () => {
    return categories.filter((c) => c.type === 'expense' || c.type === 'both');
  };

  const getIncomeCategories = () => {
    return categories.filter((c) => c.type === 'income' || c.type === 'both');
  };

  return (
    <CategoryContext.Provider
      value={{
        categories,
        loading,
        error,
        addCategory,
        updateCategory,
        deleteCategory,
        getCategoryById,
        getCategoryBySlug,
        getExpenseCategories,
        getIncomeCategories,
        refreshCategories: fetchCategories,
      }}
    >
      {children}
    </CategoryContext.Provider>
  );
}

export function useCategories() {
  const ctx = useContext(CategoryContext);
  if (!ctx) throw new Error('useCategories must be used within CategoryProvider');
  return ctx;
}
