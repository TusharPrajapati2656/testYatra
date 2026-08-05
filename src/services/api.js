import axios from "axios";
import { getAccessToken } from "./supabase";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
});

api.interceptors.request.use(async (config) => {
  try {
    const token = (await getAccessToken().catch(() => null)) || localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (err) {
    // continue without token if session check fails
  }
  return config;
});

export default api;
