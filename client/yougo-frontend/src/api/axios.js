import axios from 'axios';

function resolveBaseURL() {
  const envVal = (import.meta?.env?.VITE_API_BASE_URL ?? '').toString().trim();
  if (!envVal) return 'http://localhost:8000';
  // Add protocol if user provided host without it
  const withProtocol = /^https?:\/\//i.test(envVal) ? envVal : `http://${envVal}`;
  try {
    // Validate URL format
    // eslint-disable-next-line no-new
    new URL(withProtocol);
    return withProtocol;
  } catch (_) {
    console.warn("Invalid VITE_API_BASE_URL, falling back to 'http://localhost:8000'", envVal);
    return 'http://localhost:8000';
  }
}

const api = axios.create({
  baseURL: resolveBaseURL(),
});

api.interceptors.request.use((config) => {
  const raw = localStorage.getItem('token');
  const token = raw && raw !== 'null' && raw !== 'undefined' ? raw : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      // Clear invalid token to avoid infinite 401s
      localStorage.removeItem('token');
    }
    return Promise.reject(err);
  }
);

export default api;


