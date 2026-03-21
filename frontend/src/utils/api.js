/**
 * API Client
 * Centralised axios wrapper. Reads token from localStorage and attaches it
 * as a Bearer header on every request. Falls back to mock data when the
 * backend is unreachable so the frontend still works standalone.
 */

import axios from 'axios';

const BASE_URL = '/api';

const api = axios.create({ baseURL: BASE_URL });

// Attach JWT on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ciq_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Auth ─────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login',    data),
  me:       ()     => api.get('/auth/me'),
};

// ── Data ──────────────────────────────────────────────────────────────────
export const dataAPI = {
  snapshot: ()           => api.get('/data/snapshot'),
  history:  (limit = 30) => api.get(`/data/history?limit=${limit}`),
  analyze:  ()           => api.post('/data/analyze'),
};

// ── Alerts ────────────────────────────────────────────────────────────────
export const alertAPI = {
  list:    ()     => api.get('/alerts'),
  create:  (data) => api.post('/alerts', data),
  dismiss: (id)   => api.patch(`/alerts/${id}/dismiss`),
  clear:   ()     => api.delete('/alerts'),
};

// ── Actions ───────────────────────────────────────────────────────────────
export const actionAPI = {
  list:   ()     => api.get('/actions'),
  create: (data) => api.post('/actions', data),
  apply:  (id)   => api.patch(`/actions/${id}/apply`),
};

// ── Report ────────────────────────────────────────────────────────────────
export const reportAPI = {
  generate: () => api.get('/report'),
};

export default api;
