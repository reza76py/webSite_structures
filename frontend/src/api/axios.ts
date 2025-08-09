import axios from "axios";
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});
api.interceptors.response.use(
  (r) => r,
  (err) => Promise.reject(new Error(
    err?.response?.data?.error || err?.response?.data?.detail || err.message || "Request failed"
  ))
);
