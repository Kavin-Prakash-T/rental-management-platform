import { RotateCcw } from "lucide-react";
import SearchBar from "../common/SearchBar.jsx";
import Button from "../common/Button.jsx";

export const CategoryFilters = ({
  search = "",
  onSearchChange,
  statusFilter = "all",
  onStatusChange,
  sortValue = "createdAt:desc",
  onSortChange,
  onReset,
}) => {
  const hasActiveFilters =
    Boolean(search) || statusFilter !== "all" || sortValue !== "createdAt:desc";

  return (
    <div className="bg-card p-4 rounded-xl border border-border shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
        <SearchBar
          value={search}
          onChange={onSearchChange}
          placeholder="Search categories by name or description..."
          containerClassName="w-full sm:max-w-sm"
        />

        <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-border self-start sm:self-auto">
          {[
            { value: "all", label: "All" },
            { value: "true", label: "Active" },
            { value: "false", label: "Inactive" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onStatusChange(opt.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                statusFilter === opt.value
                  ? "bg-card text-text-primary shadow-2xs"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-1.5 text-xs">
          <span className="font-semibold text-text-secondary">Sort:</span>
          <select
            value={sortValue}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Sort categories"
            className="bg-transparent text-text-primary font-medium focus:outline-none cursor-pointer"
          >
            <option value="createdAt:desc">Newest First</option>
            <option value="createdAt:asc">Oldest First</option>
            <option value="name:asc">Name (A–Z)</option>
            <option value="name:desc">Name (Z–A)</option>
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
  );
};

export default CategoryFilters;
