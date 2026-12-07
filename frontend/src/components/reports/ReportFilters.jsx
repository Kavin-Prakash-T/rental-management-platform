import { Download, RefreshCw } from "lucide-react";
import DateRangeFilter from "../common/DateRangeFilter.jsx";
import Button from "../common/Button.jsx";

const toDateStr = (d) => {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const PRESETS = [
  {
    id: "30d",
    label: "Last 30 Days",
    getRange: () => {
      const end = new Date();
      const start = new Date(end.getTime() - 29 * 24 * 60 * 60 * 1000);
      return { startDate: toDateStr(start), endDate: toDateStr(end) };
    },
  },
  {
    id: "month",
    label: "This Month",
    getRange: () => {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return { startDate: toDateStr(start), endDate: toDateStr(end) };
    },
  },
  {
    id: "ytd",
    label: "Year to Date",
    getRange: () => {
      const now = new Date();
      const start = new Date(now.getFullYear(), 0, 1);
      return { startDate: toDateStr(start), endDate: toDateStr(now) };
    },
  },
  {
    id: "all",
    label: "All Time",
    getRange: () => ({ startDate: "", endDate: "" }),
  },
];

export const ReportFilters = ({
  dateRange = { startDate: "", endDate: "" },
  onDateRangeChange,
  onRefresh,
  onExportCsv,
  exportType = "revenue",
  isExporting = false,
  isRefreshing = false,
}) => {
  return (
    <div className="bg-card p-4 rounded-xl border border-border shadow-2xs space-y-3">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <DateRangeFilter
            startDate={dateRange.startDate}
            endDate={dateRange.endDate}
            onChange={onDateRangeChange}
            onReset={() => onDateRangeChange({ startDate: "", endDate: "" })}
            label="Report Period"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onDateRangeChange(preset.getRange())}
                className="px-2.5 py-1 rounded-md border border-border bg-surface hover:bg-slate-100 text-xs font-medium text-text-primary transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {onRefresh && (
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              isLoading={isRefreshing}
              onClick={onRefresh}
            >
              Refresh
            </Button>
          )}

          {onExportCsv && (
            <Button
              variant="primary"
              size="sm"
              icon={Download}
              isLoading={isExporting}
              onClick={() => onExportCsv(exportType)}
            >
              Export {exportType.charAt(0).toUpperCase() + exportType.slice(1)} CSV
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportFilters;
