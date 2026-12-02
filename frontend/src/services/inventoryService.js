import api from "./api.js";

export const inventoryService = {
  checkAvailability: async ({ startDate, endDate, items }, signal) => {
    const response = await api.post(
      "/inventory/check-availability",
      { startDate, endDate, items },
      { signal }
    );
    return response.data;
  },

  getInventoryOverview: async (filters = {}) => {
    const params = {};
    if (filters.category) params.category = filters.category;
    if (filters.search) params.search = filters.search;
    if (filters.page) params.page = String(filters.page);
    if (filters.limit) params.limit = String(filters.limit);
    const response = await api.get("/inventory", { params });
    return response.data;
  },

  getOverdueRentals: async () => {
    const response = await api.get("/inventory/overdue");
    return response.data;
  },

  getProductInventoryDetail: async (productId, params = {}) => {
    const response = await api.get(`/inventory/${productId}`, { params });
    return response.data;
  },
};

export default inventoryService;
