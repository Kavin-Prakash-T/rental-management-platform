import api from "./api.js";

const buildCleanParams = (filters = {}) => {
  const params = {};
  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;
  if (filters.year) params.year = String(filters.year);
  if (filters.limit) params.limit = String(filters.limit);
  if (filters.groupBy) params.groupBy = filters.groupBy;
  if (filters.category) params.category = filters.category;
  if (filters.productId) params.productId = filters.productId;
  return params;
};

export const dashboardService = {
  getSummary: async (filters = {}) => {
    const response = await api.get("/dashboard/summary", {
      params: buildCleanParams(filters),
    });
    return response.data;
  },

  getActivity: async (limit = 10) => {
    const response = await api.get("/dashboard/activity", {
      params: { limit: String(limit) },
    });
    return response.data;
  },

  getRevenueAnalytics: async (filters = {}) => {
    const response = await api.get("/reports/revenue", {
      params: buildCleanParams(filters),
    });
    return response.data;
  },

  getExpenseAnalytics: async (filters = {}) => {
    const response = await api.get("/reports/expenses", {
      params: buildCleanParams(filters),
    });
    return response.data;
  },

  getProfitAnalytics: async (filters = {}) => {
    const response = await api.get("/reports/profit", {
      params: buildCleanParams(filters),
    });
    return response.data;
  },

  getProductPerformance: async (filters = {}) => {
    const response = await api.get("/reports/products", {
      params: buildCleanParams(filters),
    });
    return response.data;
  },

  getUtilizationAnalytics: async (filters = {}) => {
    const response = await api.get("/reports/utilization", {
      params: buildCleanParams(filters),
    });
    return response.data;
  },

  getMaintenanceAnalytics: async (filters = {}) => {
    const response = await api.get("/reports/maintenance", {
      params: buildCleanParams(filters),
    });
    return response.data;
  },

  exportReportCsv: async (type = "revenue", filters = {}) => {
    const response = await api.get("/reports/export", {
      params: {
        type,
        ...buildCleanParams(filters),
      },
      responseType: "blob",
    });
    return response.data;
  },
};

export default dashboardService;
