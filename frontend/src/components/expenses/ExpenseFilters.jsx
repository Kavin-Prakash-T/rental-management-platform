import { RotateCcw } from "lucide-react";
import SearchBar from "../common/SearchBar.jsx";
import Select from "../common/Select.jsx";
import DateRangeFilter from "../common/DateRangeFilter.jsx";
import Button from "../common/Button.jsx";
import { EXPENSE_CATEGORIES } from "../../services/expenseService.js";

const STATUS_TABS = [
  { value: "active", label: "Active" },
  { value: "voided", label: "Voided" },
  { value: "all", label: "All" },
];

export const ExpenseFilters = ({
  search = "",
  onSearchChange,
  statusFilter = "active",
  onStatusChange,
  categoryFilter = "",
  onCategoryChange,
  methodFilter = "",
  onMethodChange,
  dateRange = { startDate: "", endDate: "" },
  onDateRangeChange,
  sortValue = "date:desc",
  onSortChange,
  onReset,
}) => {
  const hasActiveFilters =
    Boolean(search) ||
    statusFilter !== "active" ||
    Boolean(categoryFilter) ||
    Boolean(methodFilter) ||
    Boolean(dateRange.startDate) ||
    Boolean(dateRange.endDate) ||
    sortValue !== "date:desc";

  return (
    <div className="bg-card p-4 rounded-xl border border-border shadow-2xs space-y-3">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <SearchBar
          value={search}
          onChange={onSearchChange}
          placeholder="Search expense #, description or notes..."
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
          <div className="w-48">
            <Select
              placeholder="All Categories"
              options={EXPENSE_CATEGORIES}
              value={categoryFilter}
              onChange={(e) => onCategoryChange(e.target.value)}
            />
          </div>

          <div className="w-44">
            <Select
              placeholder="All Methods"
              options={[
                { value: "cash", label: "Cash" },
                { value: "upi", label: "UPI" },
                { value: "bank_transfer", label: "Bank Transfer" },
              ]}
              value={methodFilter}
              onChange={(e) => onMethodChange(e.target.value)}
            />
          </div>

          <DateRangeFilter
            startDate={dateRange.startDate}
            endDate={dateRange.endDate}
            onChange={onDateRangeChange}
            onReset={() => onDateRangeChange({ startDate: "", endDate: "" })}
            label="Expense Date"
          />
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Sort:</span>
            <select
              value={sortValue}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort expenses"
              className="bg-transparent text-text-primary font-medium focus:outline-none cursor-pointer"
            >
              <option value="date:desc">Expense Date (Newest)</option>
              <option value="date:asc">Expense Date (Oldest)</option>
              <option value="amount:desc">Amount (High–Low)</option>
              <option value="amount:asc">Amount (Low–High)</option>
              <option value="createdAt:desc">Recently Created</option>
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

export default ExpenseFilters;
