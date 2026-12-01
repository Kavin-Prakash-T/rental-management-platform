import DataTable from "../common/DataTable.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDate } from "../../utils/formatDate.js";

export const RecentBookings = ({
  bookings = [],
  isLoading = false,
  error = null,
  onRetry,
}) => {
  const columns = [
    {
      header: "Booking #",
      accessor: "bookingNumber",
      render: (val) => (
        <span className="font-mono text-xs font-semibold text-text-primary">
          {val}
        </span>
      ),
    },
    {
      header: "Customer",
      accessor: "customer",
      render: (customer) => (
        <div className="min-w-0">
          <p className="text-sm font-medium text-text-primary truncate">
            {customer?.name || "Unknown Customer"}
          </p>
          {customer?.phone && (
            <p className="text-xs text-text-secondary truncate">
              {customer.phone}
            </p>
          )}
        </div>
      ),
    },
    {
      header: "Items",
      accessor: "items",
      align: "center",
      render: (items) => {
        const totalUnits = Array.isArray(items)
          ? items.reduce((sum, i) => sum + (i.quantity || 0), 0)
          : 0;
        return (
          <span className="text-xs font-medium text-text-secondary">
            {totalUnits} {totalUnits === 1 ? "unit" : "units"}
          </span>
        );
      },
    },
    {
      header: "Rental Period",
      accessor: "startDate",
      render: (_, row) => (
        <span className="text-xs text-text-secondary whitespace-nowrap">
          {formatDate(row.startDate)} – {formatDate(row.endDate)}
        </span>
      ),
    },
    {
      header: "Amount",
      accessor: "totalAmount",
      align: "right",
      render: (val) => (
        <span className="font-semibold text-text-primary whitespace-nowrap">
          {formatCurrency(val || 0)}
        </span>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      align: "center",
      render: (val) => <StatusBadge status={val} />,
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-text-primary">
            Recent Bookings
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Latest rental bookings ordered by creation date
          </p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={bookings}
        isLoading={isLoading}
        error={error}
        onRetry={onRetry}
        emptyTitle="No bookings yet"
        emptyDescription="Recent equipment rental bookings will appear here once created."
      />
    </div>
  );
};

export default RecentBookings;
