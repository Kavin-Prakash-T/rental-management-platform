import { RotateCcw } from "lucide-react";
import SearchBar from "../common/SearchBar.jsx";
import Select from "../common/Select.jsx";
import DateRangeFilter from "../common/DateRangeFilter.jsx";
import Button from "../common/Button.jsx";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "scheduled", label: "Scheduled" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export const MaintenanceFilters = ({
  search = "",
  onSearchChange,
  statusFilter = "",
  onStatusChange,
  typeFilter = "",
  onTypeChange,
  productFilter = "",
  onProductChange,
  products = [],
  dateRange = { startDate: "", endDate: "" },
  onDateRangeChange,
  sortValue = "createdAt:desc",
  onSortChange,
  onReset,
}) => {
  const productOptions = products.map((p) => ({
    value: p._id,
    label: `${p.name} (${p.sku})`,
  }));

  const hasActiveFilters =
    Boolean(search) ||
    Boolean(statusFilter) ||
    Boolean(typeFilter) ||
    Boolean(productFilter) ||
    Boolean(dateRange.startDate) ||
    Boolean(dateRange.endDate) ||
    sortValue !== "createdAt:desc";

  return (
    <div className="bg-card p-4 rounded-xl border border-border shadow-2xs space-y-3">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <SearchBar
          value={search}
          onChange={onSearchChange}
          placeholder="Search issue description or notes..."
          containerClassName="w-full xl:max-w-sm"
        />

        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1 border border-border self-start xl:self-auto">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => onStatusChange(tab.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                statusFilter === tab.value
                  ? "bg-card text-text-primary shadow-2xs"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60">
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-44">
            <Select
              placeholder="All Types"
              options={[
                { value: "scheduled", label: "Scheduled" },
                { value: "corrective", label: "Corrective" },
              ]}
              value={typeFilter}
              onChange={(e) => onTypeChange(e.target.value)}
            />
          </div>

          <div className="w-56">
            <Select
              placeholder="All Equipment"
              options={productOptions}
              value={productFilter}
              onChange={(e) => onProductChange(e.target.value)}
            />
          </div>

          <DateRangeFilter
            startDate={dateRange.startDate}
            endDate={dateRange.endDate}
            onChange={onDateRangeChange}
            onReset={() => onDateRangeChange({ startDate: "", endDate: "" })}
            label="Start Date"
          />
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Sort:</span>
            <select
              value={sortValue}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort maintenance records"
              className="bg-transparent text-text-primary font-medium focus:outline-none cursor-pointer"
            >
              <option value="createdAt:desc">Newest First</option>
              <option value="createdAt:asc">Oldest First</option>
              <option value="startDate:asc">Start Date (Earliest)</option>
              <option value="startDate:desc">Start Date (Latest)</option>
              <option value="endDate:asc">End Date (Earliest)</option>
              <option value="cost:desc">Cost (High–Low)</option>
            </select>
          </div>

          {hasActiveFilters && onReset && (
            <Button
              variant="secondary"
              size="sm"
              icon={RotateCcw}
              onClick={onReset}
            >
              Reset
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MaintenanceFilters;
