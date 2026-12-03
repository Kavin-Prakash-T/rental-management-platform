import api from "./api.js";

const buildParams = (filters = {}) => {
  const params = {};
  if (filters.booking) params.booking = filters.booking;
  if (filters.status) params.status = filters.status;
  if (filters.paymentResponsibility) {
    params.paymentResponsibility = filters.paymentResponsibility;
  }
  if (filters.paymentStatus) params.paymentStatus = filters.paymentStatus;
  if (filters.search && filters.search.trim()) {
    params.search = filters.search.trim();
  }
  if (filters.page) params.page = String(filters.page);
  if (filters.limit) params.limit = String(filters.limit);
  if (filters.sortBy) params.sortBy = filters.sortBy;
  if (filters.sortOrder) params.sortOrder = filters.sortOrder;
  return params;
};

export const transportService = {
  getTransports: async (filters = {}) => {
    const response = await api.get("/transport", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getTransportById: async (id) => {
    const response = await api.get(`/transport/${id}`);
    return response.data;
  },

  createTransport: async (payload) => {
    const response = await api.post("/transport", payload);
    return response.data;
  },

  updateTransport: async (id, payload) => {
    const response = await api.patch(`/transport/${id}`, payload);
    return response.data;
  },

  updateTransportStatus: async (id, payload) => {
    const response = await api.patch(`/transport/${id}/status`, payload);
    return response.data;
  },

  cancelTransport: async (id, cancellationNotes = "") => {
    const response = await api.post(`/transport/${id}/cancel`, {
      ...(cancellationNotes?.trim()
        ? { cancellationNotes: cancellationNotes.trim() }
        : {}),
    });
    return response.data;
  },
};

export default transportService;
