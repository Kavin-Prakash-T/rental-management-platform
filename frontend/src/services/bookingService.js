import api from "./api.js";

const buildParams = (filters = {}) => {
  const params = {};
  if (filters.customer) params.customer = filters.customer;
  if (filters.status) params.status = filters.status;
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

export const bookingService = {
  getBookings: async (filters = {}) => {
    const response = await api.get("/bookings", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getBookingById: async (id) => {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  getBookingCalendar: async (params = {}) => {
    const query = {};
    if (params.startDate) query.startDate = params.startDate;
    if (params.endDate) query.endDate = params.endDate;
    const response = await api.get("/bookings/calendar", { params: query });
    return response.data;
  },

  createBooking: async (payload, idempotencyKey) => {
    const config = idempotencyKey
      ? { headers: { "x-idempotency-key": idempotencyKey } }
      : undefined;
    const response = await api.post("/bookings", payload, config);
    return response.data;
  },

  updateBooking: async (id, payload) => {
    const response = await api.patch(`/bookings/${id}`, payload);
    return response.data;
  },

  confirmBooking: async (id) => {
    const response = await api.post(`/bookings/${id}/confirm`);
    return response.data;
  },

  cancelBooking: async (id, cancellationReason = "") => {
    const response = await api.post(`/bookings/${id}/cancel`, {
      cancellationReason,
    });
    return response.data;
  },

  issueBooking: async (id, payload = {}) => {
    const response = await api.post(`/bookings/${id}/issue`, payload);
    return response.data;
  },

  returnBooking: async (id, payload) => {
    const response = await api.post(`/bookings/${id}/return`, payload);
    return response.data;
  },
};

export default bookingService;
