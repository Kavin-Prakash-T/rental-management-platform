import api from "./api.js";

const buildParams = (filters = {}) => {
  const params = {};
  if (filters.booking) params.booking = filters.booking;
  if (filters.invoice) params.invoice = filters.invoice;
  if (filters.paymentMethod) params.paymentMethod = filters.paymentMethod;
  if (filters.purpose) params.purpose = filters.purpose;
  if (filters.status) params.status = filters.status;
  if (filters.search && filters.search.trim()) {
    params.search = filters.search.trim();
  }
  if (filters.page) params.page = String(filters.page);
  if (filters.limit) params.limit = String(filters.limit);
  if (filters.sortBy) params.sortBy = filters.sortBy;
  if (filters.sortOrder) params.sortOrder = filters.sortOrder;
  return params;
};

export const paymentService = {
  createPayment: async (payload) => {
    const response = await api.post("/payments", payload);
    return response.data;
  },

  getPayments: async (filters = {}) => {
    const response = await api.get("/payments", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getPaymentById: async (id) => {
    const response = await api.get(`/payments/${id}`);
    return response.data;
  },

  getPaymentsByInvoice: async (invoiceId) => {
    const response = await api.get(`/payments/invoice/${invoiceId}`);
    return response.data;
  },

  refundPayment: async (id, payload = {}) => {
    const response = await api.post(`/payments/${id}/refund`, payload);
    return response.data;
  },

  reversePayment: async (id, payload = {}) => {
    const response = await api.post(`/payments/${id}/reverse`, payload);
    return response.data;
  },
};

export default paymentService;
