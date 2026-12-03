import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Plus,
  Truck,
  IndianRupee,
  Building2,
  RotateCcw,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import Select from "../../components/common/Select.jsx";
import Modal from "../../components/common/Modal.jsx";
import Textarea from "../../components/common/Textarea.jsx";
import StatCard from "../../components/dashboard/StatCard.jsx";
import TransportForm from "../../components/transport/TransportForm.jsx";
import TransportTable from "../../components/transport/TransportTable.jsx";
import TransportDetails from "../../components/transport/TransportDetails.jsx";
import transportService from "../../services/transportService.js";
import bookingService from "../../services/bookingService.js";
import settingsService from "../../services/settingsService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "scheduled", label: "Scheduled" },
  { value: "in_transit", label: "In Transit" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export const Transport = () => {
  const [transports, setTransports] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [bookings, setBookings] = useState([]);
  const [defaultShopFeePaise, setDefaultShopFeePaise] = useState(0);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [responsibilityFilter, setResponsibilityFilter] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
  const [sortValue, setSortValue] = useState("scheduledDate:asc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsRecord, setDetailsRecord] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState(null);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelNotes, setCancelNotes] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchTransports = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const [sortBy, sortOrder] = sortValue.split(":");

    try {
      const res = await transportService.getTransports({
        search,
        status: statusFilter,
        paymentResponsibility: responsibilityFilter,
        paymentStatus: paymentStatusFilter,
        page,
        limit,
        sortBy,
        sortOrder,
      });

      setTransports(res.data?.transports || []);
      setPagination(
        res.data?.pagination || {
          page,
          limit,
          total: 0,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(
        extractErrorMessage(err, "Failed to load transportation records.")
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    search,
    statusFilter,
    responsibilityFilter,
    paymentStatusFilter,
    sortValue,
    page,
    limit,
  ]);

  useEffect(() => {
    let isMounted = true;
    const [sortBy, sortOrder] = sortValue.split(":");

    transportService
      .getTransports({
        search,
        status: statusFilter,
        paymentResponsibility: responsibilityFilter,
        paymentStatus: paymentStatusFilter,
        page,
        limit,
        sortBy,
        sortOrder,
      })
      .then((res) => {
        if (!isMounted) return;
        setError(null);
        setTransports(res.data?.transports || []);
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
        setError(
          extractErrorMessage(err, "Failed to load transportation records.")
        );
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
    responsibilityFilter,
    paymentStatusFilter,
    sortValue,
    page,
    limit,
  ]);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      bookingService.getBookings({
        limit: 100,
        sortBy: "startDate",
        sortOrder: "desc",
      }),
      settingsService.getSettings().catch(() => null),
    ])
      .then(([bookRes, setRes]) => {
        if (!isMounted) return;
        setBookings(bookRes.data?.bookings || []);
        setDefaultShopFeePaise(
          setRes?.data?.transportationConfig?.defaultArrangementFee || 0
        );
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const financialSummary = useMemo(() => {
    let activeCount = 0;
    let totalArrangementRevenue = 0;
    let directToProviderTotal = 0;
    let shopPassThroughTotal = 0;

    for (const item of transports) {
      if (item.status === "cancelled") continue;
      if (item.status === "scheduled" || item.status === "in_transit") {
        activeCount += 1;
      }
      totalArrangementRevenue += item.arrangementFee || 0;
      if (item.paymentResponsibility === "customer_direct") {
        directToProviderTotal += item.transportationCost || 0;
      } else {
        shopPassThroughTotal += item.transportationCost || 0;
      }
    }

    return {
      activeCount,
      totalArrangementRevenue,
      directToProviderTotal,
      shopPassThroughTotal,
    };
  }, [transports]);

  const handleViewDetails = async (id) => {
    setDetailsOpen(true);
    setDetailsRecord(null);
    setDetailsError(null);
    setDetailsLoading(true);
    try {
      const res = await transportService.getTransportById(id);
      setDetailsRecord(res.data || null);
    } catch (err) {
      setDetailsError(
        extractErrorMessage(err, "Failed to load transportation details.")
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleQuickStatus = async (item, payload) => {
    try {
      const res = await transportService.updateTransportStatus(
        item._id,
        payload
      );
      toast.success(res.message || "Transportation status updated.");
      await fetchTransports();
    } catch (err) {
      toast.error(
        extractErrorMessage(err, "Failed to update transportation status.")
      );
    }
  };

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!cancelTarget) return;
    setIsCancelling(true);
    try {
      const res = await transportService.cancelTransport(
        cancelTarget._id,
        cancelNotes
      );
      toast.success(res.message || "Transportation cancelled.");
      setCancelTarget(null);
      setCancelNotes("");
      await fetchTransports();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to cancel transportation."));
    } finally {
      setIsCancelling(false);
    }
  };

  const hasFilters =
    Boolean(search) ||
    Boolean(statusFilter) ||
    Boolean(responsibilityFilter) ||
    Boolean(paymentStatusFilter) ||
    sortValue !== "scheduledDate:asc";

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("");
    setResponsibilityFilter("");
    setPaymentStatusFilter("");
    setSortValue("scheduledDate:asc");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="External Transportation"
        subtitle="Coordinate external delivery & pickup carriers and separate carrier charges from shop arrangement revenue"
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={async () => {
                await fetchTransports();
                toast.success("Transportation records refreshed");
              }}
            >
              Refresh
            </Button>

            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => {
                setEditingRecord(null);
                setFormOpen(true);
              }}
            >
              Arrange Transport
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Arrangements"
          value={financialSummary.activeCount}
          subtitle={`Scheduled / in-transit (on page of ${pagination.total})`}
          icon={Truck}
          iconBgClass="bg-blue-50 text-blue-600"
          isLoading={isLoading}
        />

        <StatCard
          title="Shop Arrangement Fee"
          value={formatCurrency(financialSummary.totalArrangementRevenue)}
          subtitle="RentSphere service revenue (visible non-cancelled)"
          icon={IndianRupee}
          iconBgClass="bg-icon-bg text-primary"
          subtitleClass="text-emerald-700"
          isLoading={isLoading}
        />

        <StatCard
          title="Carrier Pass-Through"
          value={formatCurrency(financialSummary.shopPassThroughTotal)}
          subtitle="Shop-collected & paid to external carriers"
          icon={Building2}
          iconBgClass="bg-slate-100 text-slate-700"
          isLoading={isLoading}
        />

        <StatCard
          title="Customer Direct to Provider"
          value={formatCurrency(financialSummary.directToProviderTotal)}
          subtitle="Paid directly by customers (non-revenue)"
          icon={Building2}
          iconBgClass="bg-amber-50 text-amber-600"
          isLoading={isLoading}
        />
      </div>

      {/* Filters */}
      <div className="bg-card p-4 rounded-xl border border-border shadow-2xs space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search provider name, phone or vehicle number..."
            containerClassName="w-full xl:max-w-sm"
          />

          <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1 border border-border self-start xl:self-auto">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === tab.value
                    ? "bg-card text-text-primary shadow-2xs"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-56">
              <Select
                placeholder="All Responsibility Modes"
                options={[
                  {
                    value: "shop_collected",
                    label: "Shop Collected (Pass-Through)",
                  },
                  {
                    value: "customer_direct",
                    label: "Customer Direct to Provider",
                  },
                ]}
                value={responsibilityFilter}
                onChange={(e) => {
                  setResponsibilityFilter(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="w-52">
              <Select
                placeholder="All Payment Statuses"
                options={[
                  { value: "pending", label: "Pending" },
                  { value: "collected", label: "Collected" },
                  { value: "paid_to_provider", label: "Paid to Provider" },
                  { value: "completed", label: "Completed" },
                  { value: "cancelled", label: "Cancelled" },
                ]}
                value={paymentStatusFilter}
                onChange={(e) => {
                  setPaymentStatusFilter(e.target.value);
                  setPage(1);
                }}
              />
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
                aria-label="Sort transportation records"
                className="bg-transparent text-text-primary font-medium focus:outline-none cursor-pointer"
              >
                <option value="scheduledDate:asc">Schedule (Earliest)</option>
                <option value="scheduledDate:desc">Schedule (Latest)</option>
                <option value="createdAt:desc">Newest Created</option>
                <option value="transportationCost:desc">
                  Provider Charge (High–Low)
                </option>
                <option value="arrangementFee:desc">
                  Arrangement Fee (High–Low)
                </option>
              </select>
            </div>

            {hasFilters && (
              <Button
                variant="secondary"
                size="sm"
                icon={RotateCcw}
                onClick={handleResetFilters}
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      </div>

      <TransportTable
        transports={transports}
        pagination={pagination}
        isLoading={isLoading}
        error={error}
        onRetry={fetchTransports}
        onPageChange={(newPage) => setPage(newPage)}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
        onViewDetails={handleViewDetails}
        onEdit={(rec) => {
          setEditingRecord(rec);
          setFormOpen(true);
        }}
        onQuickStatus={handleQuickStatus}
        onCancel={(rec) => {
          setCancelNotes("");
          setCancelTarget(rec);
        }}
        onScheduleNew={() => {
          setEditingRecord(null);
          setFormOpen(true);
        }}
      />

      <TransportForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingRecord(null);
        }}
        initialRecord={editingRecord}
        bookings={bookings}
        defaultShopFeePaise={defaultShopFeePaise}
        onSuccess={async (res, isEditing) => {
          toast.success(
            res.message ||
              (isEditing
                ? "Transportation record updated."
                : "External transportation scheduled.")
          );
          await fetchTransports();
        }}
      />

      <TransportDetails
        isOpen={detailsOpen}
        onClose={() => {
          setDetailsOpen(false);
          setDetailsRecord(null);
        }}
        record={detailsRecord}
        isLoading={detailsLoading}
        error={detailsError}
        onEdit={(rec) => {
          setEditingRecord(rec);
          setFormOpen(true);
        }}
        onCancel={(rec) => {
          setCancelNotes("");
          setCancelTarget(rec);
        }}
        onStatusUpdated={async (res) => {
          toast.success(res.message || "Transportation status updated.");
          if (res.data?._id) {
            const refreshed = await transportService.getTransportById(
              res.data._id
            );
            setDetailsRecord(refreshed.data || null);
          }
          await fetchTransports();
        }}
      />

      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel External Transportation"
        description="Cancelling sets transport and payment status to cancelled."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCancelSubmit} className="space-y-4">
          <p className="text-xs text-text-secondary">
            Cancel arrangement with{" "}
            <strong className="text-text-primary">
              {cancelTarget?.providerName}
            </strong>{" "}
            for booking{" "}
            <strong className="text-text-primary">
              {cancelTarget?.booking?.bookingNumber}
            </strong>
            ?
          </p>

          <Textarea
            label="Cancellation Notes (Optional)"
            rows={3}
            value={cancelNotes}
            onChange={(e) => setCancelNotes(e.target.value)}
            placeholder="Customer arranged self pickup, carrier unavailable..."
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setCancelTarget(null)}
              disabled={isCancelling}
            >
              Keep Arrangement
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              isLoading={isCancelling}
            >
              Confirm Cancellation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Transport;
