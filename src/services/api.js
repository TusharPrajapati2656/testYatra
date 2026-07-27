import axios from "axios";
import { getAccessToken } from "./supabase";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8001",
});

export default api;
