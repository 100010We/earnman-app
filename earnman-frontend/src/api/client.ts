const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function request(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('earnman_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(error.detail || 'Request failed');
  }

  return res.json();
}

// Auth
export const registerUser = (data: { name: string; email: string; password: string; phone?: string; location?: string }) =>
  request('/api/users/register', { method: 'POST', body: JSON.stringify(data) });

export const loginUser = (data: { email: string; password: string }) =>
  request('/api/users/login', { method: 'POST', body: JSON.stringify(data) });

export const getMe = () => request('/api/users/me');

export const getDashboard = (userId: number) => request(`/api/users/${userId}/dashboard`);

// Tasks
export const getTasks = (params?: Record<string, string>) => {
  const query = params ? '?' + new URLSearchParams(params).toString() : '';
  return request(`/api/tasks/${query}`);
};

export const getTask = (id: number) => request(`/api/tasks/${id}`);

export const createTask = (data: { title: string; description: string; category: string; location: string; budget: number }) =>
  request('/api/tasks/', { method: 'POST', body: JSON.stringify(data) });

export const acceptTask = (id: number) => request(`/api/tasks/${id}/accept`, { method: 'POST' });

export const startTask = (id: number) => request(`/api/tasks/${id}/start`, { method: 'POST' });

export const completeTask = (id: number) => request(`/api/tasks/${id}/complete`, { method: 'POST' });

export const payForTask = (id: number) => request(`/api/tasks/${id}/pay`, { method: 'POST' });

export const deleteTask = (id: number) => request(`/api/tasks/${id}`, { method: 'DELETE' });

export const getTaskCategories = () => request('/api/tasks/categories');

// Marketplace
export const getItems = (params?: Record<string, string>) => {
  const query = params ? '?' + new URLSearchParams(params).toString() : '';
  return request(`/api/items/${query}`);
};

export const getItem = (id: number) => request(`/api/items/${id}`);

export const createItem = (data: { title: string; description: string; category: string; price: number; condition?: string; image_url?: string }) =>
  request('/api/items/', { method: 'POST', body: JSON.stringify(data) });

export const purchaseItem = (id: number) => request(`/api/items/${id}/purchase`, { method: 'POST' });

export const deleteItem = (id: number) => request(`/api/items/${id}`, { method: 'DELETE' });

export const getItemCategories = () => request('/api/items/categories');
