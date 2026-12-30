// Calculate spending for a specific category in the current month
export function getCurrentMonthSpending(transactions, categoryId) {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  return transactions
    .filter((t) => {
      if (t.type !== 'expense') return false;
      if (t.category_id !== categoryId) return false;
      const td = new Date(t.transaction_date || t.date);
      return td.getMonth() === currentMonth && td.getFullYear() === currentYear;
    })
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);
}

// Get budget status based on percentage used
export function getBudgetStatus(percentUsed) {
  if (percentUsed >= 100) {
    return { level: 'over', label: 'Over Budget', color: '#e17055' };
  } else if (percentUsed >= 90) {
    return { level: 'high', label: 'High', color: '#e67e22' };
  } else if (percentUsed >= 70) {
    return { level: 'warning', label: 'Warning', color: '#f1c40f' };
  }
  return { level: 'normal', label: 'Normal', color: '#00b894' };
}

// Get budget summary for dashboard
export function getBudgetSummary(budgets, transactions) {
  let totalBudget = 0;
  let totalSpent = 0;
  let overBudgetCount = 0;

  budgets.forEach((b) => {
    const spent = getCurrentMonthSpending(transactions, b.category_id);
    totalBudget += b.amount;
    totalSpent += spent;
    if (spent > b.amount) overBudgetCount++;
  });

  return {
    totalBudget,
    totalSpent,
    remaining: Math.max(totalBudget - totalSpent, 0),
    overBudgetCount,
    overallPercent: totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0,
  };
}
