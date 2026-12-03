import { Link } from "react-router-dom";
import {
  Eye,
  Pencil,
  Truck,
  XCircle,
  Phone,
  CheckCircle2,
} from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";
import Pagination from "../common/Pagination.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import ErrorState from "../common/ErrorState.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDateTime } from "../../utils/formatDate.js";

const formatCitySummary = (addr) => {
  if (!addr) return "";
  return [addr.city, addr.pincode].filter(Boolean).join(" ") || addr.street || "";
};

export const TransportTable = ({
  transports = [],
  pagination = { page: 1, limit: 10, total: 0, totalPages: 1 },
  isLoading = false,
  error = null,
  onRetry,
  onPageChange,
  onLimitChange,
  onViewDetails,
  onEdit,
  onQuickStatus,
  onCancel,
  onScheduleNew,
}) => {
  if (isLoading) {
    return (
      <div className="bg-card p-6 rounded-xl border border-border shadow-2xs space-y-3">
        <Skeleton count={6} height="h-12" />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to load transportation records"
        message={error}
        onRetry={onRetry}
      />
    );
  }

  if (transports.length === 0) {
    return (
      <EmptyState
        icon={Truck}
        title="No external transportation records found"
        description="Arrange external delivery or pickup transport for rental bookings and track pass-through provider charges vs. shop arrangement fees."
        actionLabel={onScheduleNew ? "Arrange Transport" : undefined}
        onAction={onScheduleNew}
      />
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-slate-50/75 border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
              <th className="py-3.5 px-4">Booking & Service</th>
              <th className="py-3.5 px-4">External Provider</th>
              <th className="py-3.5 px-4">Schedule & Route</th>
              <th className="py-3.5 px-4">Provider Charge vs. Shop Fee</th>
              <th className="py-3.5 px-4 text-center">Status / Settlement</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {transports.map((item) => {
              const isCancelled = item.status === "cancelled";
              const isCompleted = item.status === "completed";
              const isDirect = item.paymentResponsibility === "customer_direct";
              const origin = formatCitySummary(item.pickupAddress);
              const dest = formatCitySummary(item.deliveryAddress);

              return (
                <tr key={item._id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4">
                    {item.booking ? (
                      <Link
                        to={`/admin/bookings/${item.booking._id || item.booking}`}
                        className="font-semibold text-text-primary hover:text-primary block"
                      >
                        {item.booking.bookingNumber || "Booking"}
                      </Link>
                    ) : (
                      <span className="text-xs text-text-secondary">Unlinked</span>
                    )}
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 capitalize mt-1">
                      {item.serviceType || "delivery"}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-text-primary">
                      {item.providerName}
                    </p>
                    <p className="text-xs text-text-secondary inline-flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3" />
                      {item.contactNumber}
                    </p>
                    {item.vehicleNumber && (
                      <span className="block text-[11px] font-mono text-slate-600 mt-0.5">
                        Vehicle: {item.vehicleNumber}
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-xs">
                    <p className="font-medium text-text-primary whitespace-nowrap">
                      {formatDateTime(item.scheduledDate)}
                    </p>
                    {(origin || dest) && (
                      <p className="text-text-secondary mt-0.5 truncate max-w-48">
                        {origin || "Warehouse"} → {dest || "Venue"}
                      </p>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-text-secondary">
                        Provider ({isDirect ? "Direct" : "Pass-Thru"}):
                      </span>
                      <span className="font-semibold text-text-primary">
                        {formatCurrency(item.transportationCost || 0)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-emerald-700 font-medium">
                        Shop Fee (Revenue):
                      </span>
                      <span className="font-bold text-primary">
                        {formatCurrency(item.arrangementFee || 0)}
                      </span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <StatusBadge status={item.status} />
                      <StatusBadge
                        status={item.paymentStatus}
                        className="text-[11px]"
                      />
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onViewDetails(item._id)}
                        title="View Details & Update Status"
                        className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-icon-bg transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {!isCancelled && (
                        <button
                          type="button"
                          onClick={() => onEdit(item)}
                          title="Edit Transportation"
                          className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-icon-bg transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      )}

                      {item.status === "scheduled" && (
                        <button
                          type="button"
                          onClick={() =>
                            onQuickStatus(item, { status: "in_transit" })
                          }
                          title="Mark In Transit"
                          className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
                        >
                          <Truck className="w-4 h-4" />
                        </button>
                      )}

                      {item.status === "in_transit" && (
                        <button
                          type="button"
                          onClick={() =>
                            onQuickStatus(item, { status: "completed" })
                          }
                          title="Mark Completed"
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      )}

                      {!isCancelled && !isCompleted && (
                        <button
                          type="button"
                          onClick={() => onCancel(item)}
                          title="Cancel Transportation"
                          className="p-1.5 rounded-lg text-danger hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        page={pagination.page || 1}
        limit={pagination.limit || 10}
        totalItems={pagination.total || 0}
        totalPages={pagination.totalPages || 1}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
      />
    </div>
  );
};

export default TransportTable;
