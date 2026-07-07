import axios from "axios";

// Was hardcoded to a different port (8000) than services/api.js (8001),
// so OTP calls were silently hitting the wrong backend. Now uses the
// same env-configurable base URL as the rest of the app.
const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

export const sendOTP = (phone) => {
  return axios.post(`${API}/otp/send`, {
    phone,
  });
};

export const verifyOTP = (phone, otp) => {
  return axios.post(`${API}/otp/verify`, {
    phone,
    otp,
  });
};