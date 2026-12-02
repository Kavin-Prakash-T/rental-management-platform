import { Link } from "react-router-dom";
import {
  Play,
  CheckCircle,
  XCircle,
  Pencil,
  Calendar,
  Wrench,
  User,
  IndianRupee,
  StickyNote,
} from "lucide-react";
import Modal from "../common/Modal.jsx";
import Button from "../common/Button.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import Skeleton from "../common/Skeleton.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDateTime } from "../../utils/formatDate.js";

export const MaintenanceDetails = ({
  isOpen,
  onClose,
  record = null,
  isLoading = false,
  error = null,
  onEdit,
  onStart,
  onComplete,
  onCancel,
}) => {
  const isScheduled = record?.status === "scheduled";
  const isInProgress = record?.status === "in_progress";
  const isActive = isScheduled || isInProgress;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        record?.product
          ? `Maintenance — ${record.product.name}`
          : "Maintenance Record Details"
      }
      description="Inspect scheduled maintenance dates, stock impact, cost, and repair notes."
      maxWidth="max-w-2xl"
    >
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton count={5} height="h-10" />
        </div>
      ) : error ? (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-xs text-danger">
          {error}
        </div>
      ) : record ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-surface border border-border">
            <div>
              <Link
                to={`/admin/products/${record.product?._id || record.product}`}
                className="text-base font-bold text-text-primary hover:text-primary"
              >
                {record.product?.name || "Unknown Equipment"}
              </Link>
              <p className="text-xs font-mono text-text-secondary mt-0.5">
                {record.product?.sku}
              </p>
              {record.product && (
                <p className="text-xs text-text-secondary mt-1">
                  Current Stock:{" "}
                  <strong className="text-text-primary">
                    {record.product.availableQuantity} available
                  </strong>{" "}
                  / {record.product.totalQuantity} total (
                  {record.product.maintenanceQuantity} in maintenance)
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 capitalize">
                {record.maintenanceType}
              </span>
              <StatusBadge status={record.status} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-lg border border-border space-y-1.5">
              <p className="font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                Timeline
              </p>
              <p className="text-text-primary">
                <strong>Start:</strong> {formatDateTime(record.startDate)}
              </p>
              <p className="text-text-primary">
                <strong>Scheduled End:</strong> {formatDateTime(record.endDate)}
              </p>
              {record.actualCompletionDate && (
                <p className="text-emerald-700 font-medium">
                  <strong>Completed On:</strong>{" "}
                  {formatDateTime(record.actualCompletionDate)}
                </p>
              )}
            </div>

            <div className="p-3.5 rounded-lg border border-border space-y-1.5">
              <p className="font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-primary" />
                Units & Expense
              </p>
              <p className="text-text-primary">
                <strong>Units Covered:</strong> {record.quantity}
              </p>
              <p className="text-text-primary flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5 text-text-secondary" />
                <strong>Repair Cost:</strong> {formatCurrency(record.cost || 0)}
              </p>
              <p className="text-text-primary flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-text-secondary" />
                <strong>Technician:</strong>{" "}
                {record.performedBy || "Not assigned"}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-border bg-surface/60 space-y-3 text-xs">
            <div>
              <p className="font-semibold text-text-primary mb-1">
                Issue Description / Reason
              </p>
              <p className="text-text-secondary whitespace-pre-line">
                {record.issueDescription || record.reason || "No description provided."}
              </p>
            </div>

            {record.notes && (
              <div className="pt-2.5 border-t border-border">
                <p className="font-semibold text-text-primary mb-1 flex items-center gap-1.5">
                  <StickyNote className="w-3.5 h-3.5 text-primary" />
                  Service & Inspection Notes
                </p>
                <p className="text-text-secondary whitespace-pre-line">
                  {record.notes}
                </p>
              </div>
            )}
          </div>

          {isActive && (
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-border">
              <Button
                variant="outline"
                size="sm"
                icon={Pencil}
                onClick={() => {
                  onClose();
                  onEdit(record);
                }}
              >
                Edit
              </Button>

              {isScheduled && (
                <Button
                  variant="secondary"
                  size="sm"
                  icon={Play}
                  onClick={() => {
                    onClose();
                    onStart(record);
                  }}
                >
                  Start Service
                </Button>
              )}

              <Button
                variant="danger"
                size="sm"
                icon={XCircle}
                onClick={() => {
                  onClose();
                  onCancel(record);
                }}
              >
                Cancel
              </Button>

              <Button
                variant="primary"
                size="sm"
                icon={CheckCircle}
                onClick={() => {
                  onClose();
                  onComplete(record);
                }}
              >
                Complete & Release
              </Button>
            </div>
          )}
        </div>
      ) : null}
    </Modal>
  );
};

export default MaintenanceDetails;
