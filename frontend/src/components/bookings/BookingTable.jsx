import { Link } from "react-router-dom";
import { Eye, Pencil, CheckCircle, XCircle } from "lucide-react";
import DataTable from "../common/DataTable.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDateTime } from "../../utils/formatDate.js";

export const BookingTable = ({
  bookings = [],
  isLoading = false,
  error = null,
  onRetry,
  onConfirmBooking,
  onCancelBooking,
  pagination,
}) => {
  const columns = [
    {
      header: "Booking #",
      accessor: "bookingNumber",
      render: (num, row) => (
        <div className="min-w-0">
          <Link
            to={`/admin/bookings/${row._id}`}
            className="font-mono text-xs font-semibold text-text-primary hover:text-primary transition-colors block"
          >
            {num}
          </Link>
          <span className="text-[11px] text-text-secondary capitalize">
            {row.rentalType || "daily"} ({row.duration || 1}{" "}
            {row.rentalType === "hourly" ? "hr" : "day"}
            {(row.duration || 1) > 1 ? "s" : ""})
          </span>
        </div>
      ),
    },
    {
      header: "Customer",
      accessor: "customer",
      render: (cust) => (
        <div className="min-w-0">
          <p className="text-sm font-medium text-text-primary truncate">
            {cust?.name || "Unknown Customer"}
          </p>
          {cust?.phone && (
            <p className="text-xs text-text-secondary truncate">{cust.phone}</p>
          )}
        </div>
      ),
    },
    {
      header: "Equipment",
      accessor: "items",
      render: (items) => {
        if (!Array.isArray(items) || items.length === 0) return "—";
        const totalUnits = items.reduce((sum, i) => sum + (i.quantity || 0), 0);
        return (
          <div className="text-xs space-y-0.5 max-w-48">
            <p className="font-medium text-text-primary truncate">
              {items[0].quantity}x {items[0].name || items[0].product?.name}
            </p>
            {items.length > 1 && (
              <p className="text-[11px] text-text-secondary">
                +{items.length - 1} more ({totalUnits} total units)
              </p>
            )}
          </div>
        );
      },
    },
    {
      header: "Rental Window",
      accessor: "startDate",
      render: (_, row) => (
        <div className="text-xs text-text-secondary whitespace-nowrap space-y-0.5">
          <p>
            <span className="text-text-primary font-medium">From:</span>{" "}
            {formatDateTime(row.startDate)}
          </p>
          <p>
            <span className="text-text-primary font-medium">To:</span>{" "}
            {formatDateTime(row.endDate)}
          </p>
        </div>
      ),
    },
    {
      header: "Total Amount",
      accessor: "totalAmount",
      align: "right",
      render: (amount, row) => (
        <div className="text-right whitespace-nowrap">
          <p className="font-semibold text-text-primary">
            {formatCurrency(amount || 0)}
          </p>
          {row.refundableDeposit > 0 && (
            <p className="text-[11px] text-text-secondary">
              Incl. {formatCurrency(row.refundableDeposit)} dep.
            </p>
          )}
        </div>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      align: "center",
      render: (status) => <StatusBadge status={status} />,
    },
    {
      header: "Actions",
      key: "actions",
      align: "right",
      render: (_, row) => {
        const canEdit = ["draft", "confirmed", "issued"].includes(row.status);
        const canConfirm = row.status === "draft";
        const canCancel = ["draft", "confirmed"].includes(row.status);

        return (
          <div className="inline-flex items-center justify-end gap-1">
            <Link
              to={`/admin/bookings/${row._id}`}
              className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-slate-100 transition-colors"
              title="View booking details"
              aria-label={`View ${row.bookingNumber}`}
            >
              <Eye className="w-4 h-4" />
            </Link>

            {canEdit && (
              <Link
                to={`/admin/bookings/${row._id}/edit`}
                className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-emerald-50 transition-colors"
                title="Edit booking"
                aria-label={`Edit ${row.bookingNumber}`}
              >
                <Pencil className="w-4 h-4" />
              </Link>
            )}

            {canConfirm && onConfirmBooking && (
              <button
                type="button"
                onClick={() => onConfirmBooking(row)}
                className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-emerald-50 transition-colors cursor-pointer"
                title="Confirm booking & reserve stock"
                aria-label={`Confirm ${row.bookingNumber}`}
              >
                <CheckCircle className="w-4 h-4" />
              </button>
            )}

            {canCancel && onCancelBooking && (
              <button
                type="button"
                onClick={() => onCancelBooking(row)}
                className="p-1.5 rounded-lg text-text-secondary hover:text-danger hover:bg-red-50 transition-colors cursor-pointer"
                title="Cancel booking"
                aria-label={`Cancel ${row.bookingNumber}`}
              >
                <XCircle className="w-4 h-4" />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={bookings}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      emptyTitle="No bookings found"
      emptyDescription="Create a new rental booking or adjust your search and filter criteria."
      pagination={pagination}
    />
  );
};

export default BookingTable;
