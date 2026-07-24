import axios from "axios";

const api = axios.create({
  // In dev, Vite proxies /api to travel_backend:3000, avoiding CORS issues.
  // Set VITE_API_URL only when the frontend and backend are deployed separately.
  baseURL: (import.meta.env.VITE_API_URL || "").replace(/\/$/, ""),
  // Prevent a stalled upstream provider from leaving the UI on a permanent
  // loading state. TekTravel searches can be slow, hence the generous limit.
  timeout: Number(import.meta.env.VITE_API_TIMEOUT_MS || 45000),
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/')) {
      localStorage.removeItem('token');
    }
    return Promise.reject(error);
  },
);

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
