import api from "./api.js";

const buildParams = (filters = {}) => {
  const params = {};
  if (filters.category && filters.category.trim()) {
    params.category = filters.category.trim();
  }
  if (filters.search && filters.search.trim()) {
    params.search = filters.search.trim();
  }
  if (filters.isActive !== undefined && filters.isActive !== "") {
    params.isActive = String(filters.isActive);
  }
  if (filters.page) params.page = String(filters.page);
  if (filters.limit) params.limit = String(filters.limit);
  if (filters.sortBy) params.sortBy = filters.sortBy;
  if (filters.sortOrder) params.sortOrder = filters.sortOrder;
  return params;
};

export const FAQ_SUGGESTED_CATEGORIES = [
  "General",
  "Bookings & Pricing",
  "Deposits & Refunds",
  "Delivery & Pickup",
  "Equipment & Damage",
  "Cancellations",
];

export const faqService = {
  createFaq: async (payload) => {
    const response = await api.post("/faqs", payload);
    return response.data;
  },

  getFaqs: async (filters = {}) => {
    const response = await api.get("/faqs", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getFaqById: async (id) => {
    const response = await api.get(`/faqs/${id}`);
    return response.data;
  },

  updateFaq: async (id, payload) => {
    const response = await api.patch(`/faqs/${id}`, payload);
    return response.data;
  },

  deactivateFaq: async (id) => {
    const response = await api.delete(`/faqs/${id}`);
    return response.data;
  },
};

export default faqService;
