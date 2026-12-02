import { useState } from "react";
import { useForm } from "react-hook-form";
import { CheckCircle, AlertCircle } from "lucide-react";
import Modal from "../common/Modal.jsx";
import Input from "../common/Input.jsx";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import maintenanceService from "../../services/maintenanceService.js";
import { paiseToRupees, rupeesToPaise } from "../../utils/formatCurrency.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const toLocalDatetimeInput = (dateInput = new Date()) => {
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const CompleteMaintenanceForm = ({ record, onClose, onSuccess }) => {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      actualCompletionDate: toLocalDatetimeInput(new Date()),
      costRupees: record?.cost ? paiseToRupees(record.cost) : 0,
      performedBy: record?.performedBy || "",
      notes: "",
    },
  });

  const onSubmit = async (data) => {
    setServerError("");

    const payload = {
      cost: Math.max(0, rupeesToPaise(data.costRupees || 0)),
    };

    if (data.actualCompletionDate) {
      const parsed = new Date(data.actualCompletionDate);
      if (isNaN(parsed.getTime())) {
        setServerError("Please provide a valid completion date and time.");
        return;
      }
      payload.actualCompletionDate = parsed.toISOString();
    }

    if (data.performedBy?.trim()) {
      payload.performedBy = data.performedBy.trim();
    }

    if (data.notes?.trim()) {
      payload.notes = data.notes.trim();
    }

    try {
      const res = await maintenanceService.completeMaintenance(record._id, payload);
      if (onSuccess) {
        await onSuccess(res);
      }
      onClose();
    } catch (err) {
      setServerError(
        extractErrorMessage(err, "Failed to complete maintenance record.")
      );
    }
  };

  const isInProgress = record.status === "in_progress";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-danger">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
        <p className="font-semibold">
          {record.product?.name} ({record.product?.sku}) — {record.quantity} unit(s)
        </p>
        <p>
          {isInProgress
            ? `Completing releases ${record.quantity} unit(s) from maintenance pool back to Available warehouse inventory.`
            : "Completing closes this scheduled maintenance ticket."}
        </p>
      </div>

      <Input
        label="Actual Completion Date & Time"
        type="datetime-local"
        error={errors.actualCompletionDate?.message}
        {...register("actualCompletionDate")}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Final Maintenance Cost (₹)"
          type="number"
          step="0.01"
          min="0"
          error={errors.costRupees?.message}
          {...register("costRupees", {
            valueAsNumber: true,
            min: { value: 0, message: "Cost cannot be negative" },
          })}
        />

        <Input
          label="Completed By / Technician"
          placeholder="Technician or service vendor"
          error={errors.performedBy?.message}
          {...register("performedBy", {
            maxLength: { value: 200, message: "Max 200 chars" },
          })}
        />
      </div>

      <Textarea
        label="Completion & Testing Notes"
        rows={3}
        placeholder="Replaced parts, safety-checked and cleared for rental..."
        error={errors.notes?.message}
        {...register("notes", {
          maxLength: { value: 1000, message: "Notes cannot exceed 1000 characters" },
        })}
      />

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
          icon={CheckCircle}
          isLoading={isSubmitting}
        >
          Complete & Release Stock
        </Button>
      </div>
    </form>
  );
};

export const CompleteMaintenanceModal = ({
  isOpen,
  onClose,
  record,
  onSuccess,
}) => {
  if (!record) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Complete Maintenance & Release Equipment"
      description="Confirm completion details and return serviced units to available stock."
      maxWidth="max-w-lg"
    >
      {isOpen && (
        <CompleteMaintenanceForm
          key={record._id}
          record={record}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  );
};

export default CompleteMaintenanceModal;
