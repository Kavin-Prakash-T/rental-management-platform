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

export const categoryService = {
  getCategories: async (filters = {}) => {
    const response = await api.get("/categories", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getCategoryById: async (id) => {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  },

  createCategory: async (payload) => {
    const response = await api.post("/categories", payload);
    return response.data;
  },

  updateCategory: async (id, payload) => {
    const response = await api.patch(`/categories/${id}`, payload);
    return response.data;
  },

  deactivateCategory: async (id) => {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
  },
};

export default categoryService;
