import { Link } from "react-router-dom";
import { Eye, Pencil, Ban, RotateCw } from "lucide-react";
import DataTable from "../common/DataTable.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";

const conditionStyles = {
  new: "bg-emerald-50 text-emerald-700 border-emerald-200",
  good: "bg-slate-100 text-slate-700 border-slate-200",
  fair: "bg-amber-50 text-amber-700 border-amber-200",
  poor: "bg-red-50 text-red-700 border-red-200",
};

export const ProductTable = ({
  products = [],
  isLoading = false,
  error = null,
  onRetry,
  onEdit,
  onDeactivate,
  onReactivate,
  pagination,
}) => {
  const columns = [
    {
      header: "Equipment / SKU",
      accessor: "name",
      render: (name, row) => (
        <div className="min-w-0">
          <Link
            to={`/admin/products/${row._id}`}
            className="font-semibold text-text-primary hover:text-primary transition-colors block truncate"
          >
            {name}
          </Link>
          <p className="text-xs font-mono text-text-secondary truncate">
            {row.sku}
          </p>
        </div>
      ),
    },
    {
      header: "Category",
      accessor: "category",
      render: (cat) => (
        <span className="text-xs font-medium text-text-primary">
          {cat?.name || "Uncategorized"}
        </span>
      ),
    },
    {
      header: "Stock (Avail / Total)",
      accessor: "availableQuantity",
      align: "center",
      render: (avail, row) => (
        <div className="text-xs">
          <span
            className={`font-bold ${
              avail > 0 ? "text-primary" : "text-danger"
            }`}
          >
            {avail ?? 0}
          </span>
          <span className="text-text-secondary"> / {row.totalQuantity ?? 0}</span>
        </div>
      ),
    },
    {
      header: "Daily Rate",
      accessor: "dailyRate",
      align: "right",
      render: (rate, row) => (
        <div className="text-right whitespace-nowrap">
          <p className="font-semibold text-text-primary text-xs sm:text-sm">
            {formatCurrency(rate || 0)}
          </p>
          {row.hourlyRate > 0 && (
            <p className="text-[11px] text-text-secondary">
              {formatCurrency(row.hourlyRate)}/hr
            </p>
          )}
        </div>
      ),
    },
    {
      header: "Condition",
      accessor: "condition",
      align: "center",
      render: (condition) => {
        const key = (condition || "good").toLowerCase();
        return (
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border capitalize ${
              conditionStyles[key] || conditionStyles.good
            }`}
          >
            {key}
          </span>
        );
      },
    },
    {
      header: "Status",
      accessor: "isActive",
      align: "center",
      render: (isActive) => (
        <StatusBadge status={isActive ? "active" : "inactive"} />
      ),
    },
    {
      header: "Actions",
      key: "actions",
      align: "right",
      render: (_, row) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <Link
            to={`/admin/products/${row._id}`}
            className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-slate-100 transition-colors"
            title="View details"
            aria-label={`View ${row.name}`}
          >
            <Eye className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() => onEdit(row)}
            className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-emerald-50 transition-colors cursor-pointer"
            title="Edit product"
            aria-label={`Edit ${row.name}`}
          >
            <Pencil className="w-4 h-4" />
          </button>

          {row.isActive ? (
            <button
              type="button"
              onClick={() => onDeactivate(row)}
              className="p-1.5 rounded-lg text-text-secondary hover:text-danger hover:bg-red-50 transition-colors cursor-pointer"
              title="Deactivate product"
              aria-label={`Deactivate ${row.name}`}
            >
              <Ban className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onReactivate(row)}
              className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-emerald-50 transition-colors cursor-pointer"
              title="Reactivate product"
              aria-label={`Reactivate ${row.name}`}
            >
              <RotateCw className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={products}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      emptyTitle="No equipment products found"
      emptyDescription="Add rental equipment to your catalog or adjust your search and filter criteria."
      pagination={pagination}
    />
  );
};

export default ProductTable;
