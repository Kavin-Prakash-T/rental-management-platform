import { useState, useEffect, useCallback } from "react";
import { Plus, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import Loader from "../../components/common/Loader.jsx";
import CategoryFilters from "../../components/categories/CategoryFilters.jsx";
import CategoryTable from "../../components/categories/CategoryTable.jsx";
import CategoryForm from "../../components/categories/CategoryForm.jsx";
import useDebounce from "../../hooks/useDebounce.js";
import categoryService from "../../services/categoryService.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

export const Categories = () => {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortValue, setSortValue] = useState("createdAt:desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [isDeactivating, setIsDeactivating] = useState(false);

  const buildQueryParams = useCallback(() => {
    const [sortBy, sortOrder] = sortValue.split(":");
    return {
      search: debouncedSearch,
      isActive: statusFilter === "all" ? undefined : statusFilter,
      page,
      limit,
      sortBy,
      sortOrder,
    };
  }, [debouncedSearch, statusFilter, sortValue, page, limit]);

  const fetchCategories = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const res = await categoryService.getCategories(buildQueryParams());
        setCategories(res.data?.categories || []);
        setPagination(
          res.data?.pagination || {
            total: 0,
            page: 1,
            limit,
            totalPages: 1,
          }
        );
      } catch (err) {
        const msg = extractErrorMessage(err, "Failed to load categories.");
        setError(msg);
        if (silent) toast.error(msg);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [buildQueryParams, limit]
  );

  useEffect(() => {
    let isMounted = true;
    const [sortBy, sortOrder] = sortValue.split(":");

    categoryService
      .getCategories({
        search: debouncedSearch,
        isActive: statusFilter === "all" ? undefined : statusFilter,
        page,
        limit,
        sortBy,
        sortOrder,
      })
      .then((res) => {
        if (!isMounted) return;
        setError(null);
        setCategories(res.data?.categories || []);
        setPagination(
          res.data?.pagination || {
            total: 0,
            page: 1,
            limit,
            totalPages: 1,
          }
        );
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load categories."));
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [debouncedSearch, statusFilter, sortValue, page, limit]);

  const handleSearchChange = (val) => {
    setSearch(val);
    setPage(1);
  };

  const handleStatusChange = (val) => {
    setStatusFilter(val);
    setPage(1);
  };

  const handleSortChange = (val) => {
    setSortValue(val);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setSortValue("createdAt:desc");
    setPage(1);
  };

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = async (categoryRow) => {
    setEditingCategory(categoryRow);
    setFormModalOpen(true);
    setLoadingDetail(true);

    try {
      const res = await categoryService.getCategoryById(categoryRow._id);
      if (res.success && res.data) {
        setEditingCategory(res.data);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, "Could not fetch latest category details."));
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleFormSubmit = async (payload) => {
    if (editingCategory?._id) {
      const res = await categoryService.updateCategory(editingCategory._id, payload);
      toast.success(res.message || "Category updated successfully.");
    } else {
      const res = await categoryService.createCategory(payload);
      toast.success(res.message || "Category created successfully.");
    }

    setFormModalOpen(false);
    setEditingCategory(null);
    await fetchCategories({ silent: true });
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivateTarget) return;
    setIsDeactivating(true);

    try {
      const res = await categoryService.deactivateCategory(deactivateTarget._id);
      toast.success(res.message || "Category deactivated successfully.");
      setDeactivateTarget(null);
      await fetchCategories({ silent: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to deactivate category."));
    } finally {
      setIsDeactivating(false);
    }
  };

  const handleReactivate = async (categoryRow) => {
    try {
      const res = await categoryService.updateCategory(categoryRow._id, {
        isActive: true,
      });
      toast.success(res.message || `'${categoryRow.name}' reactivated.`);
      await fetchCategories({ silent: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to reactivate category."));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Equipment Categories"
        subtitle="Organize rental products into searchable categories and manage catalog visibility"
        badge={
          !isLoading && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-icon-bg text-primary">
              {pagination.total} Total
            </span>
          )
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={() => fetchCategories({ silent: true })}
              disabled={isLoading || isRefreshing}
              className={isRefreshing ? "[&_svg]:animate-spin" : ""}
            >
              Refresh
            </Button>

            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={handleOpenCreate}
            >
              Add Category
            </Button>
          </>
        }
      />

      <CategoryFilters
        search={search}
        onSearchChange={handleSearchChange}
        statusFilter={statusFilter}
        onStatusChange={handleStatusChange}
        sortValue={sortValue}
        onSortChange={handleSortChange}
        onReset={handleResetFilters}
      />

      <CategoryTable
        categories={categories}
        isLoading={isLoading}
        error={error}
        onRetry={() => fetchCategories()}
        onEdit={handleOpenEdit}
        onDeactivate={setDeactivateTarget}
        onReactivate={handleReactivate}
        pagination={{
          page: pagination.page,
          limit: pagination.limit,
          totalItems: pagination.total,
          totalPages: pagination.totalPages,
          onPageChange: setPage,
          onLimitChange: (newLimit) => {
            setLimit(newLimit);
            setPage(1);
          },
        }}
      />

      <Modal
        isOpen={formModalOpen}
        onClose={() => {
          setFormModalOpen(false);
          setEditingCategory(null);
        }}
        title={editingCategory ? "Edit Category" : "Add Equipment Category"}
        description={
          editingCategory
            ? "Update category details or visibility status."
            : "Create a new category to group rental equipment items."
        }
        maxWidth="max-w-lg"
      >
        {loadingDetail ? (
          <Loader size="md" message="Loading category details..." />
        ) : (
          <CategoryForm
            initialCategory={editingCategory}
            onSubmitCategory={handleFormSubmit}
            onCancel={() => {
              setFormModalOpen(false);
              setEditingCategory(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={handleConfirmDeactivate}
        title="Deactivate Category"
        message={
          deactivateTarget
            ? `Are you sure you want to deactivate '${deactivateTarget.name}'? Categories referenced by existing equipment cannot be permanently deleted and will be safely deactivated while preserving product links.`
            : ""
        }
        confirmText="Deactivate Category"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeactivating}
      />
    </div>
  );
};

export default Categories;
