import api from "./api.js";

const buildProductParams = (filters = {}) => {
  const params = {};
  if (filters.search && filters.search.trim()) {
    params.search = filters.search.trim();
  }
  if (filters.category) params.category = filters.category;
  if (filters.condition) params.condition = filters.condition;
  if (filters.page) params.page = String(filters.page);
  if (filters.limit) params.limit = String(filters.limit);
  if (filters.sortBy) params.sortBy = filters.sortBy;
  if (filters.sortOrder) params.sortOrder = filters.sortOrder;
  return params;
};

export const publicService = {
  getPublicBusiness: async () => {
    const response = await api.get("/public/business");
    return response.data;
  },

  getPublicCategories: async () => {
    const response = await api.get("/public/categories");
    return response.data;
  },

  getPublicProducts: async (filters = {}) => {
    const response = await api.get("/public/products", {
      params: buildProductParams(filters),
    });
    return response.data;
  },

  getPublicProductById: async (id) => {
    const response = await api.get(`/public/products/${id}`);
    return response.data;
  },

  getPublicFaqs: async (filters = {}) => {
    const params = {};
    if (filters.category && filters.category.trim()) {
      params.category = filters.category.trim();
    }
    if (filters.search && filters.search.trim()) {
      params.search = filters.search.trim();
    }
    const response = await api.get("/public/faqs", { params });
    return response.data;
  },
};

export default publicService;
