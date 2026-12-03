import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Receipt, Save, AlertCircle, AlertTriangle } from "lucide-react";
import Modal from "../common/Modal.jsx";
import Input from "../common/Input.jsx";
import Select from "../common/Select.jsx";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import expenseService, {
  EXPENSE_CATEGORIES,
} from "../../services/expenseService.js";
import { paiseToRupees, rupeesToPaise } from "../../utils/formatCurrency.js";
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

const ExpenseFormInner = ({ initialExpense = null, onClose, onSuccess }) => {
  const isEditing = Boolean(initialExpense?._id);
  const [serverError, setServerError] = useState("");

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      category: initialExpense?.category || "miscellaneous",
      amountRupees: initialExpense
        ? paiseToRupees(initialExpense.amount || 0)
        : "",
      description: initialExpense?.description || "",
      date: initialExpense?.date
        ? toLocalDatetimeInput(initialExpense.date)
        : toLocalDatetimeInput(new Date()),
      paymentMethod: initialExpense?.paymentMethod || "cash",
      notes: initialExpense?.notes || "",
    },
  });

  const watchedCategory = useWatch({ control, name: "category" });

  const onSubmit = async (data) => {
    setServerError("");

    const amountPaise = rupeesToPaise(data.amountRupees);
    if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
      setError("amountRupees", {
        type: "manual",
        message: "Expense amount must be greater than ₹0",
      });
      return;
    }

    const parsedDate = data.date ? new Date(data.date) : new Date();
    if (isNaN(parsedDate.getTime())) {
      setError("date", {
        type: "manual",
        message: "Please provide a valid expense date",
      });
      return;
    }

    const payload = {
      category: data.category,
      amount: amountPaise,
      description: data.description.trim(),
      date: parsedDate.toISOString(),
      paymentMethod: data.paymentMethod,
      notes: data.notes?.trim() || "",
    };

    try {
      const res = isEditing
        ? await expenseService.updateExpense(initialExpense._id, payload)
        : await expenseService.createExpense(payload);

      if (onSuccess) {
        await onSuccess(res, isEditing);
      }
      onClose();
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to save expense record.");
      setServerError(msg);
      const fieldErrors = extractValidationErrors(err);
      for (const fe of fieldErrors) {
        if (fe.field === "amount") {
          setError("amountRupees", { type: "server", message: fe.message });
        } else if (fe.field) {
          setError(fe.field, { type: "server", message: fe.message });
        }
      }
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

      {watchedCategory === "maintenance" && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            Repair costs tracked inside <strong>Equipment Maintenance</strong> are already included in operating analytics. Only log unlinked overhead repairs here to avoid double-counting.
          </span>
        </div>
      )}

      {watchedCategory === "fuel" && (
        <div className="p-3 rounded-lg bg-slate-50 border border-border flex items-start gap-2 text-xs text-text-secondary">
          <AlertTriangle className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
          <span>
            Customer-direct external carrier charges and pass-through bookings are handled under <strong>External Transportation</strong> — do not double-count carrier pass-through payments as shop expenses.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Expense Category"
          required
          placeholder={null}
          options={EXPENSE_CATEGORIES}
          error={errors.category?.message}
          {...register("category", { required: "Category is required" })}
        />

        <Input
          label="Amount (₹)"
          type="number"
          step="0.01"
          min="0.01"
          required
          error={errors.amountRupees?.message}
          {...register("amountRupees", {
            required: "Expense amount is required",
            valueAsNumber: true,
            min: { value: 0.01, message: "Expense amount must be greater than ₹0" },
          })}
        />
      </div>

      <Input
        label="Description"
        placeholder="Monthly warehouse rent, electricity bill, diesel refill..."
        required
        error={errors.description?.message}
        {...register("description", {
          required: "Description is required",
          minLength: { value: 2, message: "Must be at least 2 characters" },
          maxLength: { value: 500, message: "Cannot exceed 500 characters" },
        })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Expense Date & Time"
          type="datetime-local"
          required
          error={errors.date?.message}
          {...register("date", { required: "Expense date is required" })}
        />

        <Select
          label="Payment Method"
          required
          placeholder={null}
          options={[
            { value: "cash", label: "Cash" },
            { value: "upi", label: "UPI" },
            { value: "bank_transfer", label: "Bank Transfer" },
          ]}
          error={errors.paymentMethod?.message}
          {...register("paymentMethod", {
            required: "Payment method is required",
          })}
        />
      </div>

      <Textarea
        label="Notes / Receipt Reference"
        rows={2}
        placeholder="Bill number, vendor name, or audit context..."
        error={errors.notes?.message}
        {...register("notes", {
          maxLength: { value: 1000, message: "Cannot exceed 1000 characters" },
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
          icon={isEditing ? Save : Receipt}
          isLoading={isSubmitting}
        >
          {isEditing ? "Save Correction" : "Record Expense"}
        </Button>
      </div>
    </form>
  );
};

export const ExpenseForm = ({
  isOpen,
  onClose,
  initialExpense = null,
  onSuccess,
}) => {
  const isEditing = Boolean(initialExpense?._id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Operating Expense" : "Record Business Expense"}
      description={
        isEditing
          ? "Update expense category, amount, date, payment method, or notes."
          : "Record shop operating expenses accurately in RentSphere ledger."
      }
      maxWidth="max-w-xl"
    >
      {isOpen && (
        <ExpenseFormInner
          key={initialExpense?._id || "new-expense"}
          initialExpense={initialExpense}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  );
};

export default ExpenseForm;
