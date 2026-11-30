import api, { setClientCsrfToken } from "./api.js";

export const authService = {
  login: async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    if (response.data?.data?.csrfToken) {
      setClientCsrfToken(response.data.data.csrfToken);
    }
    return response.data;
  },

  logout: async () => {
    const response = await api.post("/auth/logout");
    setClientCsrfToken(null);
    return response.data;
  },

  getMe: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },

  changePassword: async (passwords) => {
    const response = await api.patch("/auth/change-password", passwords);
    setClientCsrfToken(null);
    return response.data;
  },
};

export default authService;
