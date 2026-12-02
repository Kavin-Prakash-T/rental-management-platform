import { useState, useEffect } from "react";
import { Truck, AlertCircle } from "lucide-react";
import Modal from "../common/Modal.jsx";
import Input from "../common/Input.jsx";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import bookingService from "../../services/bookingService.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";
import { formatDateTime } from "../../utils/formatDate.js";

const toLocalDatetimeInput = (dateInput = new Date()) => {
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

export const IssueEquipmentModal = ({
  isOpen,
  onClose,
  booking,
  onSuccess,
}) => {
  const [actualStartDate, setActualStartDate] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setActualStartDate(toLocalDatetimeInput(new Date()));
      setNotes("");
      setServerError("");
    }
  }, [isOpen]);

  if (!booking) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const payload = {};
    if (actualStartDate) {
      const parsed = new Date(actualStartDate);
      if (isNaN(parsed.getTime())) {
        setServerError("Please provide a valid dispatch date and time.");
        return;
      }
      payload.actualStartDate = parsed.toISOString();
    }
    if (notes.trim()) {
      if (notes.trim().length > 1000) {
        setServerError("Dispatch notes cannot exceed 1000 characters.");
        return;
      }
      payload.notes = notes.trim();
    }

    setIsSubmitting(true);
    try {
      const res = await bookingService.issueBooking(booking._id, payload);
      if (onSuccess) {
        await onSuccess(res);
      }
      onClose();
    } catch (err) {
      setServerError(
        extractErrorMessage(err, "Failed to issue equipment for this booking.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Issue Equipment — ${booking.bookingNumber}`}
      description="Confirm physical handover of reserved equipment to customer."
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {serverError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-danger">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        <div className="p-3.5 rounded-lg bg-surface border border-border text-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-text-secondary">Customer:</span>
            <span className="font-semibold text-text-primary">
              {booking.customer?.name || "Customer"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Scheduled Rental Window:</span>
            <span className="font-medium text-text-primary">
              {formatDateTime(booking.startDate)} — {formatDateTime(booking.endDate)}
            </span>
          </div>
        </div>

        <div className="border border-border rounded-lg overflow-hidden">
          <div className="px-3.5 py-2 bg-slate-50 border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
            Equipment to Dispatch
          </div>
          <div className="divide-y divide-border max-h-48 overflow-y-auto">
            {(booking.items || []).map((item, idx) => (
              <div
                key={item._id || idx}
                className="px-3.5 py-2.5 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-semibold text-text-primary">
                    {item.name || item.product?.name}
                  </p>
                  <p className="font-mono text-text-secondary">
                    {item.sku || item.product?.sku}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-icon-bg text-primary font-semibold">
                  {item.quantity} unit(s)
                </span>
              </div>
            ))}
          </div>
        </div>

        <Input
          label="Actual Dispatch Date & Time"
          type="datetime-local"
          value={actualStartDate}
          onChange={(e) => setActualStartDate(e.target.value)}
          helperText="Defaults to current timestamp if left blank"
        />

        <Textarea
          label="Dispatch / Gate-Pass Notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Vehicle number, technician name, accessories checked..."
          helperText="Optional (appended to booking notes)"
        />

        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
          Issuing moves reserved quantities to active On-Rent stock and updates the booking status to{" "}
          <strong>Issued</strong>.
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            icon={Truck}
            isLoading={isSubmitting}
          >
            Confirm Equipment Issue
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default IssueEquipmentModal;
