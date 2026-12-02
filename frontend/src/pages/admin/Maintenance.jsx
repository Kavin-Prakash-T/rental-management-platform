import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Wrench,
  Clock,
  Activity,
  IndianRupee,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import StatCard from "../../components/dashboard/StatCard.jsx";
import MaintenanceFilters from "../../components/maintenance/MaintenanceFilters.jsx";
import MaintenanceTable from "../../components/maintenance/MaintenanceTable.jsx";
import MaintenanceForm from "../../components/maintenance/MaintenanceForm.jsx";
import MaintenanceDetails from "../../components/maintenance/MaintenanceDetails.jsx";
import CompleteMaintenanceModal from "../../components/maintenance/CompleteMaintenanceModal.jsx";
import maintenanceService from "../../services/maintenanceService.js";
import productService from "../../services/productService.js";
import dashboardService from "../../services/dashboardService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

export const Maintenance = () => {
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [products, setProducts] = useState([]);
  const [overview, setOverview] = useState({
    unitsInMaintenance: 0,
    scheduledCount: 0,
    inProgressCount: 0,
    totalCost: 0,
    totalEvents: 0,
  });
  const [overviewLoading, setOverviewLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [productFilter, setProductFilter] = useState("");
  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" });
  const [sortValue, setSortValue] = useState("createdAt:desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Modals & action targets
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsRecord, setDetailsRecord] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState(null);

  const [completeOpen, setCompleteOpen] = useState(false);
  const [completingRecord, setCompletingRecord] = useState(null);

  const [startTarget, setStartTarget] = useState(null);
  const [isStarting, setIsStarting] = useState(false);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchMaintenanceList = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const [sortBy, sortOrder] = sortValue.split(":");

    try {
      const res = await maintenanceService.getMaintenanceList({
        search,
        status: statusFilter,
        maintenanceType: typeFilter,
        product: productFilter,
        startDate: dateRange.startDate || undefined,
        endDate: dateRange.endDate || undefined,
        page,
        limit,
        sortBy,
        sortOrder,
      });

      setRecords(res.data?.maintenance || []);
      setPagination(
        res.data?.pagination || {
          page,
          limit,
          total: 0,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load maintenance records."));
    } finally {
      setIsLoading(false);
    }
  }, [
    search,
    statusFilter,
    typeFilter,
    productFilter,
    dateRange.startDate,
    dateRange.endDate,
    sortValue,
    page,
    limit,
  ]);

  const fetchOverviewAndInventory = useCallback(async () => {
    setOverviewLoading(true);
    try {
      const [sumRes, analyticsRes, schedRes, activeRes, prodRes] = await Promise.all([
        dashboardService.getSummary(),
        dashboardService.getMaintenanceAnalytics(),
        maintenanceService.getMaintenanceList({ status: "scheduled", limit: 1 }),
        maintenanceService.getMaintenanceList({ status: "in_progress", limit: 1 }),
        productService.getProducts({ isActive: "true", limit: 100, sortBy: "name", sortOrder: "asc" }),
      ]);

      setOverview({
        unitsInMaintenance: sumRes.data?.quantities?.maintenance || 0,
        scheduledCount: schedRes.data?.pagination?.total || 0,
        inProgressCount: activeRes.data?.pagination?.total || 0,
        totalCost: analyticsRes.data?.totalMaintenanceCost || 0,
        totalEvents: analyticsRes.data?.totalEvents || 0,
      });
      setProducts(prodRes.data?.products || []);
    } catch {
      // Non-fatal if overview fails; list error state handles main UI
    } finally {
      setOverviewLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const [sortBy, sortOrder] = sortValue.split(":");

    maintenanceService
      .getMaintenanceList({
        search,
        status: statusFilter,
        maintenanceType: typeFilter,
        product: productFilter,
        startDate: dateRange.startDate || undefined,
        endDate: dateRange.endDate || undefined,
        page,
        limit,
        sortBy,
        sortOrder,
      })
      .then((res) => {
        if (!isMounted) return;
        setError(null);
        setRecords(res.data?.maintenance || []);
        setPagination(
          res.data?.pagination || {
            page,
            limit,
            total: 0,
            totalPages: 1,
          }
        );
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load maintenance records."));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [
    search,
    statusFilter,
    typeFilter,
    productFilter,
    dateRange.startDate,
    dateRange.endDate,
    sortValue,
    page,
    limit,
  ]);

  useEffect(() => {
    let isMounted = true;

    Promise.all([
      dashboardService.getSummary(),
      dashboardService.getMaintenanceAnalytics(),
      maintenanceService.getMaintenanceList({ status: "scheduled", limit: 1 }),
      maintenanceService.getMaintenanceList({ status: "in_progress", limit: 1 }),
      productService.getProducts({ isActive: "true", limit: 100, sortBy: "name", sortOrder: "asc" }),
    ])
      .then(([sumRes, analyticsRes, schedRes, activeRes, prodRes]) => {
        if (!isMounted) return;
        setOverview({
          unitsInMaintenance: sumRes.data?.quantities?.maintenance || 0,
          scheduledCount: schedRes.data?.pagination?.total || 0,
          inProgressCount: activeRes.data?.pagination?.total || 0,
          totalCost: analyticsRes.data?.totalMaintenanceCost || 0,
          totalEvents: analyticsRes.data?.totalEvents || 0,
        });
        setProducts(prodRes.data?.products || []);
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setOverviewLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const refreshAll = async () => {
    await Promise.all([fetchMaintenanceList(), fetchOverviewAndInventory()]);
  };

  const handleOpenCreate = () => {
    setEditingRecord(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (record) => {
    setEditingRecord(record);
    setFormOpen(true);
  };

  const handleViewDetails = async (id) => {
    setDetailsOpen(true);
    setDetailsRecord(null);
    setDetailsError(null);
    setDetailsLoading(true);
    try {
      const res = await maintenanceService.getMaintenanceById(id);
      setDetailsRecord(res.data || null);
    } catch (err) {
      setDetailsError(extractErrorMessage(err, "Unable to fetch maintenance details."));
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleStartConfirm = async () => {
    if (!startTarget) return;
    setIsStarting(true);
    try {
      const res = await maintenanceService.startMaintenance(startTarget._id);
      toast.success(res.message || "Maintenance started; units moved from available inventory.");
      setStartTarget(null);
      await refreshAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to start maintenance."));
    } finally {
      setIsStarting(false);
    }
  };

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return;
    setIsCancelling(true);
    try {
      const res = await maintenanceService.cancelMaintenance(cancelTarget._id);
      toast.success(res.message || "Maintenance cancelled.");
      setCancelTarget(null);
      await refreshAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to cancel maintenance."));
    } finally {
      setIsCancelling(false);
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("");
    setTypeFilter("");
    setProductFilter("");
    setDateRange({ startDate: "", endDate: "" });
    setSortValue("createdAt:desc");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Equipment Maintenance"
        subtitle="Schedule preventive servicing, manage active repairs, and release equipment back to rental inventory"
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={async () => {
                await refreshAll();
                toast.success("Maintenance & inventory status refreshed");
              }}
            >
              Refresh
            </Button>

            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={handleOpenCreate}
            >
              Schedule Maintenance
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Units in Maintenance"
          value={overview.unitsInMaintenance}
          subtitle="Held out of available stock"
          icon={Wrench}
          iconBgClass="bg-slate-100 text-slate-700"
          isLoading={overviewLoading}
        />

        <StatCard
          title="Scheduled Tasks"
          value={overview.scheduledCount}
          subtitle="Upcoming maintenance windows"
          icon={Clock}
          iconBgClass="bg-blue-50 text-blue-600"
          isLoading={overviewLoading}
        />

        <StatCard
          title="Active In Progress"
          value={overview.inProgressCount}
          subtitle="Ongoing repairs & inspections"
          icon={Activity}
          iconBgClass="bg-amber-50 text-amber-600"
          isLoading={overviewLoading}
        />

        <StatCard
          title="Total Maintenance Cost"
          value={formatCurrency(overview.totalCost)}
          subtitle={`Across ${overview.totalEvents} non-cancelled task(s)`}
          icon={IndianRupee}
          iconBgClass="bg-icon-bg text-primary"
          isLoading={overviewLoading}
        />
      </div>

      <MaintenanceFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        statusFilter={statusFilter}
        onStatusChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        typeFilter={typeFilter}
        onTypeChange={(val) => {
          setTypeFilter(val);
          setPage(1);
        }}
        productFilter={productFilter}
        onProductChange={(val) => {
          setProductFilter(val);
          setPage(1);
        }}
        products={products}
        dateRange={dateRange}
        onDateRangeChange={(next) => {
          setDateRange(next);
          setPage(1);
        }}
        sortValue={sortValue}
        onSortChange={(val) => {
          setSortValue(val);
          setPage(1);
        }}
        onReset={handleResetFilters}
      />

      <MaintenanceTable
        records={records}
        pagination={pagination}
        isLoading={isLoading}
        error={error}
        onRetry={fetchMaintenanceList}
        onPageChange={(newPage) => setPage(newPage)}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
        onViewDetails={handleViewDetails}
        onEdit={handleOpenEdit}
        onStart={(rec) => setStartTarget(rec)}
        onComplete={(rec) => {
          setCompletingRecord(rec);
          setCompleteOpen(true);
        }}
        onCancel={(rec) => setCancelTarget(rec)}
        onScheduleNew={handleOpenCreate}
      />

      <MaintenanceForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingRecord(null);
        }}
        initialRecord={editingRecord}
        products={products}
        onSuccess={async (res, isEditing) => {
          toast.success(
            res.message ||
              (isEditing
                ? "Maintenance record updated."
                : "Maintenance record created.")
          );
          await refreshAll();
        }}
      />

      <MaintenanceDetails
        isOpen={detailsOpen}
        onClose={() => {
          setDetailsOpen(false);
          setDetailsRecord(null);
        }}
        record={detailsRecord}
        isLoading={detailsLoading}
        error={detailsError}
        onEdit={handleOpenEdit}
        onStart={(rec) => setStartTarget(rec)}
        onComplete={(rec) => {
          setCompletingRecord(rec);
          setCompleteOpen(true);
        }}
        onCancel={(rec) => setCancelTarget(rec)}
      />

      <CompleteMaintenanceModal
        isOpen={completeOpen}
        onClose={() => {
          setCompleteOpen(false);
          setCompletingRecord(null);
        }}
        record={completingRecord}
        onSuccess={async (res) => {
          toast.success(
            res.message || "Maintenance completed and equipment released."
          );
          await refreshAll();
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(startTarget)}
        onClose={() => setStartTarget(null)}
        onConfirm={handleStartConfirm}
        title="Start Equipment Maintenance"
        message={
          startTarget
            ? `Start maintenance for ${startTarget.quantity} unit(s) of "${
                startTarget.product?.name || "equipment"
              }"? This verifies available warehouse stock and moves these units into the maintenance pool.`
            : ""
        }
        confirmText="Start Maintenance"
        cancelText="Keep Scheduled"
        variant="primary"
        isLoading={isStarting}
      />

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancelConfirm}
        title="Cancel Maintenance Record"
        message={
          cancelTarget
            ? `Cancel maintenance for "${cancelTarget.product?.name || "equipment"}"? ${
                cancelTarget.status === "in_progress"
                  ? `This will release ${cancelTarget.quantity} unit(s) back to available inventory.`
                  : "Scheduled dates will be freed for rentals."
              }`
            : ""
        }
        confirmText="Confirm Cancel"
        cancelText="Keep Record"
        variant="danger"
        isLoading={isCancelling}
      />
    </div>
  );
};

export default Maintenance;
