// Jika berjalan di Vercel (production), secara default gunakan endpoint '/api' yang sama dengan domain
const API_URL = process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:5000/api');

export const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 1 hari

export const isSessionExpired = () => {
  if (typeof window === 'undefined') return false;
  const token = localStorage.getItem('token');
  if (!token) return false;

  const loginAt = localStorage.getItem('loginAt');
  if (loginAt && Date.now() - Number(loginAt) > SESSION_MAX_AGE_MS) {
    return true;
  }

  try {
    const parts = token.split('.');
    if (parts.length === 3) {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64));
      if (payload.exp && payload.exp * 1000 <= Date.now()) {
        return true;
      }
    }
  } catch {
    return true;
  }

  return false;
};

export const clearSessionStorage = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('loginAt');
};

export const fetchAPI = async (endpoint, options = {}) => {
  let token = null;
  if (typeof window !== 'undefined') {
    token = localStorage.getItem('token');
  }

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (response.status === 401 && typeof window !== 'undefined' && !endpoint.startsWith('/auth/login') && !endpoint.startsWith('/auth/register')) {
    window.dispatchEvent(new Event('auth:session-expired'));
    throw new Error(data.error || 'Sesi telah berakhir. Silakan login kembali.');
  }

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
};
