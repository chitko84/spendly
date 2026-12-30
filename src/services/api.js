const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getToken() {
  try {
    return localStorage.getItem('spendly_token');
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const url = `${API_URL}${path}`;
  const token = getToken();

  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = { headers, ...options };

  const res = await fetch(url, config);
  const json = await res.json();

  if (!res.ok) {
    const error = new Error(json.message || 'Request failed');
    error.status = res.status;
    throw error;
  }

  return json;
}

// ── Auth ──

export async function register(name, email, password) {
  const res = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  if (res.data?.token) {
    localStorage.setItem('spendly_token', res.data.token);
  }
  return res.data;
}

export async function login(email, password) {
  const res = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (res.data?.token) {
    localStorage.setItem('spendly_token', res.data.token);
  }
  return res.data;
}

export async function getMe() {
  const res = await request('/auth/me');
  return res.data;
}

export async function updateProfile(name, email) {
  const res = await request('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify({ name, email }),
  });
  return res.data;
}

export async function changePassword(currentPassword, newPassword) {
  const res = await request('/auth/password', {
    method: 'PUT',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  return res.data;
}

export function logout() {
  localStorage.removeItem('spendly_token');
}

export function isAuthenticated() {
  return !!getToken();
}

// ── Transactions ──

export async function getTransactions() {
  const res = await request('/transactions');
  return res.data;
}

export async function getTransaction(id) {
  const res = await request(`/transactions/${id}`);
  return res.data;
}

export async function createTransaction(tx) {
  const res = await request('/transactions', {
    method: 'POST',
    body: JSON.stringify(tx),
  });
  return res.data;
}

export async function updateTransaction(id, tx) {
  const res = await request(`/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(tx),
  });
  return res.data;
}

export async function deleteTransaction(id) {
  await request(`/transactions/${id}`, { method: 'DELETE' });
}

// ── Budgets ──

export async function getBudgets(month, year) {
  let path = '/budgets';
  const params = new URLSearchParams();
  if (month) params.set('month', month);
  if (year) params.set('year', year);
  const qs = params.toString();
  if (qs) path += `?${qs}`;
  const res = await request(path);
  return res.data;
}

export async function createBudget(budget) {
  const res = await request('/budgets', {
    method: 'POST',
    body: JSON.stringify(budget),
  });
  return res.data;
}

export async function updateBudget(id, data) {
  const res = await request(`/budgets/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return res.data;
}

export async function deleteBudget(id) {
  await request(`/budgets/${id}`, { method: 'DELETE' });
}

// ── Categories ──

export async function getCategories() {
  const res = await request('/categories');
  return res.data;
}

export async function getCategory(id) {
  const res = await request(`/categories/${id}`);
  return res.data;
}

export async function createCategory(category) {
  const res = await request('/categories', {
    method: 'POST',
    body: JSON.stringify(category),
  });
  return res.data;
}

export async function updateCategory(id, category) {
  const res = await request(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(category),
  });
  return res.data;
}

export async function deleteCategory(id) {
  await request(`/categories/${id}`, { method: 'DELETE' });
}

export async function getValidIcons() {
  const res = await request('/categories/icons');
  return res.data;
}

// ── Targets ──

export async function getTargets(month, year) {
  let path = '/targets';
  const params = new URLSearchParams();
  if (month) params.set('month', month);
  if (year) params.set('year', year);
  const qs = params.toString();
  if (qs) path += `?${qs}`;
  const res = await request(path);
  return res.data;
}

export async function getTarget(month, year) {
  const res = await request(`/targets/${month}/${year}`);
  return res.data;
}

export async function upsertTarget(data) {
  const res = await request('/targets', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return res.data;
}

export async function deleteTarget(month, year) {
  await request(`/targets/${month}/${year}`, { method: 'DELETE' });
}

// ── Health ──

export async function getHealth() {
  return await request('/health');
}
