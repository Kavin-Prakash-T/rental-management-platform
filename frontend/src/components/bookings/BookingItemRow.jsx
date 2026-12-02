import { Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import { formatCurrency } from "../../utils/formatCurrency.js";

export const BookingItemRow = ({
  index,
  products = [],
  selectedProduct = null,
  rentalType = "daily",
  availability = null,
  register,
  productError,
  quantityError,
  canRemove = true,
  onRemove,
  disabled = false,
}) => {
  const unitRate = selectedProduct
    ? rentalType === "hourly"
      ? selectedProduct.hourlyRate > 0
        ? selectedProduct.hourlyRate
        : Math.ceil((selectedProduct.dailyRate || 0) / 24)
      : selectedProduct.dailyRate || 0
    : 0;

  return (
    <div className="p-4 rounded-xl border border-border bg-surface/50 space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
        <div className="md:col-span-7">
          <label className="block text-xs font-semibold text-text-primary mb-1">
            Equipment #{index + 1} <span className="text-danger">*</span>
          </label>
          <select
            disabled={disabled}
            className={`w-full rounded-lg border bg-card text-sm text-text-primary px-3 py-2 focus:outline-none focus:ring-2 disabled:bg-slate-50 transition-colors ${
              productError
                ? "border-danger focus:border-danger focus:ring-red-200"
                : "border-border focus:border-primary focus:ring-emerald-200"
            }`}
            {...register(`items.${index}.product`, {
              required: "Please select an equipment item",
            })}
          >
            <option value="">Select equipment...</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name} ({p.sku}) — {formatCurrency(rentalType === "hourly" ? (p.hourlyRate || Math.ceil(p.dailyRate / 24)) : p.dailyRate)}/{rentalType === "hourly" ? "hr" : "day"}
              </option>
            ))}
          </select>
          {productError && (
            <p className="text-xs text-danger font-medium mt-1">{productError}</p>
          )}
        </div>

        <div className="md:col-span-3">
          <label className="block text-xs font-semibold text-text-primary mb-1">
            Quantity <span className="text-danger">*</span>
          </label>
          <input
            type="number"
            min="1"
            step="1"
            disabled={disabled}
            className={`w-full rounded-lg border bg-card text-sm text-text-primary px-3 py-2 focus:outline-none focus:ring-2 disabled:bg-slate-50 transition-colors ${
              quantityError
                ? "border-danger focus:border-danger focus:ring-red-200"
                : "border-border focus:border-primary focus:ring-emerald-200"
            }`}
            {...register(`items.${index}.quantity`, {
              required: "Quantity is required",
              valueAsNumber: true,
              validate: (val) => {
                if (!Number.isInteger(val) || val < 1) {
                  return "Enter a whole quantity >= 1";
                }
                return true;
              },
            })}
          />
          {quantityError && (
            <p className="text-xs text-danger font-medium mt-1">{quantityError}</p>
          )}
        </div>

        <div className="md:col-span-2 flex md:flex-col items-center md:items-end justify-between md:pt-5 gap-2">
          <span className="text-xs font-semibold text-text-primary">
            {selectedProduct ? formatCurrency(unitRate) : "—"}
            <span className="text-text-secondary font-normal">
              /{rentalType === "hourly" ? "hr" : "day"}
            </span>
          </span>

          {canRemove && !disabled && (
            <button
              type="button"
              onClick={onRemove}
              className="p-1.5 rounded-lg text-text-secondary hover:text-danger hover:bg-red-50 transition-colors cursor-pointer"
              title="Remove item"
              aria-label={`Remove item ${index + 1}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {availability && (
        <div
          className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg border ${
            availability.isAvailable
              ? "bg-emerald-50/75 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-danger"
          }`}
        >
          {availability.isAvailable ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>
                Available for selected dates ({availability.availableQuantity} of{" "}
                {availability.totalQuantity} units free)
              </span>
            </>
          ) : (
            <>
              <AlertCircle className="w-3.5 h-3.5 text-danger shrink-0" />
              <span>
                Shortage of {availability.shortage} unit(s): Requested{" "}
                {availability.requestedQuantity}, Available{" "}
                {availability.availableQuantity}
                {availability.reason ? ` (${availability.reason})` : ""}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default BookingItemRow;
