import api from "./api.js";

const buildParams = (filters = {}) => {
  const params = {};
  if (filters.product) params.product = filters.product;
  if (filters.status) params.status = filters.status;
  if (filters.maintenanceType) params.maintenanceType = filters.maintenanceType;
  if (filters.search && filters.search.trim()) {
    params.search = filters.search.trim();
  }
  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;
  if (filters.page) params.page = String(filters.page);
  if (filters.limit) params.limit = String(filters.limit);
  if (filters.sortBy) params.sortBy = filters.sortBy;
  if (filters.sortOrder) params.sortOrder = filters.sortOrder;
  return params;
};

export const maintenanceService = {
  getMaintenanceList: async (filters = {}) => {
    const response = await api.get("/maintenance", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getMaintenanceById: async (id) => {
    const response = await api.get(`/maintenance/${id}`);
    return response.data;
  },

  createMaintenance: async (payload) => {
    const response = await api.post("/maintenance", payload);
    return response.data;
  },

  updateMaintenance: async (id, payload) => {
    const response = await api.patch(`/maintenance/${id}`, payload);
    return response.data;
  },

  startMaintenance: async (id) => {
    const response = await api.post(`/maintenance/${id}/start`);
    return response.data;
  },

  completeMaintenance: async (id, payload = {}) => {
    const response = await api.post(`/maintenance/${id}/complete`, payload);
    return response.data;
  },

  cancelMaintenance: async (id) => {
    const response = await api.post(`/maintenance/${id}/cancel`);
    return response.data;
  },
};

export default maintenanceService;
