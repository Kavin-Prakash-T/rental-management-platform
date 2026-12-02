import { Calendar, Clock } from "lucide-react";

export const RentalDateSelector = ({
  startDate = "",
  endDate = "",
  rentalType = "daily",
  onStartDateChange,
  onEndDateChange,
  onRentalTypeChange,
  startError,
  endError,
  disabled = false,
}) => {
  const durationLabel = (() => {
    if (!startDate || !endDate) return null;
    const s = new Date(startDate);
    const e = new Date(endDate);
    if (isNaN(s.getTime()) || isNaN(e.getTime()) || e <= s) return null;
    const diffMs = e.getTime() - s.getTime();
    if (rentalType === "hourly") {
      const hrs = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)));
      return `${hrs} ${hrs === 1 ? "Hour" : "Hours"}`;
    }
    const days = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    return `${days} ${days === 1 ? "Day" : "Days"}`;
  })();

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="block text-xs font-semibold text-text-primary">
            Billing Basis <span className="text-danger">*</span>
          </span>
          <p className="text-[11px] text-text-secondary">
            Choose daily or hourly rental rate calculation
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-border self-start sm:self-auto">
          {[
            { value: "daily", label: "Daily Rental", icon: Calendar },
            { value: "hourly", label: "Hourly Rental", icon: Clock },
          ].map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.value}
                type="button"
                disabled={disabled}
                onClick={() => onRentalTypeChange(opt.value)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
                  rentalType === opt.value
                    ? "bg-primary text-white shadow-2xs"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="booking-start-date"
            className="text-xs font-semibold text-text-primary"
          >
            Rental Start Date & Time <span className="text-danger">*</span>
          </label>
          <input
            id="booking-start-date"
            type="datetime-local"
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
            disabled={disabled}
            className={`w-full rounded-lg border bg-card text-sm text-text-primary px-3 py-2 focus:outline-none focus:ring-2 disabled:bg-slate-50 transition-colors ${
              startError
                ? "border-danger focus:border-danger focus:ring-red-200"
                : "border-border focus:border-primary focus:ring-emerald-200"
            }`}
          />
          {startError && (
            <p className="text-xs text-danger font-medium">{startError}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="booking-end-date"
            className="text-xs font-semibold text-text-primary"
          >
            Rental End Date & Time <span className="text-danger">*</span>
          </label>
          <input
            id="booking-end-date"
            type="datetime-local"
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
            disabled={disabled}
            className={`w-full rounded-lg border bg-card text-sm text-text-primary px-3 py-2 focus:outline-none focus:ring-2 disabled:bg-slate-50 transition-colors ${
              endError
                ? "border-danger focus:border-danger focus:ring-red-200"
                : "border-border focus:border-primary focus:ring-emerald-200"
            }`}
          />
          {endError && (
            <p className="text-xs text-danger font-medium">{endError}</p>
          )}
        </div>
      </div>

      {durationLabel && (
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
          <Clock className="w-3.5 h-3.5 text-primary" />
          <span>Calculated Billing Duration: {durationLabel}</span>
        </div>
      )}
    </div>
  );
};

export default RentalDateSelector;
