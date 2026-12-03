import api from "./api.js";

const buildParams = (filters = {}) => {
  const params = {};
  if (filters.category) params.category = filters.category;
  if (filters.paymentMethod) params.paymentMethod = filters.paymentMethod;
  if (filters.status) params.status = filters.status;
  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;
  if (filters.search && filters.search.trim()) {
    params.search = filters.search.trim();
  }
  if (filters.page) params.page = String(filters.page);
  if (filters.limit) params.limit = String(filters.limit);
  if (filters.sortBy) params.sortBy = filters.sortBy;
  if (filters.sortOrder) params.sortOrder = filters.sortOrder;
  return params;
};

export const EXPENSE_CATEGORIES = [
  { value: "equipment_purchase", label: "Equipment Purchase" },
  { value: "maintenance", label: "Maintenance" },
  { value: "salaries", label: "Staff Salaries" },
  { value: "electricity", label: "Electricity & Utilities" },
  { value: "shop_rent", label: "Shop Rent" },
  { value: "fuel", label: "Fuel & Logistics" },
  { value: "miscellaneous", label: "Miscellaneous" },
];

export const getCategoryLabel = (value) =>
  EXPENSE_CATEGORIES.find((c) => c.value === value)?.label || value;

export const expenseService = {
  createExpense: async (payload) => {
    const response = await api.post("/expenses", payload);
    return response.data;
  },

  getExpenses: async (filters = {}) => {
    const response = await api.get("/expenses", {
      params: buildParams(filters),
    });
    return response.data;
  },

  getExpenseSummary: async (filters = {}) => {
    const params = {};
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    if (filters.category) params.category = filters.category;
    const response = await api.get("/expenses/summary", { params });
    return response.data;
  },

  getExpenseById: async (id) => {
    const response = await api.get(`/expenses/${id}`);
    return response.data;
  },

  updateExpense: async (id, payload) => {
    const response = await api.patch(`/expenses/${id}`, payload);
    return response.data;
  },

  voidExpense: async (id, reason) => {
    const response = await api.post(`/expenses/${id}/void`, { reason });
    return response.data;
  },
};

export default expenseService;
