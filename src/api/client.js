import axios from 'axios';

// Switch automatically between Mock Mode and real Spring Boot REST API
export const API_BASE_URL = (import.meta.env.VITE_API_URL || '').trim();
export const IS_MOCK_MODE = !API_BASE_URL;

export const TOKEN_KEY = 'firstgear_jwt_token';
export const USER_KEY = 'firstgear_auth_user';

export const apiClient = axios.create({
  baseURL: API_BASE_URL || '/api/v1',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT Bearer token to every outgoing REST request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Centralized 401 handler (clears stale token so user returns cleanly to Login)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      if (window.location.pathname !== '/login') {
        window.dispatchEvent(new CustomEvent('firstgear:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Small helper to simulate realistic mobile network latency in mock mode
 * without making the app feel sluggish on budget Android phones.
 */
export function mockDelay(ms = 180) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
