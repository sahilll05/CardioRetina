import axios from 'axios';

const rawBase = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
// Normalize: if user provided URL with /api/v1, strip it so API_BASE_URL is clean and API_URL doesn't double-nest
export const API_BASE_URL = rawBase.endsWith('/api/v1') ? rawBase.slice(0, -7) : rawBase;
export const API_URL = API_BASE_URL ? `${API_BASE_URL}/api/v1` : '';
export const HAS_REMOTE_API = Boolean(API_BASE_URL);

export const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/** Multipart form helper for optional stateless ML inference uploads */
export const apiUpload = axios.create({
  baseURL: API_URL,
  timeout: 120000,
});
