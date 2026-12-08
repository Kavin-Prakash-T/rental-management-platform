import axios from "axios";
import { extractErrorMessage } from "../utils/errorHandler.js";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const getCookie = (name) => {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(^|;\\s*)(" + name + ")=([^;]*)"));
  return match ? decodeURIComponent(match[3]) : null;
};

let currentCsrfToken = null;

export const setClientCsrfToken = (token) => {
  currentCsrfToken = token;
};

export const getClientCsrfToken = () => {
  return currentCsrfToken || getCookie("csrfToken");
};

const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const csrf = getClientCsrfToken();
    if (csrf && ["post", "put", "patch", "delete"].includes(config.method?.toLowerCase())) {
      config.headers["x-csrf-token"] = csrf;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    if (response.data?.data?.csrfToken) {
      setClientCsrfToken(response.data.data.csrfToken);
    }
    return response;
  },
  (error) => {
    error.extractedMessage = extractErrorMessage(error);
    const reqUrl = String(error.config?.url || "");
    if (
      error.response?.status === 401 &&
      !reqUrl.includes("/auth/") &&
      typeof window !== "undefined"
    ) {
      window.dispatchEvent(new CustomEvent("rentsphere:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export default api;
