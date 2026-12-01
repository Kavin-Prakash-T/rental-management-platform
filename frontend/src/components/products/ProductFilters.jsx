import { RotateCcw } from "lucide-react";
import SearchBar from "../common/SearchBar.jsx";
import Button from "../common/Button.jsx";

export const ProductFilters = ({
  search = "",
  onSearchChange,
  categoryFilter = "",
  onCategoryChange,
  categories = [],
  conditionFilter = "",
  onConditionChange,
  statusFilter = "all",
  onStatusChange,
  sortValue = "createdAt:desc",
  onSortChange,
  onReset,
}) => {
  const hasActiveFilters =
    Boolean(search) ||
    Boolean(categoryFilter) ||
    Boolean(conditionFilter) ||
    statusFilter !== "all" ||
    sortValue !== "createdAt:desc";

  return (
    <div className="bg-card p-4 rounded-xl border border-border shadow-2xs space-y-3">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <SearchBar
          value={search}
          onChange={onSearchChange}
          placeholder="Search equipment by name, SKU, or description..."
          containerClassName="w-full lg:max-w-sm"
        />

        <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-border self-start lg:self-auto">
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

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => onCategoryChange(e.target.value)}
              aria-label="Filter by category"
              className="bg-transparent text-text-primary font-medium focus:outline-none cursor-pointer max-w-48"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Condition:</span>
            <select
              value={conditionFilter}
              onChange={(e) => onConditionChange(e.target.value)}
              aria-label="Filter by condition"
              className="bg-transparent text-text-primary font-medium focus:outline-none cursor-pointer"
            >
              <option value="">All Conditions</option>
              <option value="new">New</option>
              <option value="good">Good</option>
              <option value="fair">Fair</option>
              <option value="poor">Poor</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Sort:</span>
            <select
              value={sortValue}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort products"
              className="bg-transparent text-text-primary font-medium focus:outline-none cursor-pointer"
            >
              <option value="createdAt:desc">Newest First</option>
              <option value="createdAt:asc">Oldest First</option>
              <option value="name:asc">Name (A–Z)</option>
              <option value="name:desc">Name (Z–A)</option>
              <option value="dailyRate:asc">Daily Rate (Low–High)</option>
              <option value="dailyRate:desc">Daily Rate (High–Low)</option>
              <option value="availableQuantity:asc">Available (Low–High)</option>
              <option value="availableQuantity:desc">Available (High–Low)</option>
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

export default ProductFilters;
