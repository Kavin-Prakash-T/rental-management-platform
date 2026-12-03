import { useState } from "react";
import { useForm } from "react-hook-form";
import { RotateCcw, AlertCircle, ShieldCheck } from "lucide-react";
import Modal from "../common/Modal.jsx";
import Input from "../common/Input.jsx";
import Select from "../common/Select.jsx";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import ConfirmDialog from "../common/ConfirmDialog.jsx";
import paymentService from "../../services/paymentService.js";
import {
  formatCurrency,
  paiseToRupees,
  rupeesToPaise,
} from "../../utils/formatCurrency.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const RefundModalInner = ({ payment, onClose, onSuccess }) => {
  const [serverError, setServerError] = useState("");
  const [pendingPayload, setPendingPayload] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isRefunding, setIsRefunding] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      amountRupees: paiseToRupees(payment.amount || 0),
      paymentMethod: payment.paymentMethod || "upi",
      transactionReference: "",
      notes: "",
    },
  });

  const handlePrepareRefund = (data) => {
    setServerError("");
    const amountPaise = rupeesToPaise(data.amountRupees);
    if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
      setError("amountRupees", {
        type: "manual",
        message: "Refund amount must be greater than ₹0",
      });
      return;
    }
    if (amountPaise > payment.amount) {
      setError("amountRupees", {
        type: "manual",
        message: `Cannot exceed original deposit payment (${formatCurrency(
          payment.amount
        )})`,
      });
      return;
    }

    setPendingPayload({
      amount: amountPaise,
      paymentMethod: data.paymentMethod,
      ...(data.transactionReference?.trim()
        ? { transactionReference: data.transactionReference.trim() }
        : {}),
      ...(data.notes?.trim() ? { notes: data.notes.trim() } : {}),
    });
    setConfirmOpen(true);
  };

  const handleConfirmRefund = async () => {
    if (!pendingPayload || isRefunding) return;
    setIsRefunding(true);
    setServerError("");
    try {
      const res = await paymentService.refundPayment(payment._id, pendingPayload);
      setConfirmOpen(false);
      if (onSuccess) {
        await onSuccess(res);
      }
      onClose();
    } catch (err) {
      setConfirmOpen(false);
      setServerError(
        extractErrorMessage(err, "Failed to process deposit refund.")
      );
    } finally {
      setIsRefunding(false);
    }
  };

  return (
    <>
      <form
        onSubmit={handleSubmit(handlePrepareRefund)}
        className="space-y-4"
        noValidate
      >
        {serverError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-danger">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-2.5 text-xs text-blue-900">
          <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">
              Deposit Receipt: {payment.paymentNumber} (
              {formatCurrency(payment.amount)})
            </p>
            <p className="mt-0.5">
              You can refund the full remaining deposit or a partial amount after deducting repair/damage charges.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Refund Amount (₹)"
            type="number"
            step="0.01"
            min="0.01"
            required
            error={errors.amountRupees?.message}
            {...register("amountRupees", {
              required: "Refund amount is required",
              valueAsNumber: true,
              min: { value: 0.01, message: "Must be greater than ₹0" },
            })}
          />

          <Select
            label="Refund Method"
            placeholder={null}
            options={[
              { value: "upi", label: "UPI" },
              { value: "cash", label: "Cash" },
              { value: "bank_transfer", label: "Bank Transfer" },
            ]}
            {...register("paymentMethod")}
          />
        </div>

        <Input
          label="Refund Reference / UTR"
          placeholder="Optional refund transaction reference"
          {...register("transactionReference", {
            maxLength: { value: 100, message: "Max 100 characters" },
          })}
        />

        <Textarea
          label="Refund Inspection Notes"
          rows={2}
          placeholder="Equipment returned undamaged, full deposit released..."
          {...register("notes", {
            maxLength: { value: 1000, message: "Max 1000 characters" },
          })}
        />

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isRefunding}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            icon={RotateCcw}
            disabled={isRefunding}
          >
            Review & Refund Deposit
          </Button>
        </div>
      </form>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmRefund}
        title="Confirm Deposit Refund"
        message={
          pendingPayload
            ? `Issue refund of ${formatCurrency(pendingPayload.amount)} against deposit ${payment.paymentNumber}?`
            : ""
        }
        confirmText="Confirm Refund"
        cancelText="Back"
        variant="primary"
        isLoading={isRefunding}
      />
    </>
  );
};

export const RefundModal = ({ isOpen, onClose, payment, onSuccess }) => {
  if (!payment) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Refund Security Deposit — ${payment.paymentNumber}`}
      description="Only verified deposit payments can be refunded."
      maxWidth="max-w-lg"
    >
      {isOpen && (
        <RefundModalInner
          key={payment._id}
          payment={payment}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  );
};

export default RefundModal;
