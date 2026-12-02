import { Info, Calculator } from "lucide-react";
import { formatCurrency } from "../../utils/formatCurrency.js";

export const BookingSummary = ({
  estimate = {},
  rentalType = "daily",
  isEditing = false,
  authoritativeBooking = null,
}) => {
  const {
    duration = 0,
    subtotal = 0,
    discount = 0,
    taxableAmount = 0,
    taxRate = 18,
    totalTax = 0,
    transportationFee = 0,
    refundableDeposit = 0,
    totalAmount = 0,
    itemLines = [],
  } = estimate;

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs p-6 space-y-5 sticky top-24">
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-icon-bg text-primary flex items-center justify-center shrink-0">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Booking Summary
            </h3>
            <p className="text-[11px] text-text-secondary">
              {duration > 0
                ? `Estimated for ${duration} ${rentalType === "hourly" ? (duration === 1 ? "hour" : "hours") : (duration === 1 ? "day" : "days")}`
                : "Select dates and equipment"}
            </p>
          </div>
        </div>
      </div>

      {itemLines.length > 0 && (
        <div className="space-y-2 pb-4 border-b border-border text-xs">
          <p className="font-semibold text-text-secondary uppercase tracking-wider text-[11px]">
            Line Items
          </p>
          {itemLines.map((line, idx) => (
            <div key={idx} className="flex items-start justify-between gap-3">
              <span className="text-text-primary truncate">
                {line.quantity}x {line.name}
              </span>
              <span className="font-medium text-text-primary shrink-0">
                {formatCurrency(line.subtotal)}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-2.5 text-xs">
        <div className="flex items-center justify-between text-text-secondary">
          <span>Equipment Subtotal</span>
          <span className="font-medium text-text-primary">
            {formatCurrency(subtotal)}
          </span>
        </div>

        {discount > 0 && (
          <div className="flex items-center justify-between text-emerald-700">
            <span>Discount</span>
            <span className="font-medium">− {formatCurrency(discount)}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-text-secondary">
          <span>Taxable Rental Value</span>
          <span className="font-medium text-text-primary">
            {formatCurrency(taxableAmount)}
          </span>
        </div>

        <div className="flex items-center justify-between text-text-secondary">
          <span>Estimated GST ({taxRate}%)</span>
          <span className="font-medium text-text-primary">
            {formatCurrency(totalTax)}
          </span>
        </div>

        <div className="flex items-center justify-between text-text-secondary">
          <span>Transportation Fee</span>
          <span className="font-medium text-text-primary">
            {formatCurrency(transportationFee)}
          </span>
        </div>

        <div className="flex items-center justify-between text-text-secondary">
          <span>Refundable Security Deposit</span>
          <span className="font-medium text-text-primary">
            {formatCurrency(refundableDeposit)}
          </span>
        </div>
      </div>

      <div className="pt-4 border-t border-border flex items-center justify-between">
        <div>
          <span className="text-sm font-bold text-text-primary block">
            Estimated Total
          </span>
          <span className="text-[11px] text-text-secondary">
            Includes refundable deposit
          </span>
        </div>
        <span className="text-xl font-bold text-primary">
          {formatCurrency(totalAmount)}
        </span>
      </div>

      {isEditing && authoritativeBooking && (
        <div className="p-3 rounded-lg bg-slate-50 border border-border text-xs flex items-center justify-between">
          <span className="text-text-secondary">Saved Server Total:</span>
          <span className="font-bold text-text-primary">
            {formatCurrency(authoritativeBooking.totalAmount || 0)}
          </span>
        </div>
      )}

      <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 flex items-start gap-2 text-[11px] text-emerald-900">
        <Info className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
        <span>
          Preview only — final pricing, GST breakdown, and stock reservation are calculated authoritatively by the backend on submission.
        </span>
      </div>
    </div>
  );
};

export default BookingSummary;
