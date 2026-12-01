import { useState, useEffect, useCallback } from "react";
import { Plus, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import Loader from "../../components/common/Loader.jsx";
import ProductFilters from "../../components/products/ProductFilters.jsx";
import ProductTable from "../../components/products/ProductTable.jsx";
import ProductForm from "../../components/products/ProductForm.jsx";
import useDebounce from "../../hooks/useDebounce.js";
import productService from "../../services/productService.js";
import categoryService from "../../services/categoryService.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

export const Products = () => {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [conditionFilter, setConditionFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortValue, setSortValue] = useState("createdAt:desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [products, setProducts] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [activeCategories, setActiveCategories] = useState([]);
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
  const [editingProduct, setEditingProduct] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [isDeactivating, setIsDeactivating] = useState(false);

  const buildQueryParams = useCallback(() => {
    const [sortBy, sortOrder] = sortValue.split(":");
    return {
      search: debouncedSearch,
      category: categoryFilter || undefined,
      condition: conditionFilter || undefined,
      isActive: statusFilter === "all" ? undefined : statusFilter,
      page,
      limit,
      sortBy,
      sortOrder,
    };
  }, [
    debouncedSearch,
    categoryFilter,
    conditionFilter,
    statusFilter,
    sortValue,
    page,
    limit,
  ]);

  const fetchProducts = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const res = await productService.getProducts(buildQueryParams());
        setProducts(res.data?.products || []);
        setPagination(
          res.data?.pagination || {
            total: 0,
            page: 1,
            limit,
            totalPages: 1,
          }
        );
      } catch (err) {
        const msg = extractErrorMessage(err, "Failed to load equipment products.");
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

    categoryService
      .getCategories({ limit: 100, sortBy: "name", sortOrder: "asc" })
      .then((res) => {
        if (!isMounted) return;
        const cats = res.data?.categories || [];
        setAllCategories(cats);
        setActiveCategories(cats.filter((c) => c.isActive));
      })
      .catch(() => {
        if (isMounted) {
          setAllCategories([]);
          setActiveCategories([]);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const [sortBy, sortOrder] = sortValue.split(":");

    productService
      .getProducts({
        search: debouncedSearch,
        category: categoryFilter || undefined,
        condition: conditionFilter || undefined,
        isActive: statusFilter === "all" ? undefined : statusFilter,
        page,
        limit,
        sortBy,
        sortOrder,
      })
      .then((res) => {
        if (!isMounted) return;
        setError(null);
        setProducts(res.data?.products || []);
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
        setError(extractErrorMessage(err, "Failed to load equipment products."));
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
  }, [
    debouncedSearch,
    categoryFilter,
    conditionFilter,
    statusFilter,
    sortValue,
    page,
    limit,
  ]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = async (productRow) => {
    setEditingProduct(productRow);
    setFormModalOpen(true);
    setLoadingDetail(true);

    try {
      const res = await productService.getProductById(productRow._id);
      if (res.success && res.data) {
        setEditingProduct(res.data);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to load latest product details."));
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleFormSubmit = async (payload) => {
    if (editingProduct?._id) {
      const res = await productService.updateProduct(editingProduct._id, payload);
      toast.success(res.message || "Product updated successfully.");
    } else {
      const res = await productService.createProduct(payload);
      toast.success(res.message || "Product added successfully.");
    }

    setFormModalOpen(false);
    setEditingProduct(null);
    await fetchProducts({ silent: true });
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivateTarget) return;
    setIsDeactivating(true);

    try {
      const res = await productService.deactivateProduct(deactivateTarget._id);
      toast.success(res.message || "Product safely deactivated.");
      setDeactivateTarget(null);
      await fetchProducts({ silent: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to deactivate product."));
    } finally {
      setIsDeactivating(false);
    }
  };

  const handleReactivate = async (productRow) => {
    try {
      const res = await productService.updateProduct(productRow._id, {
        isActive: true,
      });
      toast.success(res.message || `'${productRow.name}' reactivated.`);
      await fetchProducts({ silent: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to reactivate product."));
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setCategoryFilter("");
    setConditionFilter("");
    setStatusFilter("all");
    setSortValue("createdAt:desc");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Equipment Products"
        subtitle="Manage your rental inventory catalog, pricing rates, stock quantities, and condition status"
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
              onClick={() => fetchProducts({ silent: true })}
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
              Add Equipment
            </Button>
          </>
        }
      />

      <ProductFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        categoryFilter={categoryFilter}
        onCategoryChange={(val) => {
          setCategoryFilter(val);
          setPage(1);
        }}
        categories={allCategories}
        conditionFilter={conditionFilter}
        onConditionChange={(val) => {
          setConditionFilter(val);
          setPage(1);
        }}
        statusFilter={statusFilter}
        onStatusChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        sortValue={sortValue}
        onSortChange={(val) => {
          setSortValue(val);
          setPage(1);
        }}
        onReset={handleResetFilters}
      />

      <ProductTable
        products={products}
        isLoading={isLoading}
        error={error}
        onRetry={() => fetchProducts()}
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
          setEditingProduct(null);
        }}
        title={editingProduct ? "Edit Equipment Product" : "Add Equipment Product"}
        description={
          editingProduct
            ? "Update pricing, total stock quantity, condition, or catalog status."
            : "Register a new equipment item with rental rates and starting stock."
        }
        maxWidth="max-w-2xl"
      >
        {loadingDetail ? (
          <Loader size="md" message="Loading equipment details..." />
        ) : (
          <ProductForm
            initialProduct={editingProduct}
            activeCategories={activeCategories}
            onSubmitProduct={handleFormSubmit}
            onCancel={() => {
              setFormModalOpen(false);
              setEditingProduct(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={handleConfirmDeactivate}
        title="Deactivate Equipment"
        message={
          deactivateTarget
            ? `Are you sure you want to deactivate '${deactivateTarget.name}' (${deactivateTarget.sku})? It will be hidden from new bookings and the public catalog while preserving historical rental and invoice records.`
            : ""
        }
        confirmText="Deactivate Equipment"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeactivating}
      />
    </div>
  );
};

export default Products;
