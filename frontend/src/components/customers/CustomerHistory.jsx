import { useState } from "react";
import { CalendarCheck, CreditCard, Wallet, IndianRupee } from "lucide-react";
import DataTable from "../common/DataTable.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import Skeleton from "../common/Skeleton.jsx";
import ErrorState from "../common/ErrorState.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDate } from "../../utils/formatDate.js";

export const CustomerHistory = ({
  bookings = [],
  payments = [],
  analyticsSummary = null,
  isLoading = false,
  error = null,
  onRetry,
}) => {
  const [activeTab, setActiveTab] = useState("bookings");

  const bookingColumns = [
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
      header: "Equipment Items",
      accessor: "items",
      render: (items) => {
        if (!Array.isArray(items) || items.length === 0) return "—";
        return (
          <div className="text-xs text-text-primary space-y-0.5">
            {items.slice(0, 2).map((item, idx) => (
              <p key={idx} className="truncate max-w-xs">
                {item.quantity}x {item.name || item.product?.name || "Equipment"}
              </p>
            ))}
            {items.length > 2 && (
              <p className="text-[11px] text-text-secondary">
                +{items.length - 2} more item(s)
              </p>
            )}
          </div>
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
      header: "Total Amount",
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

  const paymentColumns = [
    {
      header: "Payment #",
      accessor: "paymentNumber",
      render: (val) => (
        <span className="font-mono text-xs font-semibold text-text-primary">
          {val}
        </span>
      ),
    },
    {
      header: "Purpose",
      accessor: "purpose",
      render: (val) => (
        <span className="text-xs font-medium text-text-primary capitalize">
          {val}
        </span>
      ),
    },
    {
      header: "Method",
      accessor: "paymentMethod",
      render: (val) => (
        <span className="text-xs text-text-secondary uppercase">
          {val?.replace("_", " ")}
        </span>
      ),
    },
    {
      header: "Payment Date",
      accessor: "paymentDate",
      render: (val) => (
        <span className="text-xs text-text-secondary whitespace-nowrap">
          {formatDate(val)}
        </span>
      ),
    },
    {
      header: "Amount",
      accessor: "amount",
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

  const totalBookings = analyticsSummary?.totalBookings ?? bookings.length;
  const totalSpend = analyticsSummary?.totalSpend ?? 0;
  const outstandingBalance = analyticsSummary?.outstandingBalance ?? 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card rounded-xl border border-border p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-text-secondary uppercase tracking-wider">
            <CalendarCheck className="w-4 h-4 text-primary" />
            <span>Total Bookings</span>
          </div>
          <div className="mt-2">
            {isLoading ? (
              <Skeleton height="h-7" width="w-16" />
            ) : (
              <p className="text-2xl font-bold text-text-primary">
                {totalBookings}
              </p>
            )}
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-text-secondary uppercase tracking-wider">
            <IndianRupee className="w-4 h-4 text-primary" />
            <span>Total Rental Value</span>
          </div>
          <div className="mt-2">
            {isLoading ? (
              <Skeleton height="h-7" width="w-28" />
            ) : (
              <p className="text-2xl font-bold text-text-primary">
                {formatCurrency(totalSpend)}
              </p>
            )}
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-text-secondary uppercase tracking-wider">
            <Wallet className="w-4 h-4 text-warning" />
            <span>Outstanding Balance</span>
          </div>
          <div className="mt-2">
            {isLoading ? (
              <Skeleton height="h-7" width="w-28" />
            ) : (
              <p
                className={`text-2xl font-bold ${
                  outstandingBalance > 0 ? "text-amber-700" : "text-emerald-700"
                }`}
              >
                {formatCurrency(outstandingBalance)}
              </p>
            )}
          </div>
        </div>
      </div>

      {error ? (
        <ErrorState
          title="Unable to load customer history"
          message={error}
          onRetry={onRetry}
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-text-primary">
                Rental & Payment History
              </h3>
              <p className="text-xs text-text-secondary mt-0.5">
                Historical bookings and verified financial transactions linked to this customer
              </p>
            </div>

            <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-border self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setActiveTab("bookings")}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === "bookings"
                    ? "bg-card text-text-primary shadow-2xs"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                <CalendarCheck className="w-3.5 h-3.5" />
                Bookings ({bookings.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("payments")}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === "payments"
                    ? "bg-card text-text-primary shadow-2xs"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                Payments ({payments.length})
              </button>
            </div>
          </div>

          {activeTab === "bookings" ? (
            <DataTable
              columns={bookingColumns}
              data={bookings}
              isLoading={isLoading}
              emptyTitle="No rental bookings"
              emptyDescription="This customer does not have any equipment rental bookings yet."
            />
          ) : (
            <DataTable
              columns={paymentColumns}
              data={payments}
              isLoading={isLoading}
              emptyTitle="No payment transactions"
              emptyDescription="Payments recorded for this customer's bookings will appear here."
            />
          )}
        </div>
      )}
    </div>
  );
};

export default CustomerHistory;
