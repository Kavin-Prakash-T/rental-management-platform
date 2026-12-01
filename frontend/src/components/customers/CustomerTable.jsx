import { Link } from "react-router-dom";
import { Eye, Pencil, Ban, RotateCw, Phone, Mail, MapPin } from "lucide-react";
import DataTable from "../common/DataTable.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import { formatDate } from "../../utils/formatDate.js";

export const CustomerTable = ({
  customers = [],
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
      header: "Customer",
      accessor: "name",
      render: (name, row) => (
        <div className="min-w-0">
          <Link
            to={`/admin/customers/${row._id}`}
            className="font-semibold text-text-primary hover:text-primary transition-colors block truncate"
          >
            {name}
          </Link>
          {row.address?.city && (
            <p className="text-xs text-text-secondary inline-flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" />
              {[row.address.city, row.address.state].filter(Boolean).join(", ")}
            </p>
          )}
        </div>
      ),
    },
    {
      header: "Contact Details",
      accessor: "phone",
      render: (phone, row) => (
        <div className="space-y-0.5 text-xs">
          <p className="font-medium text-text-primary inline-flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-text-secondary" />
            {phone}
          </p>
          {row.email ? (
            <p className="text-text-secondary flex items-center gap-1.5 truncate max-w-xs">
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{row.email}</span>
            </p>
          ) : (
            <p className="text-slate-400 italic">No email provided</p>
          )}
        </div>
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
      header: "Added Date",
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
          <Link
            to={`/admin/customers/${row._id}`}
            className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-slate-100 transition-colors"
            title="View profile & history"
            aria-label={`View ${row.name}`}
          >
            <Eye className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() => onEdit(row)}
            className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-emerald-50 transition-colors cursor-pointer"
            title="Edit customer"
            aria-label={`Edit ${row.name}`}
          >
            <Pencil className="w-4 h-4" />
          </button>

          {row.isActive ? (
            <button
              type="button"
              onClick={() => onDeactivate(row)}
              className="p-1.5 rounded-lg text-text-secondary hover:text-danger hover:bg-red-50 transition-colors cursor-pointer"
              title="Deactivate customer"
              aria-label={`Deactivate ${row.name}`}
            >
              <Ban className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onReactivate(row)}
              className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-emerald-50 transition-colors cursor-pointer"
              title="Reactivate customer"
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
      data={customers}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      emptyTitle="No customers found"
      emptyDescription="Add a customer record or adjust your search and status filters."
      pagination={pagination}
    />
  );
};

export default CustomerTable;
