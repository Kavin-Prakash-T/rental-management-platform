import { Link } from "react-router-dom";
import {
  Eye,
  Pencil,
  Play,
  CheckCircle,
  XCircle,
  Wrench,
} from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";
import Pagination from "../common/Pagination.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import ErrorState from "../common/ErrorState.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDateTime } from "../../utils/formatDate.js";

export const MaintenanceTable = ({
  records = [],
  pagination = { page: 1, limit: 10, total: 0, totalPages: 1 },
  isLoading = false,
  error = null,
  onRetry,
  onPageChange,
  onLimitChange,
  onViewDetails,
  onEdit,
  onStart,
  onComplete,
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
        title="Failed to load maintenance records"
        message={error}
        onRetry={onRetry}
      />
    );
  }

  if (records.length === 0) {
    return (
      <EmptyState
        icon={Wrench}
        title="No maintenance records found"
        description="Schedule preventive servicing or log equipment repairs to track service costs and warehouse availability."
        actionLabel={onScheduleNew ? "Schedule Maintenance" : undefined}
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
              <th className="py-3.5 px-4">Equipment</th>
              <th className="py-3.5 px-4 text-center">Qty</th>
              <th className="py-3.5 px-4">Type & Issue</th>
              <th className="py-3.5 px-4">Service Window</th>
              <th className="py-3.5 px-4 text-right">Cost</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {records.map((rec) => {
              const isScheduled = rec.status === "scheduled";
              const isInProgress = rec.status === "in_progress";
              const isActive = isScheduled || isInProgress;

              return (
                <tr key={rec._id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4">
                    {rec.product ? (
                      <>
                        <Link
                          to={`/admin/products/${rec.product._id || rec.product}`}
                          className="font-semibold text-text-primary hover:text-primary block"
                        >
                          {rec.product.name || "Unknown Equipment"}
                        </Link>
                        <span className="text-xs font-mono text-text-secondary">
                          {rec.product.sku}
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-text-secondary">Unknown Product</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-center font-semibold text-text-primary">
                    {rec.quantity}
                  </td>

                  <td className="py-3.5 px-4 max-w-xs">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium capitalize mb-1 ${
                        rec.maintenanceType === "corrective"
                          ? "bg-red-50 text-red-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {rec.maintenanceType || "scheduled"}
                    </span>
                    <p
                      className="text-xs text-text-primary truncate"
                      title={rec.issueDescription || rec.reason}
                    >
                      {rec.issueDescription || rec.reason || "No description provided"}
                    </p>
                  </td>

                  <td className="py-3.5 px-4 text-xs text-text-secondary whitespace-nowrap">
                    <div>
                      <span className="font-medium text-text-primary">Start:</span>{" "}
                      {formatDateTime(rec.startDate)}
                    </div>
                    <div className="mt-0.5">
                      <span className="font-medium text-text-primary">End:</span>{" "}
                      {formatDateTime(rec.endDate)}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-right font-semibold text-text-primary whitespace-nowrap">
                    {formatCurrency(rec.cost || 0)}
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <StatusBadge status={rec.status} />
                  </td>

                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onViewDetails(rec._id)}
                        title="View Details"
                        className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-icon-bg transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {isActive && (
                        <button
                          type="button"
                          onClick={() => onEdit(rec)}
                          title="Edit Maintenance"
                          className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-icon-bg transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      )}

                      {isScheduled && (
                        <button
                          type="button"
                          onClick={() => onStart(rec)}
                          title="Start Maintenance (Move units out of Available stock)"
                          className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
                        >
                          <Play className="w-4 h-4" />
                        </button>
                      )}

                      {isActive && (
                        <button
                          type="button"
                          onClick={() => onComplete(rec)}
                          title="Complete & Release Equipment"
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}

                      {isActive && (
                        <button
                          type="button"
                          onClick={() => onCancel(rec)}
                          title="Cancel Maintenance"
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

export default MaintenanceTable;
