import api from "./api.js";

const buildParams = (filters = {}) => {
  const params = {};
  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;
  if (filters.groupBy) params.groupBy = filters.groupBy;
  if (filters.limit) params.limit = String(filters.limit);
  if (filters.category) params.category = filters.category;
  if (filters.productId) params.productId = filters.productId;
  if (filters.search && filters.search.trim()) {
    params.search = filters.search.trim();
  }
  return params;
};

const parseBlobError = async (err) => {
  if (err?.response?.data instanceof Blob) {
    try {
      const text = await err.response.data.text();
      const parsed = JSON.parse(text);
      if (parsed?.message) {
        err.extractedMessage = parsed.message;
      }
    } catch {
      // ignore parse failure
    }
  }
  throw err;
};

export const reportService = {
  getRevenueReport: async (filters = {}) => {
    const response = await api.get("/reports/revenue", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getExpenseReport: async (filters = {}) => {
    const response = await api.get("/reports/expenses", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getProfitReport: async (filters = {}) => {
    const response = await api.get("/reports/profit", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getProductReport: async (filters = {}) => {
    const response = await api.get("/reports/products", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getUtilizationReport: async (filters = {}) => {
    const response = await api.get("/reports/utilization", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getCustomerReport: async (filters = {}) => {
    const response = await api.get("/reports/customers", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getOutstandingReport: async (filters = {}) => {
    const response = await api.get("/reports/outstanding", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getMaintenanceReport: async (filters = {}) => {
    const response = await api.get("/reports/maintenance", {
      params: buildParams(filters),
    });
    return response.data;
  },

  exportReportCsv: async (type = "revenue", filters = {}) => {
    try {
      const response = await api.get("/reports/export", {
        params: {
          type,
          ...buildParams(filters),
        },
        responseType: "blob",
      });
      return response.data;
    } catch (err) {
      return await parseBlobError(err);
    }
  },
};

export default reportService;
