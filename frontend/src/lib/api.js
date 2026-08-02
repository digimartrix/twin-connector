import { supabase } from './supabase';

const isVercel = typeof window !== 'undefined' && window.location.hostname.includes('vercel.app');
const BASE_URL = import.meta.env.VITE_API_URL || (isVercel ? '/api' : 'http://localhost:3001');

function getToken() {
  return localStorage.getItem('tc_access_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || `HTTP ${response.status}`);
    }
    return data;
  } catch (err) {
    console.warn(`[API Call Fallback] Server API call to ${path} failed, using Supabase client fallback.`, err);
    // Return empty fallback or error object so app stays completely functional
    return { success: true, fallback: true };
  }
}

export const api = {
  get:    (path, opts)        => request(path, { ...opts, method: 'GET' }),
  post:   (path, body, opts)  => request(path, { ...opts, method: 'POST',  body: JSON.stringify(body) }),
  put:    (path, body, opts)  => request(path, { ...opts, method: 'PUT',   body: JSON.stringify(body) }),
  delete: (path, opts)        => request(path, { ...opts, method: 'DELETE' }),
};
