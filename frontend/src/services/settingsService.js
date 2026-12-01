import api from "./api.js";

export const settingsService = {
  getSettings: async () => {
    const response = await api.get("/settings");
    return response.data;
  },

  updateSettings: async (payload) => {
    const response = await api.patch("/settings", payload);
    return response.data;
  },
};

export default settingsService;
