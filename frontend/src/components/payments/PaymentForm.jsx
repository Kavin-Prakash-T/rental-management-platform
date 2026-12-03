import { useState, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { CreditCard, AlertCircle, Info } from "lucide-react";
import Modal from "../common/Modal.jsx";
import Input from "../common/Input.jsx";
import Select from "../common/Select.jsx";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import paymentService from "../../services/paymentService.js";
import {
  formatCurrency,
  paiseToRupees,
  rupeesToPaise,
} from "../../utils/formatCurrency.js";
import {
  extractErrorMessage,
  extractValidationErrors,
} from "../../utils/errorHandler.js";

const toLocalDatetimeInput = (dateInput = new Date()) => {
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const generateIdempotencyKey = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `pay-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const PaymentFormInner = ({
  booking = null,
  invoice = null,
  bookings = [],
  onClose,
  onSuccess,
}) => {
  const lockedBookingId = booking?._id || invoice?.booking?._id || invoice?.booking || "";
  const lockedInvoiceId = invoice?._id || "";

  const outstandingPaise =
    invoice?.pricing?.outstandingBalance !== undefined
      ? invoice.pricing.outstandingBalance
      : null;

  const defaultAmountRupees =
    outstandingPaise !== null && outstandingPaise > 0
      ? paiseToRupees(outstandingPaise)
      : booking?.totalAmount
      ? paiseToRupees(booking.totalAmount)
      : "";

  const [serverError, setServerError] = useState("");
  const [isLocked, setIsLocked] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState("");

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      booking: lockedBookingId,
      purpose: "rental",
      paymentMethod: "upi",
      amountRupees: defaultAmountRupees,
      transactionReference: "",
      paymentDate: toLocalDatetimeInput(new Date()),
      notes: "",
    },
  });

  const busy = isSubmitting || isLocked;

  const watchedMethod = useWatch({ control, name: "paymentMethod" });
  const watchedBookingId = useWatch({ control, name: "booking" });

  const bookingOptions = useMemo(
    () =>
      bookings
        .filter((b) => b.status !== "cancelled")
        .map((b) => ({
          value: b._id,
          label: `${b.bookingNumber} — ${b.customer?.name || "Customer"} (${b.status.toUpperCase()}) · ${formatCurrency(
            b.totalAmount || 0
          )}`,
        })),
    [bookings]
  );

  const selectedBooking = useMemo(
    () => booking || bookings.find((b) => b._id === watchedBookingId) || null,
    [booking, bookings, watchedBookingId]
  );

  const onSubmit = async (data) => {
    if (isLocked) return;
    setServerError("");

    const amountPaise = rupeesToPaise(data.amountRupees);
    if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
      setError("amountRupees", {
        type: "manual",
        message: "Payment amount must be greater than ₹0",
      });
      return;
    }

    if (outstandingPaise !== null && amountPaise > outstandingPaise) {
      setError("amountRupees", {
        type: "manual",
        message: `Amount exceeds invoice outstanding balance (${formatCurrency(
          outstandingPaise
        )})`,
      });
      return;
    }

    const requestKey = idempotencyKey || generateIdempotencyKey();
    if (!idempotencyKey) {
      setIdempotencyKey(requestKey);
    }

    const payload = {
      booking: data.booking,
      ...(lockedInvoiceId ? { invoice: lockedInvoiceId } : {}),
      amount: amountPaise,
      paymentMethod: data.paymentMethod,
      purpose: data.purpose,
      ...(data.transactionReference?.trim()
        ? { transactionReference: data.transactionReference.trim() }
        : {}),
      ...(data.paymentDate
        ? { paymentDate: new Date(data.paymentDate).toISOString() }
        : {}),
      ...(data.notes?.trim() ? { notes: data.notes.trim() } : {}),
      idempotencyKey: requestKey,
    };

    setIsLocked(true);
    try {
      const res = await paymentService.createPayment(payload);
      setIdempotencyKey("");
      if (onSuccess) {
        await onSuccess(res);
      }
      onClose();
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to record payment.");
      setServerError(msg);
      const fieldErrors = extractValidationErrors(err);
      for (const fe of fieldErrors) {
        if (fe.field === "amount") {
          setError("amountRupees", { type: "server", message: fe.message });
        } else if (fe.field) {
          setError(fe.field, { type: "server", message: fe.message });
        }
      }
    } finally {
      setIsLocked(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-danger">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      {invoice && (
        <div className="p-3.5 rounded-xl bg-surface border border-border grid grid-cols-3 gap-2 text-xs">
          <div>
            <span className="text-text-secondary block">Invoice</span>
            <strong className="text-text-primary">{invoice.invoiceNumber}</strong>
          </div>
          <div>
            <span className="text-text-secondary block">Total Paid</span>
            <strong className="text-emerald-700">
              {formatCurrency(invoice.pricing?.totalPaid || 0)}
            </strong>
          </div>
          <div>
            <span className="text-text-secondary block">Outstanding</span>
            <strong className="text-amber-700">
              {formatCurrency(invoice.pricing?.outstandingBalance || 0)}
            </strong>
          </div>
        </div>
      )}

      {!lockedBookingId ? (
        <Select
          label="Rental Booking"
          required
          placeholder="Select booking..."
          options={bookingOptions}
          error={errors.booking?.message}
          helperText={
            selectedBooking
              ? `Customer: ${selectedBooking.customer?.name || "N/A"} · Booking Total: ${formatCurrency(
                  selectedBooking.totalAmount || 0
                )}`
              : "Active non-cancelled invoice on this booking will be linked automatically if generated"
          }
          {...register("booking", {
            required: "Please select a rental booking",
          })}
        />
      ) : (
        <div className="p-3 rounded-lg bg-slate-50 border border-border text-xs flex items-center justify-between">
          <span className="text-text-secondary">Linked Booking:</span>
          <strong className="text-text-primary">
            {booking?.bookingNumber || invoice?.booking?.bookingNumber || lockedBookingId}
          </strong>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Payment Purpose"
          placeholder={null}
          options={[
            { value: "rental", label: "Rental Payment (Partial / Full)" },
            { value: "advance", label: "Advance Payment" },
            { value: "deposit", label: "Refundable Security Deposit" },
          ]}
          {...register("purpose")}
        />

        <Select
          label="Payment Method"
          placeholder={null}
          options={[
            { value: "upi", label: "UPI (Manual Verification)" },
            { value: "cash", label: "Cash" },
            { value: "bank_transfer", label: "Bank Transfer (NEFT/IMPS)" },
          ]}
          {...register("paymentMethod")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
        <div className="space-y-1.5">
          <Input
            label="Payment Amount (₹)"
            type="number"
            step="0.01"
            min="0.01"
            required
            error={errors.amountRupees?.message}
            {...register("amountRupees", {
              required: "Payment amount is required",
              valueAsNumber: true,
              min: { value: 0.01, message: "Amount must be greater than ₹0" },
            })}
          />

          {(outstandingPaise > 0 || selectedBooking?.refundableDeposit > 0) && (
            <div className="flex flex-wrap gap-1.5">
              {outstandingPaise > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setValue("amountRupees", paiseToRupees(outstandingPaise), {
                      shouldValidate: true,
                    })
                  }
                  className="text-[11px] px-2 py-0.5 rounded bg-icon-bg text-primary font-medium hover:bg-emerald-100 cursor-pointer"
                >
                  Full Balance ({formatCurrency(outstandingPaise)})
                </button>
              )}
              {selectedBooking?.refundableDeposit > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setValue("purpose", "deposit");
                    setValue(
                      "amountRupees",
                      paiseToRupees(selectedBooking.refundableDeposit),
                      { shouldValidate: true }
                    );
                  }}
                  className="text-[11px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium hover:bg-blue-100 cursor-pointer"
                >
                  Deposit ({formatCurrency(selectedBooking.refundableDeposit)})
                </button>
              )}
            </div>
          )}
        </div>

        <Input
          label="Transaction Reference / UTR"
          placeholder={
            watchedMethod === "cash"
              ? "Optional receipt no."
              : "UTR / UPI Ref / Bank TXN ID"
          }
          error={errors.transactionReference?.message}
          helperText="Unique manual reference per booking (prevents duplicates)"
          {...register("transactionReference", {
            maxLength: { value: 100, message: "Max 100 characters" },
          })}
        />
      </div>

      <Input
        label="Payment Date & Time"
        type="datetime-local"
        {...register("paymentDate")}
      />

      <Textarea
        label="Payment Verification Notes"
        rows={2}
        placeholder="Verified in bank statement / cash drawer..."
        error={errors.notes?.message}
        {...register("notes", {
          maxLength: { value: 1000, message: "Cannot exceed 1000 characters" },
        })}
      />

      <div className="p-3 rounded-lg bg-slate-50 border border-border flex items-start gap-2 text-[11px] text-text-secondary">
        <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <span>
          All payments are recorded manually by staff after confirming cash, UPI, or bank receipt. Scanning a UPI QR code alone never marks an invoice paid.
        </span>
      </div>

      <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onClose}
          disabled={busy}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          icon={CreditCard}
          isLoading={busy}
          disabled={busy}
        >
          Record Verified Payment
        </Button>
      </div>
    </form>
  );
};

export const PaymentForm = ({
  isOpen,
  onClose,
  booking = null,
  invoice = null,
  bookings = [],
  onSuccess,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Manual Payment"
      description="Record advance, partial, full, or security deposit payment received from customer."
      maxWidth="max-w-xl"
    >
      {isOpen && (
        <PaymentFormInner
          key={`${booking?._id || "any"}-${invoice?._id || "none"}`}
          booking={booking}
          invoice={invoice}
          bookings={bookings}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  );
};

export default PaymentForm;
