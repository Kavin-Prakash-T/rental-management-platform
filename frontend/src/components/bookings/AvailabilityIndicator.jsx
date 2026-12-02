import { CheckCircle2, AlertTriangle, Loader2, RefreshCw, Info } from "lucide-react";
import Button from "../common/Button.jsx";

export const AvailabilityIndicator = ({
  isChecking = false,
  availabilityResult = null,
  availabilityError = null,
  onRecheck,
  canCheck = false,
  isConfirmedEdit = false,
}) => {
  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3 shadow-2xs">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-text-primary uppercase tracking-wider">
          Live Stock Availability Check
        </span>

        {canCheck && onRecheck && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            icon={RefreshCw}
            onClick={onRecheck}
            disabled={isChecking}
            className={isChecking ? "[&_svg]:animate-spin" : ""}
          >
            Check Availability
          </Button>
        )}
      </div>

      {isConfirmedEdit && (
        <div className="flex items-start gap-2 text-xs text-slate-600 bg-slate-50 border border-border rounded-lg p-2.5">
          <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <span>
            This booking is already <strong className="text-text-primary">confirmed</strong> and holds reserved units. Live availability displays unreserved surplus; updating items or dates will atomically release and re-check total capacity on save.
          </span>
        </div>
      )}

      {!canCheck ? (
        <p className="text-xs text-text-secondary">
          Select valid start/end dates and at least one equipment item to verify inventory availability.
        </p>
      ) : isChecking ? (
        <div className="flex items-center gap-2 text-xs text-text-secondary py-1">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          <span>Checking overlapping bookings and maintenance schedules...</span>
        </div>
      ) : availabilityError ? (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-danger flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{availabilityError}</span>
        </div>
      ) : availabilityResult ? (
        availabilityResult.isAvailable ? (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
            <span>
              All {availabilityResult.items?.length || 0} equipment item(s) are available for this rental window.
            </span>
          </div>
        ) : (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-danger space-y-1.5">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Insufficient availability detected for selected dates:</span>
            </div>
            <ul className="list-disc list-inside space-y-0.5 pl-1">
              {(availabilityResult.items || [])
                .filter((i) => !i.isAvailable)
                .map((item) => (
                  <li key={item.product}>
                    <strong>{item.name}</strong>: Requested {item.requestedQuantity}, Available{" "}
                    {item.availableQuantity} (Shortage: {item.shortage})
                  </li>
                ))}
            </ul>
          </div>
        )
      ) : null}
    </div>
  );
};

export default AvailabilityIndicator;
