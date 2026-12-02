import { Eye, Boxes, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import SearchBar from "../common/SearchBar.jsx";
import Select from "../common/Select.jsx";
import Button from "../common/Button.jsx";
import Pagination from "../common/Pagination.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import ErrorState from "../common/ErrorState.jsx";

export const InventoryTable = ({
  inventory = [],
  pagination = { page: 1, limit: 10, total: 0, totalPages: 1 },
  categories = [],
  search = "",
  onSearchChange,
  categoryFilter = "",
  onCategoryChange,
  sortValue = "name:asc",
  onSortChange,
  onResetFilters,
  onPageChange,
  onLimitChange,
  onInspectProduct,
  isLoading = false,
  error = null,
  onRetry,
}) => {
  const categoryOptions = categories.map((cat) => ({
    value: cat._id,
    label: cat.name,
  }));

  const hasFilters = Boolean(search) || Boolean(categoryFilter) || sortValue !== "name:asc";

  return (
    <div className="space-y-4">
      <div className="bg-card p-4 rounded-xl border border-border shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <SearchBar
            value={search}
            onChange={onSearchChange}
            placeholder="Search equipment by name or SKU..."
            containerClassName="w-full sm:max-w-xs"
          />

          <div className="w-full sm:w-52">
            <Select
              placeholder="All Categories"
              options={categoryOptions}
              value={categoryFilter}
              onChange={(e) => onCategoryChange(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Sort:</span>
            <select
              value={sortValue}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort inventory"
              className="bg-transparent text-text-primary font-medium focus:outline-none cursor-pointer"
            >
              <option value="name:asc">Name (A–Z)</option>
              <option value="name:desc">Name (Z–A)</option>
              <option value="availableQuantity:desc">Available (High–Low)</option>
              <option value="availableQuantity:asc">Available (Low–High)</option>
              <option value="issuedQuantity:desc">On Rent (High–Low)</option>
              <option value="reservedQuantity:desc">Reserved (High–Low)</option>
              <option value="maintenanceQuantity:desc">Maintenance (High–Low)</option>
              <option value="totalQuantity:desc">Total Fleet (High–Low)</option>
            </select>
          </div>

          {hasFilters && onResetFilters && (
            <Button
              variant="secondary"
              size="sm"
              icon={RotateCcw}
              onClick={onResetFilters}
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="bg-card p-6 rounded-xl border border-border shadow-2xs space-y-3">
          <Skeleton count={6} height="h-12" />
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load equipment inventory"
          message={error}
          onRetry={onRetry}
        />
      ) : inventory.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title="No active equipment found"
          description={
            hasFilters
              ? "No equipment matches your current search or category filters."
              : "Add active rental products to track warehouse quantities here."
          }
          actionLabel={hasFilters ? "Clear Filters" : undefined}
          onAction={hasFilters ? onResetFilters : undefined}
        />
      ) : (
        <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  <th className="py-3.5 px-4">Equipment</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4 text-center">Total</th>
                  <th className="py-3.5 px-4 text-center">Available</th>
                  <th className="py-3.5 px-4 text-center">Reserved</th>
                  <th className="py-3.5 px-4 text-center">On Rent</th>
                  <th className="py-3.5 px-4 text-center">Maint. / Damaged</th>
                  <th className="py-3.5 px-4">Utilization</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {inventory.map((item) => (
                  <tr
                    key={item._id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <Link
                        to={`/admin/products/${item._id}`}
                        className="font-semibold text-text-primary hover:text-primary transition-colors block"
                      >
                        {item.name}
                      </Link>
                      <span className="text-xs font-mono text-text-secondary">
                        {item.sku}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-text-secondary">
                      {item.category?.name || "Uncategorized"}
                    </td>

                    <td className="py-3.5 px-4 text-center font-semibold text-text-primary">
                      {item.totalQuantity}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex items-center justify-center min-w-8 px-2 py-0.5 rounded-full text-xs font-semibold border ${
                          item.availableQuantity > 0
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-red-50 text-red-700 border-red-200"
                        }`}
                      >
                        {item.availableQuantity}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex items-center justify-center min-w-8 px-2 py-0.5 rounded-full text-xs font-medium border ${
                          item.reservedQuantity > 0
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-slate-50 text-text-secondary border-slate-200"
                        }`}
                      >
                        {item.reservedQuantity || 0}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex items-center justify-center min-w-8 px-2 py-0.5 rounded-full text-xs font-medium border ${
                          item.issuedQuantity > 0
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-slate-50 text-text-secondary border-slate-200"
                        }`}
                      >
                        {item.issuedQuantity || 0}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center text-xs">
                      <span className="font-medium text-text-primary">
                        {item.maintenanceQuantity || 0}
                      </span>
                      {item.damagedQuantity > 0 && (
                        <span className="text-danger block text-[11px] font-medium">
                          {item.damagedQuantity} damaged
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 min-w-32">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              item.utilizationRate >= 80
                                ? "bg-amber-500"
                                : "bg-primary"
                            }`}
                            style={{ width: `${Math.min(100, item.utilizationRate || 0)}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-text-secondary w-9 text-right">
                          {item.utilizationRate || 0}%
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onInspectProduct(item._id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-primary bg-icon-bg hover:bg-emerald-100 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={pagination.page || 1}
            limit={pagination.limit || 10}
            totalItems={pagination.total || 0}
            totalPages={pagination.totalPages || 1}
            onPageChange={onPageChange}
            onLimitChange={onLimitChange}
          />
        </div>
      )}
    </div>
  );
};

export default InventoryTable;
