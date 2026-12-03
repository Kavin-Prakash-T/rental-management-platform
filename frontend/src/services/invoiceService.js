import api from "./api.js";

const buildParams = (filters = {}) => {
  const params = {};
  if (filters.booking) params.booking = filters.booking;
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

const parseBlobError = async (err) => {
  if (err?.response?.data instanceof Blob) {
    try {
      const text = await err.response.data.text();
      const parsed = JSON.parse(text);
      if (parsed?.message) {
        err.extractedMessage = parsed.message;
      }
    } catch {
      // keep existing error
    }
  }
  throw err;
};

export const invoiceService = {
  generateInvoice: async (bookingId, payload = {}) => {
    const response = await api.post(`/invoices/generate/${bookingId}`, payload);
    return response.data;
  },

  getInvoices: async (filters = {}) => {
    const response = await api.get("/invoices", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getInvoiceById: async (id) => {
    const response = await api.get(`/invoices/${id}`);
    return response.data;
  },

  getInvoicePdfBlob: async (id) => {
    try {
      const response = await api.get(`/invoices/${id}/pdf`, {
        responseType: "blob",
      });
      return response.data;
    } catch (err) {
      return await parseBlobError(err);
    }
  },

  getInvoiceQr: async (id) => {
    const response = await api.get(`/invoices/${id}/qr`);
    return response.data;
  },

  cancelInvoice: async (id, cancellationReason = "") => {
    const response = await api.post(`/invoices/${id}/cancel`, {
      ...(cancellationReason?.trim()
        ? { cancellationReason: cancellationReason.trim() }
        : {}),
    });
    return response.data;
  },
};

export default invoiceService;
