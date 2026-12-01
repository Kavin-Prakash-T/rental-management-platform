import api from "./api.js";

const buildParams = (filters = {}) => {
  const params = {};
  if (filters.search && filters.search.trim()) {
    params.search = filters.search.trim();
  }
  if (filters.category) {
    params.category = filters.category;
  }
  if (filters.condition) {
    params.condition = filters.condition;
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

export const productService = {
  getProducts: async (filters = {}) => {
    const response = await api.get("/products", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getProductById: async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  createProduct: async (payload) => {
    const response = await api.post("/products", payload);
    return response.data;
  },

  updateProduct: async (id, payload) => {
    const response = await api.patch(`/products/${id}`, payload);
    return response.data;
  },

  deactivateProduct: async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },
};

export default productService;
