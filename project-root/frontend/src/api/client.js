import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const api = axios.create({ baseURL: API_BASE_URL });

// Attach access token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (import.meta.env.DEV) {
    console.debug("[API request]", config.method, config.baseURL + config.url, config.data);
  }
  return config;
});

// Auto-refresh access token on 401, then retry the original request once
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem("refresh_token");
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refresh_token: refreshToken,
          });
          localStorage.setItem("access_token", data.access_token);
          localStorage.setItem("refresh_token", data.refresh_token);
          originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
          return api(originalRequest);
        } catch (refreshError) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          window.location.href = "/login";
        }
      }
    }
    if (import.meta.env.DEV) {
      console.error("[API error]", error.response?.status, error.response?.data || error.message);
    }
    return Promise.reject(error);
  }
);

export default api;

// ---- Auth API calls ----
export const registerUser = (payload) => api.post("/auth/register", payload);
export const loginUser = (payload) => api.post("/auth/login", payload);
export const getMe = () => api.get("/auth/me");
export const socialLogin = (auth0_access_token) =>
  api.post("/auth/social/login", { auth0_access_token });

// ---- Product / Cart API calls ----
export const listProducts = () => api.get("/products/");
export const addToCart = (product_id, quantity = 1) => {
  if (!product_id) {
    throw new Error("Missing product_id when adding item to cart");
  }
  return api.post("/cart/", { product_id, quantity });
};
export const getCart = () => api.get("/cart/");
