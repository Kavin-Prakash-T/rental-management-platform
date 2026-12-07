import { RotateCcw } from "lucide-react";
import SearchBar from "../common/SearchBar.jsx";
import Select from "../common/Select.jsx";
import Button from "../common/Button.jsx";

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

export const FAQFilters = ({
  search = "",
  onSearchChange,
  statusFilter = "all",
  onStatusChange,
  categoryFilter = "",
  onCategoryChange,
  categories = [],
  sortValue = "displayOrder:asc",
  onSortChange,
  onReset,
}) => {
  const categoryOptions = categories.map((cat) => ({
    value: cat,
    label: cat,
  }));

  const hasActiveFilters =
    Boolean(search) ||
    statusFilter !== "all" ||
    Boolean(categoryFilter) ||
    sortValue !== "displayOrder:asc";

  return (
    <div className="bg-card p-4 rounded-xl border border-border shadow-2xs space-y-3">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <SearchBar
          value={search}
          onChange={onSearchChange}
          placeholder="Search question, answer, category or keywords..."
          containerClassName="w-full xl:max-w-md"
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
        <div className="w-full sm:w-56">
          <Select
            placeholder="All Categories"
            options={categoryOptions}
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Sort:</span>
            <select
              value={sortValue}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort FAQs"
              className="bg-transparent text-text-primary font-medium focus:outline-none cursor-pointer"
            >
              <option value="displayOrder:asc">Display Order (Lowest)</option>
              <option value="displayOrder:desc">Display Order (Highest)</option>
              <option value="createdAt:desc">Newest First</option>
              <option value="createdAt:asc">Oldest First</option>
              <option value="question:asc">Question (A–Z)</option>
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

export default FAQFilters;
