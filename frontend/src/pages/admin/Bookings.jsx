import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, RefreshCw, Calendar as CalendarIcon } from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import Textarea from "../../components/common/Textarea.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import BookingFilters from "../../components/bookings/BookingFilters.jsx";
import BookingTable from "../../components/bookings/BookingTable.jsx";
import useDebounce from "../../hooks/useDebounce.js";
import bookingService from "../../services/bookingService.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

export const Bookings = () => {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [statusFilter, setStatusFilter] = useState("");
  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" });
  const [sortValue, setSortValue] = useState("createdAt:desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  const buildQueryParams = useCallback(() => {
    const [sortBy, sortOrder] = sortValue.split(":");
    return {
      search: debouncedSearch,
      status: statusFilter || undefined,
      startDate: dateRange.startDate
        ? `${dateRange.startDate}T00:00:00+05:30`
        : undefined,
      endDate: dateRange.endDate
        ? `${dateRange.endDate}T23:59:59+05:30`
        : undefined,
      page,
      limit,
      sortBy,
      sortOrder,
    };
  }, [debouncedSearch, statusFilter, dateRange, sortValue, page, limit]);

  const fetchBookings = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const res = await bookingService.getBookings(buildQueryParams());
        setBookings(res.data?.bookings || []);
        setPagination(
          res.data?.pagination || {
            total: 0,
            page: 1,
            limit,
            totalPages: 1,
          }
        );
      } catch (err) {
        const msg = extractErrorMessage(err, "Failed to load bookings.");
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

    bookingService
      .getBookings({
        search: debouncedSearch,
        status: statusFilter || undefined,
        startDate: dateRange.startDate
          ? `${dateRange.startDate}T00:00:00+05:30`
          : undefined,
        endDate: dateRange.endDate
          ? `${dateRange.endDate}T23:59:59+05:30`
          : undefined,
        page,
        limit,
        sortBy,
        sortOrder,
      })
      .then((res) => {
        if (!isMounted) return;
        setError(null);
        setBookings(res.data?.bookings || []);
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
        setError(extractErrorMessage(err, "Failed to load bookings."));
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
  }, [debouncedSearch, statusFilter, dateRange, sortValue, page, limit]);

  const handleConfirmBooking = async () => {
    if (!confirmTarget) return;
    setIsConfirming(true);
    try {
      const res = await bookingService.confirmBooking(confirmTarget._id);
      toast.success(
        res.message || `Booking ${confirmTarget.bookingNumber} confirmed.`
      );
      setConfirmTarget(null);
      await fetchBookings({ silent: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to confirm booking."));
    } finally {
      setIsConfirming(false);
    }
  };

  const handleCancelBooking = async (e) => {
    e.preventDefault();
    if (!cancelTarget) return;
    setIsCancelling(true);

    try {
      const res = await bookingService.cancelBooking(
        cancelTarget._id,
        cancelReason.trim()
      );
      toast.success(
        res.message || `Booking ${cancelTarget.bookingNumber} cancelled.`
      );
      setCancelTarget(null);
      setCancelReason("");
      await fetchBookings({ silent: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to cancel booking."));
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rental Bookings"
        subtitle="Create, schedule, confirm, and manage customer equipment rentals"
        badge={
          !isLoading && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-icon-bg text-primary">
              {pagination.total} Total
            </span>
          )
        }
        actions={
          <>
            <Link
              to="/admin/calendar"
              className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-slate-50 text-xs font-medium text-text-primary transition-colors"
            >
              <CalendarIcon className="w-4 h-4 text-text-secondary" />
              Calendar View
            </Link>

            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={() => fetchBookings({ silent: true })}
              disabled={isLoading || isRefreshing}
              className={isRefreshing ? "[&_svg]:animate-spin" : ""}
            >
              Refresh
            </Button>

            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => navigate("/admin/bookings/new")}
            >
              New Booking
            </Button>
          </>
        }
      />

      <BookingFilters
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
        onReset={() => {
          setSearch("");
          setStatusFilter("");
          setDateRange({ startDate: "", endDate: "" });
          setSortValue("createdAt:desc");
          setPage(1);
        }}
      />

      <BookingTable
        bookings={bookings}
        isLoading={isLoading}
        error={error}
        onRetry={() => fetchBookings()}
        onConfirmBooking={setConfirmTarget}
        onCancelBooking={(row) => {
          setCancelTarget(row);
          setCancelReason("");
        }}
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

      <ConfirmDialog
        isOpen={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleConfirmBooking}
        title="Confirm Booking & Reserve Stock"
        message={
          confirmTarget
            ? `Confirm booking ${confirmTarget.bookingNumber} for ${confirmTarget.customer?.name || "this customer"}? This will verify stock availability and reserve the requested equipment quantities.`
            : ""
        }
        confirmText="Confirm & Reserve"
        cancelText="Cancel"
        variant="primary"
        isLoading={isConfirming}
      />

      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => {
          setCancelTarget(null);
          setCancelReason("");
        }}
        title="Cancel Rental Booking"
        description={
          cancelTarget
            ? `Cancel booking ${cancelTarget.bookingNumber}. Any reserved equipment stock will be released immediately.`
            : ""
        }
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCancelBooking} className="space-y-4">
          <Textarea
            label="Cancellation Reason"
            rows={3}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Optional reason for cancellation (max 500 characters)..."
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setCancelTarget(null);
                setCancelReason("");
              }}
              disabled={isCancelling}
            >
              Keep Booking
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              isLoading={isCancelling}
            >
              Cancel Booking
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Bookings;
