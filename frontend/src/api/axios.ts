import axios from "axios";

export const api = axios.create({
  baseURL: "", // same-origin; no CORS needed in production
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const msg =
      err?.response?.data?.error ||
      err?.response?.data?.detail ||
      err?.message ||
      "Request failed";
    return Promise.reject(new Error(msg));
  }
);
