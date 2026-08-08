import axios from "axios";
import { getAccessToken } from "./supabase";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

api.interceptors.request.use(async (config) => {
  if (config.url && config.url.startsWith("/api/")) {
    config.url = config.url.substring(4);
  }
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
