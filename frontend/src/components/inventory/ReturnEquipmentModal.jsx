import { useState, useEffect, useMemo } from "react";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { RotateCcw, AlertCircle, Wrench, CheckCircle2 } from "lucide-react";
import Modal from "../common/Modal.jsx";
import Input from "../common/Input.jsx";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import bookingService from "../../services/bookingService.js";
import { extractErrorMessage, extractValidationErrors } from "../../utils/errorHandler.js";

const toLocalDatetimeInput = (dateInput = new Date()) => {
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const CONDITION_OPTIONS = [
  { value: "good", label: "Good (Serviceable -> Available)" },
  { value: "fair", label: "Fair (Serviceable -> Available)" },
  { value: "damaged", label: "Damaged (Routes to Maintenance)" },
  { value: "poor", label: "Poor (Routes to Maintenance)" },
];

const buildDefaultReturnValues = (booking) => {
  const pendingItems = (booking?.items || [])
    .map((item) => {
      const totalIssued = item.issuedQuantity || item.quantity || 0;
      const returnedSoFar = item.returnedQuantity || 0;
      const remaining = Math.max(0, totalIssued - returnedSoFar);
      return {
        product: item.product?._id || item.product,
        name: item.name || item.product?.name || "Equipment",
        sku: item.sku || item.product?.sku || "",
        issuedQuantity: totalIssued,
        returnedSoFar,
        damagedSoFar: item.damagedQuantity || 0,
        remaining,
        quantity: remaining,
        condition: "good",
        notes: "",
      };
    })
    .filter((item) => item.remaining > 0);

  return {
    returnDate: toLocalDatetimeInput(new Date()),
    notes: "",
    items: pendingItems,
  };
};

export const ReturnEquipmentModal = ({
  isOpen,
  onClose,
  booking,
  onSuccess,
}) => {
  const [serverError, setServerError] = useState("");

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: buildDefaultReturnValues(booking),
  });

  const { fields } = useFieldArray({
    control,
    name: "items",
  });

  useEffect(() => {
    if (isOpen && booking) {
      setServerError("");
      reset(buildDefaultReturnValues(booking));
    }
  }, [isOpen, booking, reset]);

  const watchedItems = useWatch({ control, name: "items" });

  const returnSummary = useMemo(() => {
    const itemsList = watchedItems || [];
    let serviceableCount = 0;
    let damagedCount = 0;
    let remainingAfterReturn = 0;

    for (const item of itemsList) {
      const qty = Math.max(0, parseInt(item?.quantity, 10) || 0);
      const rem = item?.remaining || 0;
      const clampedQty = Math.min(qty, rem);
      remainingAfterReturn += Math.max(0, rem - clampedQty);

      if (clampedQty > 0) {
        if (item.condition === "damaged" || item.condition === "poor") {
          damagedCount += clampedQty;
        } else {
          serviceableCount += clampedQty;
        }
      }
    }

    return {
      totalReturning: serviceableCount + damagedCount,
      serviceableCount,
      damagedCount,
      willCompleteBooking:
        serviceableCount + damagedCount > 0 && remainingAfterReturn === 0,
    };
  }, [watchedItems]);

  if (!booking) return null;

  const onSubmit = async (data) => {
    setServerError("");

    const activeReturnItems = [];
    for (let i = 0; i < (data.items || []).length; i += 1) {
      const it = data.items[i];
      const qty = parseInt(it.quantity, 10) || 0;
      if (qty === 0) continue;

      if (qty < 0 || qty > it.remaining) {
        setServerError(
          `Invalid return quantity for ${it.name}. Must be between 0 and ${it.remaining}.`
        );
        return;
      }

      activeReturnItems.push({
        product: it.product,
        quantity: qty,
        condition: it.condition || "good",
        ...(it.notes?.trim() ? { notes: it.notes.trim() } : {}),
      });
    }

    if (activeReturnItems.length === 0) {
      setServerError("Specify a return quantity greater than 0 for at least one equipment item.");
      return;
    }

    const payload = {
      items: activeReturnItems,
    };

    if (data.returnDate) {
      const parsed = new Date(data.returnDate);
      if (isNaN(parsed.getTime())) {
        setServerError("Please provide a valid return date and time.");
        return;
      }
      payload.returnDate = parsed.toISOString();
    }

    if (data.notes?.trim()) {
      payload.notes = data.notes.trim();
    }

    try {
      const res = await bookingService.returnBooking(booking._id, payload);
      if (onSuccess) {
        await onSuccess(res);
      }
      onClose();
    } catch (err) {
      const validationErrors = extractValidationErrors(err);
      const firstFieldMsg = validationErrors?.[0]?.message;
      setServerError(
        firstFieldMsg ||
          extractErrorMessage(err, "Failed to process equipment return.")
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Check In Returned Equipment — ${booking.bookingNumber}`}
      description="Record full or partial physical returns and inspect equipment condition."
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-danger">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        {fields.length === 0 ? (
          <div className="p-6 text-center text-xs text-text-secondary bg-surface rounded-lg border border-border">
            All issued items on this booking have already been returned.
          </div>
        ) : (
          <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-1">
            {fields.map((field, index) => {
              const currentCondition = watchedItems?.[index]?.condition || "good";
              const isDamagedCondition =
                currentCondition === "damaged" || currentCondition === "poor";

              return (
                <div
                  key={field.id}
                  className={`p-4 rounded-xl border space-y-3 ${
                    isDamagedCondition
                      ? "bg-red-50/40 border-red-200"
                      : "bg-surface border-border"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-text-primary">
                        {field.name}
                      </p>
                      <p className="text-xs font-mono text-text-secondary">
                        {field.sku}
                      </p>
                    </div>

                    <div className="text-xs text-right space-y-0.5">
                      <p className="text-text-secondary">
                        Issued: <strong className="text-text-primary">{field.issuedQuantity}</strong>{" "}
                        | Returned: <strong className="text-text-primary">{field.returnedSoFar}</strong>
                      </p>
                      <p className="font-semibold text-primary">
                        Remaining to return: {field.remaining}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-text-primary mb-1">
                        Return Qty Now (0–{field.remaining})
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={field.remaining}
                        step={1}
                        className="w-full px-3 py-2 text-sm bg-card border border-border rounded-lg focus:outline-none focus:border-primary"
                        {...register(`items.${index}.quantity`, {
                          valueAsNumber: true,
                          min: { value: 0, message: "Cannot be negative" },
                          max: {
                            value: field.remaining,
                            message: `Max ${field.remaining} remaining`,
                          },
                        })}
                      />
                      {errors?.items?.[index]?.quantity && (
                        <p className="text-xs text-danger mt-1">
                          {errors.items[index].quantity.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-text-primary mb-1">
                        Return Condition
                      </label>
                      <select
                        className="w-full px-3 py-2 text-sm bg-card border border-border rounded-lg focus:outline-none focus:border-primary"
                        {...register(`items.${index}.condition`)}
                      >
                        {CONDITION_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-text-primary mb-1">
                        Item Condition Notes
                      </label>
                      <input
                        type="text"
                        placeholder={
                          isDamagedCondition
                            ? "Describe damage for maintenance ticket"
                            : "Optional inspection note"
                        }
                        className="w-full px-3 py-2 text-sm bg-card border border-border rounded-lg focus:outline-none focus:border-primary"
                        {...register(`items.${index}.notes`, {
                          maxLength: { value: 500, message: "Max 500 chars" },
                        })}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border">
          <Input
            label="Check-In Date & Time"
            type="datetime-local"
            {...register("returnDate")}
          />

          <Textarea
            label="General Return Log Notes"
            rows={2}
            placeholder="Returned by venue coordinator, cables counted..."
            {...register("notes", {
              maxLength: { value: 1000, message: "Notes cannot exceed 1000 characters" },
            })}
          />
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 border border-border flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Serviceable: {returnSummary.serviceableCount}
            </span>
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                returnSummary.damagedCount > 0 ? "text-danger" : "text-text-secondary"
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              Damaged (to Maintenance): {returnSummary.damagedCount}
            </span>
          </div>

          <span className="font-semibold text-text-primary">
            {returnSummary.totalReturning === 0
              ? "Select quantities to return"
              : returnSummary.willCompleteBooking
              ? "Final Return -> Completes Booking"
              : "Partial Return -> Booking Stays Issued"}
          </span>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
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
            icon={RotateCcw}
            isLoading={isSubmitting}
            disabled={fields.length === 0}
          >
            Record Return ({returnSummary.totalReturning} units)
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ReturnEquipmentModal;
