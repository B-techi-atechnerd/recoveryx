// Derive API base URL with safe fallbacks:
// - If VITE_API_BASE_URL is provided at build time, use it (trim trailing slash).
// - In production without VITE_API_BASE_URL, fallback to current origin (useful when backend is served from the same host).
// - In development, default to localhost:3000
export const API_BASE_URL = (() => {
  const env = import.meta.env.VITE_API_BASE_URL;
  if (env) return env.replace(/\/$/, '');

  if (import.meta.env.PROD) {
    if (typeof window !== 'undefined') {
      console.warn('VITE_API_BASE_URL not set. Using current origin as API base; ensure backend is deployed or set VITE_API_BASE_URL in Netlify.');
      return window.location.origin;
    }
    return '';
  }

  return 'http://localhost:3000';
})();

export const API_URL = `${API_BASE_URL}/api`;
