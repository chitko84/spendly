import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const ThemeContext = createContext();
const STORAGE_KEY = 'spendly_theme';

// Clean up obsolete localStorage keys from the old localStorage-based version
function cleanupOldStorage() {
  try {
    localStorage.removeItem('spendly_transactions');
    localStorage.removeItem('spendly_budgets');
  } catch { /* ignore */ }
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch { /* ignore */ }
  return 'light';
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    cleanupOldStorage();
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
