import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  CreditCard,
  Receipt,
  Truck,
  ShieldCheck,
  Save,
  RotateCcw,
} from "lucide-react";
import Input from "../common/Input.jsx";
import Select from "../common/Select.jsx";
import Button from "../common/Button.jsx";
import { paiseToRupees, rupeesToPaise } from "../../utils/formatCurrency.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const buildDefaultValues = (settings) => {
  const depositType = settings?.depositConfig?.type || "percentage";
  const rawDepositValue = settings?.depositConfig?.value ?? 20;

  return {
    upiId: settings?.upiId || "",
    upiDisplayName: settings?.upiDisplayName || "RentSphere",
    invoicePrefix: settings?.invoicePrefix || "INV",
    currency: settings?.currency || "INR",
    taxConfig: {
      enabled: settings?.taxConfig?.enabled ?? true,
      gstin: settings?.taxConfig?.gstin || "",
      cgstRate: settings?.taxConfig?.cgstRate ?? 9,
      sgstRate: settings?.taxConfig?.sgstRate ?? 9,
      igstRate: settings?.taxConfig?.igstRate ?? 18,
    },
    depositConfig: {
      type: depositType,
      value:
        depositType === "fixed"
          ? paiseToRupees(rawDepositValue)
          : rawDepositValue,
    },
    transportationFee: {
      baseFee: paiseToRupees(settings?.transportationFee?.baseFee ?? 0),
      perKmFee: paiseToRupees(settings?.transportationFee?.perKmFee ?? 0),
    },
  };
};

export const PaymentSettingsForm = ({
  settings,
  onSave,
  onDirtyChange,
}) => {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    defaultValues: buildDefaultValues(settings),
  });

  const depositType = useWatch({ control, name: "depositConfig.type" });
  const taxEnabled = useWatch({ control, name: "taxConfig.enabled" });

  useEffect(() => {
    reset(buildDefaultValues(settings));
  }, [settings, reset]);

  useEffect(() => {
    if (onDirtyChange) {
      onDirtyChange(isDirty);
    }
  }, [isDirty, onDirtyChange]);

  const onSubmit = async (data) => {
    setServerError("");

    const numericDepositVal = Number(data.depositConfig.value);
    const depositValueForBackend =
      data.depositConfig.type === "fixed"
        ? rupeesToPaise(numericDepositVal)
        : numericDepositVal;

    const payload = {
      upiId: data.upiId.trim(),
      upiDisplayName: data.upiDisplayName.trim(),
      invoicePrefix: data.invoicePrefix.trim().toUpperCase(),
      currency: data.currency.trim().toUpperCase() || "INR",
      taxConfig: {
        enabled: Boolean(data.taxConfig.enabled),
        gstin: data.taxConfig.gstin.trim().toUpperCase(),
        cgstRate: Number(data.taxConfig.cgstRate),
        sgstRate: Number(data.taxConfig.sgstRate),
        igstRate: Number(data.taxConfig.igstRate),
      },
      depositConfig: {
        type: data.depositConfig.type,
        value: depositValueForBackend,
      },
      transportationFee: {
        baseFee: rupeesToPaise(data.transportationFee.baseFee),
        perKmFee: rupeesToPaise(data.transportationFee.perKmFee),
      },
    };

    try {
      await onSave(payload);
    } catch (err) {
      setServerError(extractErrorMessage(err, "Failed to update billing and payment settings."));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Payments, Tax, Deposit & Transport Fees
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Configure UPI payment details, GST rates, invoice numbering, security deposits, and delivery rates
            </p>
          </div>
        </div>

        {isDirty && (
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
            Unsaved changes
          </span>
        )}
      </div>

      {serverError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-danger font-medium">
          {serverError}
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-text-primary uppercase tracking-wider">
          <Receipt className="w-4 h-4 text-primary" />
          <span>UPI & Invoicing</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="UPI ID (VPA)"
            placeholder="rentsphere@upi"
            error={errors.upiId?.message}
            helperText="Used to generate dynamic UPI QR codes on PDF invoices"
            {...register("upiId", {
              pattern: {
                value: /^$|^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/,
                message: "Enter a valid UPI ID (e.g. name@bank)",
              },
            })}
          />

          <Input
            label="UPI Display Name"
            placeholder="RentSphere"
            error={errors.upiDisplayName?.message}
            {...register("upiDisplayName")}
          />

          <Input
            label="Invoice Prefix"
            placeholder="INV"
            required
            error={errors.invoicePrefix?.message}
            helperText="1 to 10 characters (automatically uppercased)"
            {...register("invoicePrefix", {
              required: "Invoice prefix is required",
              minLength: { value: 1, message: "At least 1 character required" },
              maxLength: { value: 10, message: "Maximum 10 characters allowed" },
            })}
          />

          <Input
            label="Currency Code"
            placeholder="INR"
            required
            error={errors.currency?.message}
            helperText="ISO currency code (e.g. INR)"
            {...register("currency", {
              required: "Currency is required",
              minLength: { value: 1, message: "Currency cannot be empty" },
              maxLength: { value: 10, message: "Maximum 10 characters allowed" },
            })}
          />
        </div>
      </div>

      <div className="pt-5 border-t border-border space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-text-primary uppercase tracking-wider">
            <Receipt className="w-4 h-4 text-primary" />
            <span>GST & Tax Configuration</span>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              className="w-4 h-4 accent-primary rounded border-border cursor-pointer"
              {...register("taxConfig.enabled")}
            />
            <span className="text-xs font-medium text-text-primary">
              Enable Tax on Bookings & Invoices
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-1">
            <Input
              label="GSTIN"
              placeholder="33ABCDE1234F1Z5"
              disabled={!taxEnabled}
              error={errors.taxConfig?.gstin?.message}
              {...register("taxConfig.gstin", {
                pattern: {
                  value: /^$|^[0-9A-Za-z]{15}$/,
                  message: "GSTIN must be 15 alphanumeric characters",
                },
              })}
            />
          </div>

          <Input
            label="CGST Rate (%)"
            type="number"
            step="0.01"
            disabled={!taxEnabled}
            error={errors.taxConfig?.cgstRate?.message}
            {...register("taxConfig.cgstRate", {
              required: "CGST rate is required",
              valueAsNumber: true,
              min: { value: 0, message: "Min 0%" },
              max: { value: 100, message: "Max 100%" },
            })}
          />

          <Input
            label="SGST Rate (%)"
            type="number"
            step="0.01"
            disabled={!taxEnabled}
            error={errors.taxConfig?.sgstRate?.message}
            {...register("taxConfig.sgstRate", {
              required: "SGST rate is required",
              valueAsNumber: true,
              min: { value: 0, message: "Min 0%" },
              max: { value: 100, message: "Max 100%" },
            })}
          />

          <Input
            label="IGST Rate (%)"
            type="number"
            step="0.01"
            disabled={!taxEnabled}
            error={errors.taxConfig?.igstRate?.message}
            {...register("taxConfig.igstRate", {
              required: "IGST rate is required",
              valueAsNumber: true,
              min: { value: 0, message: "Min 0%" },
              max: { value: 100, message: "Max 100%" },
            })}
          />
        </div>
      </div>

      <div className="pt-5 border-t border-border space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-text-primary uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <span>Default Security Deposit Configuration</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Deposit Calculation Method"
            required
            placeholder={null}
            options={[
              { value: "percentage", label: "Percentage of Taxable Rental (%)" },
              { value: "fixed", label: "Fixed Amount (₹)" },
            ]}
            error={errors.depositConfig?.type?.message}
            {...register("depositConfig.type", {
              required: "Deposit type is required",
            })}
          />

          <Input
            label={
              depositType === "fixed"
                ? "Fixed Deposit Amount (₹)"
                : "Deposit Percentage (%)"
            }
            type="number"
            step={depositType === "fixed" ? "0.01" : "1"}
            required
            error={errors.depositConfig?.value?.message}
            helperText={
              depositType === "fixed"
                ? "Entered in INR (₹); stored in backend as integer paise"
                : "Percentage applied to booking taxable subtotal (0–100%)"
            }
            {...register("depositConfig.value", {
              required: "Deposit value is required",
              valueAsNumber: true,
              min: { value: 0, message: "Deposit value cannot be negative" },
              validate: (val) => {
                if (isNaN(val)) return "Enter a valid number";
                if (depositType === "percentage" && val > 100) {
                  return "Percentage cannot exceed 100%";
                }
                return true;
              },
            })}
          />
        </div>
      </div>

      <div className="pt-5 border-t border-border space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-text-primary uppercase tracking-wider">
          <Truck className="w-4 h-4 text-primary" />
          <span>Default Transportation Arrangement Fees</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Base Arrangement Fee (₹)"
            type="number"
            step="0.01"
            required
            error={errors.transportationFee?.baseFee?.message}
            helperText="Amount in INR (₹), converted to paise on save"
            {...register("transportationFee.baseFee", {
              required: "Base fee is required",
              valueAsNumber: true,
              min: { value: 0, message: "Base fee cannot be negative" },
            })}
          />

          <Input
            label="Per-Kilometer Fee (₹ / km)"
            type="number"
            step="0.01"
            required
            error={errors.transportationFee?.perKmFee?.message}
            helperText="Amount in INR (₹), converted to paise on save"
            {...register("transportationFee.perKmFee", {
              required: "Per-km fee is required",
              valueAsNumber: true,
              min: { value: 0, message: "Per-km fee cannot be negative" },
            })}
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
        <Button
          type="button"
          variant="secondary"
          icon={RotateCcw}
          disabled={!isDirty || isSubmitting}
          onClick={() => {
            setServerError("");
            reset(buildDefaultValues(settings));
          }}
        >
          Reset
        </Button>

        <Button
          type="submit"
          variant="primary"
          icon={Save}
          disabled={!isDirty}
          isLoading={isSubmitting}
        >
          Save Financial Settings
        </Button>
      </div>
    </form>
  );
};

export default PaymentSettingsForm;
