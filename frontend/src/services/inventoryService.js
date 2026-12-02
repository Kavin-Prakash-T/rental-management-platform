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
    if (filters.search && filters.search.trim()) params.search = filters.search.trim();
    if (filters.page) params.page = String(filters.page);
    if (filters.limit) params.limit = String(filters.limit);
    if (filters.sortBy) params.sortBy = filters.sortBy;
    if (filters.sortOrder) params.sortOrder = filters.sortOrder;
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
