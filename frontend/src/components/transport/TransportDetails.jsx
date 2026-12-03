import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Truck,
  Phone,
  MapPin,
  Calendar,
  Pencil,
  XCircle,
  CheckCircle2,
  Building2,
  StickyNote,
  IndianRupee,
} from "lucide-react";
import Modal from "../common/Modal.jsx";
import Select from "../common/Select.jsx";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import Skeleton from "../common/Skeleton.jsx";
import transportService from "../../services/transportService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDateTime } from "../../utils/formatDate.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const formatFullAddress = (addr) => {
  if (!addr) return "Not specified";
  const parts = [addr.street, addr.city, addr.state, addr.pincode].filter(
    Boolean
  );
  return parts.length > 0 ? parts.join(", ") : "Not specified";
};

const TransportDetailsInner = ({
  record,
  onEdit,
  onCancel,
  onClose,
  onStatusUpdated,
}) => {
  const [nextStatus, setNextStatus] = useState(record.status || "scheduled");
  const [nextPaymentStatus, setNextPaymentStatus] = useState(
    record.paymentStatus || "pending"
  );
  const [statusNote, setStatusNote] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState("");

  const isCancelled = record.status === "cancelled";
  const isCompleted = record.status === "completed";
  const isCustomerDirect = record.paymentResponsibility === "customer_direct";
  const providerCharge = record.transportationCost || 0;
  const shopFee = record.arrangementFee || 0;
  const shopBilledTotal = isCustomerDirect ? shopFee : providerCharge + shopFee;

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    setStatusError("");
    setUpdatingStatus(true);
    try {
      const res = await transportService.updateTransportStatus(record._id, {
        status: nextStatus,
        paymentStatus: nextPaymentStatus,
        ...(statusNote.trim() ? { notes: statusNote.trim() } : {}),
      });
      if (onStatusUpdated) {
        await onStatusUpdated(res);
      }
      setStatusNote("");
    } catch (err) {
      setStatusError(
        extractErrorMessage(err, "Failed to update transportation status.")
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-5 max-h-[78vh] overflow-y-auto pr-1">
      {/* Header Summary */}
      <div className="p-4 rounded-xl bg-surface border border-border flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {record.booking ? (
              <Link
                to={`/admin/bookings/${record.booking._id || record.booking}`}
                className="text-base font-bold text-text-primary hover:text-primary"
              >
                {record.booking.bookingNumber}
              </Link>
            ) : (
              <span className="text-base font-bold text-text-primary">
                Transportation Record
              </span>
            )}
            <span className="px-2 py-0.5 rounded bg-slate-200/70 text-slate-700 text-xs font-medium capitalize">
              {record.serviceType}
            </span>
          </div>

          {record.booking?.customer && (
            <p className="text-xs text-text-secondary">
              Customer:{" "}
              <strong className="text-text-primary">
                {record.booking.customer.name}
              </strong>{" "}
              ({record.booking.customer.phone})
            </p>
          )}

          <p className="text-xs text-text-secondary flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-primary" />
            Scheduled: <strong className="text-text-primary">{formatDateTime(record.scheduledDate)}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={record.status} />
          <StatusBadge status={record.paymentStatus} />
          <StatusBadge status={record.paymentResponsibility} />
        </div>
      </div>

      {/* External Provider & Vehicle */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-xl border border-border space-y-2">
          <p className="font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-primary" />
            External Carrier Details
          </p>
          <p className="text-sm font-bold text-text-primary">
            {record.providerName}
          </p>
          <p className="text-text-secondary flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5" />
            {record.contactNumber}
          </p>
          <p className="text-text-secondary">
            Vehicle Number:{" "}
            <strong className="font-mono text-text-primary">
              {record.vehicleNumber || "Not specified"}
            </strong>
          </p>
        </div>

        {/* Financial Distinction Card */}
        <div className="p-4 rounded-xl border border-border space-y-2 bg-slate-50/60">
          <p className="font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
            <IndianRupee className="w-3.5 h-3.5 text-primary" />
            Financial Responsibility Split
          </p>
          <div className="flex justify-between">
            <span className="text-text-secondary">
              {isCustomerDirect
                ? "Paid Direct by Customer to Provider:"
                : "Pass-Through Payable to Provider:"}
            </span>
            <span className="font-semibold text-text-primary">
              {formatCurrency(providerCharge)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-emerald-700 font-medium">
              Shop Arrangement Fee (Revenue):
            </span>
            <span className="font-bold text-primary">
              {formatCurrency(shopFee)}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-border font-bold text-text-primary">
            <span>Total Collected via Shop:</span>
            <span>{formatCurrency(shopBilledTotal)}</span>
          </div>
        </div>
      </div>

      {/* Addresses */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-3.5 rounded-xl border border-border space-y-1">
          <p className="font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-600" />
            Pickup Location
          </p>
          <p className="text-text-primary leading-relaxed">
            {formatFullAddress(record.pickupAddress)}
          </p>
        </div>

        <div className="p-3.5 rounded-xl border border-border space-y-1">
          <p className="font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            Delivery Location
          </p>
          <p className="text-text-primary leading-relaxed">
            {formatFullAddress(record.deliveryAddress)}
          </p>
        </div>
      </div>

      {record.notes && (
        <div className="p-3.5 rounded-xl border border-border bg-surface/60 text-xs space-y-1">
          <p className="font-semibold text-text-primary flex items-center gap-1.5">
            <StickyNote className="w-3.5 h-3.5 text-primary" />
            Notes
          </p>
          <p className="text-text-secondary whitespace-pre-line">
            {record.notes}
          </p>
        </div>
      )}

      {/* Status & Settlement Update Control */}
      {!isCancelled && (
        <form
          onSubmit={handleStatusSubmit}
          className="p-4 rounded-xl border border-border bg-card space-y-3"
        >
          <p className="text-xs font-semibold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-primary" />
            Update Logistics & Payment Settlement Status
          </p>

          {statusError && (
            <p className="text-xs text-danger font-medium">{statusError}</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Transport Status"
              placeholder={null}
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
              options={[
                { value: "scheduled", label: "Scheduled" },
                { value: "in_transit", label: "In Transit" },
                { value: "completed", label: "Completed" },
              ]}
            />

            <Select
              label="Payment Status"
              placeholder={null}
              value={nextPaymentStatus}
              onChange={(e) => setNextPaymentStatus(e.target.value)}
              options={[
                { value: "pending", label: "Pending" },
                { value: "collected", label: "Collected from Customer" },
                { value: "paid_to_provider", label: "Paid to Provider" },
                { value: "completed", label: "Completed" },
              ]}
            />
          </div>

          <Textarea
            label="Status Update Note (Appended)"
            rows={2}
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
            placeholder="Provider arrived at venue, settled carrier receipt..."
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                icon={Pencil}
                onClick={() => {
                  onClose();
                  onEdit(record);
                }}
              >
                Edit Full Record
              </Button>

              {!isCompleted && (
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  icon={XCircle}
                  onClick={() => {
                    onClose();
                    onCancel(record);
                  }}
                >
                  Cancel Transport
                </Button>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              icon={CheckCircle2}
              isLoading={updatingStatus}
            >
              Update Status
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export const TransportDetails = ({
  isOpen,
  onClose,
  record = null,
  isLoading = false,
  error = null,
  onEdit,
  onCancel,
  onStatusUpdated,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        record?.providerName
          ? `Transport — ${record.providerName}`
          : "Transportation Details"
      }
      description="Inspect carrier details, addresses, fee split, and settlement status."
      maxWidth="max-w-3xl"
    >
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton count={5} height="h-12" />
        </div>
      ) : error ? (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-xs text-danger">
          {error}
        </div>
      ) : record ? (
        <TransportDetailsInner
          key={`${record._id}-${record.status}-${record.paymentStatus}-${record.updatedAt || ""}`}
          record={record}
          onEdit={onEdit}
          onCancel={onCancel}
          onClose={onClose}
          onStatusUpdated={onStatusUpdated}
        />
      ) : null}
    </Modal>
  );
};

export default TransportDetails;
