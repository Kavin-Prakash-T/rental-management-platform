import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Info } from "lucide-react";
import Input from "../common/Input.jsx";
import Select from "../common/Select.jsx";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import { paiseToRupees, rupeesToPaise } from "../../utils/formatCurrency.js";
import { extractErrorMessage, extractValidationErrors } from "../../utils/errorHandler.js";

const buildDefaultValues = (product) => ({
  name: product?.name || "",
  sku: product?.sku || "",
  category: product?.category?._id || product?.category || "",
  description: product?.description || "",
  totalQuantity: product?.totalQuantity ?? 1,
  dailyRate: product ? paiseToRupees(product.dailyRate) : "",
  hourlyRate: product ? paiseToRupees(product.hourlyRate) : 0,
  purchasePrice: product ? paiseToRupees(product.purchasePrice) : 0,
  condition: product?.condition || "good",
  isActive: product ? Boolean(product.isActive) : true,
});

export const ProductForm = ({
  initialProduct = null,
  activeCategories = [],
  onSubmitProduct,
  onCancel,
}) => {
  const isEditing = Boolean(initialProduct?._id);
  const [serverError, setServerError] = useState("");

  const committedQuantity = useMemo(() => {
    if (!initialProduct) return 0;
    return (
      (initialProduct.reservedQuantity || 0) +
      (initialProduct.issuedQuantity || 0) +
      (initialProduct.maintenanceQuantity || 0) +
      (initialProduct.damagedQuantity || 0)
    );
  }, [initialProduct]);

  const categoryOptions = useMemo(() => {
    const opts = activeCategories.map((c) => ({
      value: c._id,
      label: c.name,
    }));

    const currentCat = initialProduct?.category;
    if (
      currentCat &&
      typeof currentCat === "object" &&
      currentCat._id &&
      !opts.some((o) => o.value === currentCat._id)
    ) {
      opts.unshift({
        value: currentCat._id,
        label: `${currentCat.name} (Inactive)`,
      });
    }

    return opts;
  }, [activeCategories, initialProduct]);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: buildDefaultValues(initialProduct),
  });

  useEffect(() => {
    reset(buildDefaultValues(initialProduct));
  }, [initialProduct, reset]);

  const onSubmit = async (data) => {
    setServerError("");

    const payload = {
      name: data.name.trim(),
      category: data.category,
      description: data.description.trim(),
      totalQuantity: parseInt(data.totalQuantity, 10),
      dailyRate: rupeesToPaise(data.dailyRate),
      hourlyRate: rupeesToPaise(data.hourlyRate || 0),
      purchasePrice: rupeesToPaise(data.purchasePrice || 0),
      condition: data.condition,
      isActive: Boolean(data.isActive),
    };

    if (data.sku && data.sku.trim()) {
      payload.sku = data.sku.trim().toUpperCase();
    }

    try {
      await onSubmitProduct(payload);
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to save equipment product.");
      setServerError(msg);

      if (err.response?.status === 409 || msg.toLowerCase().includes("sku")) {
        setError("sku", { type: "server", message: msg });
      }
      if (msg.toLowerCase().includes("category")) {
        setError("category", { type: "server", message: msg });
      }
      if (msg.toLowerCase().includes("quantity")) {
        setError("totalQuantity", { type: "server", message: msg });
      }

      const fieldErrors = extractValidationErrors(err);
      for (const fe of fieldErrors) {
        if (fe.field) {
          setError(fe.field, { type: "server", message: fe.message });
        }
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-danger font-medium">
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <Input
            label="Equipment Name"
            placeholder="e.g. JBL VRX932LA Line Array Speaker"
            required
            error={errors.name?.message}
            {...register("name", {
              required: "Equipment name is required",
              validate: (val) => {
                const len = val.trim().length;
                if (len < 2) return "Name must be at least 2 characters long";
                if (len > 150) return "Name cannot exceed 150 characters";
                return true;
              },
            })}
          />
        </div>

        <Input
          label="SKU Code"
          placeholder={isEditing ? "SKU-001" : "Leave blank to auto-generate"}
          error={errors.sku?.message}
          helperText="Unique uppercase identifier (2–50 chars if specified)"
          {...register("sku", {
            validate: (val) => {
              const trimmed = val.trim();
              if (!trimmed) return isEditing ? "SKU cannot be empty when editing" : true;
              if (trimmed.length < 2) return "SKU must be at least 2 characters";
              if (trimmed.length > 50) return "SKU cannot exceed 50 characters";
              return true;
            },
          })}
        />

        <Select
          label="Category"
          placeholder="Select an active category"
          required
          options={categoryOptions}
          error={errors.category?.message}
          helperText={
            activeCategories.length === 0
              ? "No active categories found. Create one first."
              : undefined
          }
          {...register("category", {
            required: "Category is required",
          })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <Input
          label="Total Stock Quantity"
          type="number"
          min={committedQuantity}
          step="1"
          required
          error={errors.totalQuantity?.message}
          helperText={
            isEditing && committedQuantity > 0
              ? `Min ${committedQuantity} (committed units)`
              : "Total owned units"
          }
          {...register("totalQuantity", {
            required: "Total quantity is required",
            valueAsNumber: true,
            validate: (val) => {
              if (!Number.isInteger(val)) return "Quantity must be a whole integer";
              if (val < 0) return "Quantity cannot be negative";
              if (isEditing && val < committedQuantity) {
                return `Cannot reduce below ${committedQuantity} committed units`;
              }
              return true;
            },
          })}
        />

        <Input
          label="Daily Rate (₹)"
          type="number"
          step="0.01"
          min="0"
          placeholder="1500.00"
          required
          error={errors.dailyRate?.message}
          {...register("dailyRate", {
            required: "Daily rate is required",
            valueAsNumber: true,
            min: { value: 0, message: "Daily rate cannot be negative" },
            validate: (val) => !isNaN(val) || "Enter a valid rupee amount",
          })}
        />

        <Input
          label="Hourly Rate (₹)"
          type="number"
          step="0.01"
          min="0"
          placeholder="250.00"
          error={errors.hourlyRate?.message}
          {...register("hourlyRate", {
            valueAsNumber: true,
            min: { value: 0, message: "Hourly rate cannot be negative" },
            validate: (val) => val === undefined || !isNaN(val) || "Enter a valid rupee amount",
          })}
        />

        <Input
          label="Purchase Price (₹)"
          type="number"
          step="0.01"
          min="0"
          placeholder="45000.00"
          error={errors.purchasePrice?.message}
          {...register("purchasePrice", {
            valueAsNumber: true,
            min: { value: 0, message: "Purchase price cannot be negative" },
            validate: (val) => val === undefined || !isNaN(val) || "Enter a valid rupee amount",
          })}
        />
      </div>

      {isEditing && (
        <div className="p-3.5 rounded-lg bg-slate-50 border border-border text-xs space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-text-primary">
            <Info className="w-3.5 h-3.5 text-primary" />
            <span>Derived Inventory Breakdown (Read-Only)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-text-secondary">
            <div>
              Available:{" "}
              <span className="font-semibold text-primary">
                {initialProduct.availableQuantity ?? 0}
              </span>
            </div>
            <div>
              Reserved:{" "}
              <span className="font-semibold text-text-primary">
                {initialProduct.reservedQuantity ?? 0}
              </span>
            </div>
            <div>
              Issued:{" "}
              <span className="font-semibold text-text-primary">
                {initialProduct.issuedQuantity ?? 0}
              </span>
            </div>
            <div>
              Maintenance:{" "}
              <span className="font-semibold text-text-primary">
                {initialProduct.maintenanceQuantity ?? 0}
              </span>
            </div>
            <div>
              Damaged:{" "}
              <span className="font-semibold text-danger">
                {initialProduct.damagedQuantity ?? 0}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        <Select
          label="Equipment Condition"
          placeholder={null}
          options={[
            { value: "new", label: "New" },
            { value: "good", label: "Good" },
            { value: "fair", label: "Fair" },
            { value: "poor", label: "Poor" },
          ]}
          error={errors.condition?.message}
          {...register("condition")}
        />

        <div className="p-3.5 rounded-lg border border-border bg-surface/60 flex items-center justify-between gap-4 mt-5">
          <div>
            <p className="text-xs font-semibold text-text-primary">
              Active in Catalog
            </p>
            <p className="text-[11px] text-text-secondary">
              Available for bookings and public listing
            </p>
          </div>
          <input
            type="checkbox"
            aria-label="Active in Catalog"
            className="w-4 h-4 accent-primary rounded border-border cursor-pointer shrink-0"
            {...register("isActive")}
          />
        </div>
      </div>

      <Textarea
        label="Description"
        rows={3}
        placeholder="Specifications, included cables/cases, power rating, or notes..."
        error={errors.description?.message}
        {...register("description", {
          validate: (val) =>
            val.trim().length <= 1000 || "Description cannot exceed 1000 characters",
        })}
      />

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          variant="primary"
          isLoading={isSubmitting}
        >
          {isEditing ? "Save Changes" : "Add Equipment"}
        </Button>
      </div>
    </form>
  );
};

export default ProductForm;
