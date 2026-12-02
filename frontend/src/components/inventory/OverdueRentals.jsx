import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Phone,
  Clock,
  RotateCcw,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import Button from "../common/Button.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import Skeleton from "../common/Skeleton.jsx";
import ErrorState from "../common/ErrorState.jsx";
import { formatDateTime } from "../../utils/formatDate.js";

export const OverdueRentals = ({
  overdueRentals = [],
  isLoading = false,
  error = null,
  onRetry,
  onProcessReturn,
  processingBookingId = null,
}) => {
  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
      <div className="px-6 py-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              overdueRentals.length > 0
                ? "bg-red-100 text-danger"
                : "bg-icon-bg text-primary"
            }`}
          >
            {overdueRentals.length > 0 ? (
              <AlertTriangle className="w-4 h-4" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
          </div>
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Overdue Rentals ({overdueRentals.length})
            </h3>
            <p className="text-xs text-text-secondary">
              Issued equipment past scheduled return date requiring check-in
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="p-6 space-y-3">
          <Skeleton count={3} height="h-16" />
        </div>
      ) : error ? (
        <div className="p-6">
          <ErrorState
            title="Unable to fetch overdue rentals"
            message={error}
            onRetry={onRetry}
          />
        </div>
      ) : overdueRentals.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-sm font-medium text-text-primary">
            No overdue rentals at this time
          </p>
          <p className="text-xs text-text-secondary mt-1">
            All active equipment issuances are within their scheduled return window.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {overdueRentals.map((rental) => (
            <div
              key={rental.bookingId}
              className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-red-50/20 transition-colors"
            >
              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to={`/admin/bookings/${rental.bookingId}`}
                    className="text-sm font-bold text-text-primary hover:text-primary transition-colors"
                  >
                    {rental.bookingNumber}
                  </Link>
                  <StatusBadge status="overdue" />
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-danger">
                    <Clock className="w-3.5 h-3.5" />
                    {rental.overdueDays > 0
                      ? `${rental.overdueDays} day(s) overdue (${rental.overdueHours}h)`
                      : `${rental.overdueHours} hour(s) overdue`}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
                  <span>
                    Customer:{" "}
                    <strong className="text-text-primary">
                      {rental.customer?.name || "Unknown"}
                    </strong>
                  </span>
                  {rental.customer?.phone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {rental.customer.phone}
                    </span>
                  )}
                  <span>
                    Scheduled End:{" "}
                    <strong className="text-text-primary">
                      {formatDateTime(rental.scheduledEndDate)}
                    </strong>
                  </span>
                </div>

                {Array.isArray(rental.unreturnedItems) &&
                  rental.unreturnedItems.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {rental.unreturnedItems.map((it, idx) => (
                        <span
                          key={it.product?._id || idx}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-border text-xs text-text-primary"
                        >
                          <span className="font-medium">{it.name}</span>
                          <span className="text-danger font-semibold">
                            ({it.pendingQuantity} of {it.issuedQuantity} pending)
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <Link
                  to={`/admin/bookings/${rental.bookingId}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-text-primary hover:bg-slate-50 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Booking
                </Link>

                {onProcessReturn && (
                  <Button
                    size="sm"
                    variant="primary"
                    icon={RotateCcw}
                    isLoading={processingBookingId === rental.bookingId}
                    onClick={() => onProcessReturn(rental.bookingId)}
                  >
                    Process Return
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OverdueRentals;
