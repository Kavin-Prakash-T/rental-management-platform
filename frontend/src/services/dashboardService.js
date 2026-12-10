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
