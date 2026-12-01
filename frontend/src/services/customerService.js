import api from "./api.js";

const buildParams = (filters = {}) => {
  const params = {};
  if (filters.search && filters.search.trim()) {
    params.search = filters.search.trim();
  }
  if (filters.isActive === true || filters.isActive === "true") {
    params.isActive = "true";
  } else if (filters.isActive === false || filters.isActive === "false") {
    params.isActive = "false";
  }
  if (filters.page) params.page = String(filters.page);
  if (filters.limit) params.limit = String(filters.limit);
  if (filters.sortBy) params.sortBy = filters.sortBy;
  if (filters.sortOrder) params.sortOrder = filters.sortOrder;
  return params;
};

export const customerService = {
  getCustomers: async (filters = {}) => {
    const response = await api.get("/customers", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getCustomerById: async (id) => {
    const response = await api.get(`/customers/${id}`);
    return response.data;
  },

  createCustomer: async (payload) => {
    const response = await api.post("/customers", payload);
    return response.data;
  },

  updateCustomer: async (id, payload) => {
    const response = await api.patch(`/customers/${id}`, payload);
    return response.data;
  },

  deactivateCustomer: async (id) => {
    const response = await api.delete(`/customers/${id}`);
    return response.data;
  },

  getCustomerBookings: async (customerId, params = {}) => {
    const response = await api.get("/bookings", {
      params: {
        customer: customerId,
        limit: String(params.limit || 25),
        page: String(params.page || 1),
        sortBy: "createdAt",
        sortOrder: "desc",
      },
    });
    return response.data;
  },

  getBookingPayments: async (bookingId) => {
    const response = await api.get("/payments", {
      params: {
        booking: bookingId,
        limit: "50",
        sortBy: "paymentDate",
        sortOrder: "desc",
      },
    });
    return response.data;
  },

  getCustomerAnalytics: async (search) => {
    const response = await api.get("/reports/customers", {
      params: {
        ...(search ? { search } : {}),
        limit: "100",
      },
    });
    return response.data;
  },
};

export default customerService;
