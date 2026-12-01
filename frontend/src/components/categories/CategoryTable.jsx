import { Pencil, Ban, RotateCw } from "lucide-react";
import DataTable from "../common/DataTable.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import { formatDate } from "../../utils/formatDate.js";

export const CategoryTable = ({
  categories = [],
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
      header: "Category Name",
      accessor: "name",
      render: (name, row) => (
        <div className="min-w-0">
          <p className="font-semibold text-text-primary truncate">{name}</p>
          <p className="text-xs font-mono text-text-secondary truncate">
            /{row.slug}
          </p>
        </div>
      ),
    },
    {
      header: "Description",
      accessor: "description",
      render: (desc) => (
        <p className="text-xs text-text-secondary max-w-md line-clamp-2">
          {desc && desc.trim() ? desc : "—"}
        </p>
      ),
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
      header: "Created Date",
      accessor: "createdAt",
      render: (date) => (
        <span className="text-xs text-text-secondary whitespace-nowrap">
          {formatDate(date)}
        </span>
      ),
    },
    {
      header: "Actions",
      key: "actions",
      align: "right",
      render: (_, row) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(row)}
            className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-emerald-50 transition-colors cursor-pointer"
            title="Edit category"
            aria-label={`Edit ${row.name}`}
          >
            <Pencil className="w-4 h-4" />
          </button>

          {row.isActive ? (
            <button
              type="button"
              onClick={() => onDeactivate(row)}
              className="p-1.5 rounded-lg text-text-secondary hover:text-danger hover:bg-red-50 transition-colors cursor-pointer"
              title="Deactivate category"
              aria-label={`Deactivate ${row.name}`}
            >
              <Ban className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onReactivate(row)}
              className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-emerald-50 transition-colors cursor-pointer"
              title="Reactivate category"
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
      data={categories}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      emptyTitle="No categories found"
      emptyDescription="Create an equipment category or adjust your search and status filters."
      pagination={pagination}
    />
  );
};

export default CategoryTable;
