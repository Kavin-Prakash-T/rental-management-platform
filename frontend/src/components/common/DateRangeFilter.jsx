import { Calendar, X } from "lucide-react";

export const DateRangeFilter = ({
  startDate = "",
  endDate = "",
  onChange,
  onReset,
  className = "",
  label = "Date Filter",
}) => {
  const handleStartChange = (val) => {
    onChange({ startDate: val, endDate });
  };

  const handleEndChange = (val) => {
    onChange({ startDate, endDate: val });
  };

  const hasFilter = Boolean(startDate || endDate);

  return (
    <div className={`flex flex-col sm:flex-row sm:items-center gap-2 ${className}`}>
      <div className="inline-flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-1.5 text-xs">
        <Calendar className="w-4 h-4 text-text-secondary shrink-0" />
        <span className="font-semibold text-text-secondary hidden sm:inline">
          {label}:
        </span>

        <input
          type="date"
          value={startDate}
          onChange={(e) => handleStartChange(e.target.value)}
          aria-label="Start date"
          className="bg-transparent text-text-primary focus:outline-none text-xs cursor-pointer"
        />
        <span className="text-text-secondary font-medium">to</span>
        <input
          type="date"
          value={endDate}
          onChange={(e) => handleEndChange(e.target.value)}
          aria-label="End date"
          className="bg-transparent text-text-primary focus:outline-none text-xs cursor-pointer"
        />

        {hasFilter && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="text-text-secondary hover:text-text-primary p-0.5 rounded transition-colors ml-1"
            title="Clear date filter"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

export default DateRangeFilter;
