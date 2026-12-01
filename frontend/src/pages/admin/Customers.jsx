import { useState, useEffect, useCallback } from "react";
import { Plus, RefreshCw, RotateCcw } from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import Modal from "../../components/common/Modal.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import Loader from "../../components/common/Loader.jsx";
import CustomerTable from "../../components/customers/CustomerTable.jsx";
import CustomerForm from "../../components/customers/CustomerForm.jsx";
import useDebounce from "../../hooks/useDebounce.js";
import customerService from "../../services/customerService.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

export const Customers = () => {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortValue, setSortValue] = useState("createdAt:desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [customers, setCustomers] = useState([]);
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
  const [editingCustomer, setEditingCustomer] = useState(null);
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

  const fetchCustomers = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const res = await customerService.getCustomers(buildQueryParams());
        setCustomers(res.data?.customers || []);
        setPagination(
          res.data?.pagination || {
            total: 0,
            page: 1,
            limit,
            totalPages: 1,
          }
        );
      } catch (err) {
        const msg = extractErrorMessage(err, "Failed to load customers.");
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

    customerService
      .getCustomers({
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
        setCustomers(res.data?.customers || []);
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
        setError(extractErrorMessage(err, "Failed to load customers."));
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

  const handleOpenCreate = () => {
    setEditingCustomer(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = async (customerRow) => {
    setEditingCustomer(customerRow);
    setFormModalOpen(true);
    setLoadingDetail(true);

    try {
      const res = await customerService.getCustomerById(customerRow._id);
      if (res.success && res.data) {
        setEditingCustomer(res.data);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to load latest customer details."));
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleFormSubmit = async (payload) => {
    if (editingCustomer?._id) {
      const res = await customerService.updateCustomer(editingCustomer._id, payload);
      toast.success(res.message || "Customer updated successfully.");
    } else {
      const res = await customerService.createCustomer(payload);
      toast.success(res.message || "Customer created successfully.");
    }

    setFormModalOpen(false);
    setEditingCustomer(null);
    await fetchCustomers({ silent: true });
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivateTarget) return;
    setIsDeactivating(true);

    try {
      const res = await customerService.deactivateCustomer(deactivateTarget._id);
      toast.success(res.message || "Customer deactivated successfully.");
      setDeactivateTarget(null);
      await fetchCustomers({ silent: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to deactivate customer."));
    } finally {
      setIsDeactivating(false);
    }
  };

  const handleReactivate = async (customerRow) => {
    try {
      const res = await customerService.updateCustomer(customerRow._id, {
        isActive: true,
      });
      toast.success(res.message || `'${customerRow.name}' reactivated.`);
      await fetchCustomers({ silent: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to reactivate customer."));
    }
  };

  const hasActiveFilters =
    Boolean(search) || statusFilter !== "all" || sortValue !== "createdAt:desc";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        subtitle="Manage client contact directory, billing addresses, and rental histories"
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
              onClick={() => fetchCustomers({ silent: true })}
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
              Add Customer
            </Button>
          </>
        }
      />

      <div className="bg-card p-4 rounded-xl border border-border shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search customers by name, phone, or email..."
            containerClassName="w-full sm:max-w-sm"
          />

          <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-border self-start sm:self-auto">
            {[
              { value: "all", label: "All" },
              { value: "true", label: "Active" },
              { value: "false", label: "Inactive" },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setStatusFilter(opt.value);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === opt.value
                    ? "bg-card text-text-primary shadow-2xs"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Sort:</span>
            <select
              value={sortValue}
              onChange={(e) => {
                setSortValue(e.target.value);
                setPage(1);
              }}
              aria-label="Sort customers"
              className="bg-transparent text-text-primary font-medium focus:outline-none cursor-pointer"
            >
              <option value="createdAt:desc">Newest First</option>
              <option value="createdAt:asc">Oldest First</option>
              <option value="name:asc">Name (A–Z)</option>
              <option value="name:desc">Name (Z–A)</option>
            </select>
          </div>

          {hasActiveFilters && (
            <Button
              variant="secondary"
              size="sm"
              icon={RotateCcw}
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setSortValue("createdAt:desc");
                setPage(1);
              }}
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      <CustomerTable
        customers={customers}
        isLoading={isLoading}
        error={error}
        onRetry={() => fetchCustomers()}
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
          setEditingCustomer(null);
        }}
        title={editingCustomer ? "Edit Customer" : "Add Customer"}
        description={
          editingCustomer
            ? "Update customer contact details, billing address, or status."
            : "Create a new customer profile for rental bookings and invoicing."
        }
        maxWidth="max-w-2xl"
      >
        {loadingDetail ? (
          <Loader size="md" message="Loading customer details..." />
        ) : (
          <CustomerForm
            initialCustomer={editingCustomer}
            onSubmitCustomer={handleFormSubmit}
            onCancel={() => {
              setFormModalOpen(false);
              setEditingCustomer(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={handleConfirmDeactivate}
        title="Deactivate Customer"
        message={
          deactivateTarget
            ? `Are you sure you want to deactivate '${deactivateTarget.name}' (${deactivateTarget.phone})? Historical bookings and invoices remain preserved, while new bookings will be prevented.`
            : ""
        }
        confirmText="Deactivate Customer"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeactivating}
      />
    </div>
  );
};

export default Customers;
