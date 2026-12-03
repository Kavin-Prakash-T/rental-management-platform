import { Link } from "react-router-dom";
import { RotateCcw, Undo2, CreditCard } from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";
import Pagination from "../common/Pagination.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import ErrorState from "../common/ErrorState.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDateTime } from "../../utils/formatDate.js";

const METHOD_LABELS = {
  cash: "Cash",
  upi: "UPI",
  bank_transfer: "Bank Transfer",
};

export const PaymentTable = ({
  payments = [],
  pagination = { page: 1, limit: 10, total: 0, totalPages: 1 },
  isLoading = false,
  error = null,
  onRetry,
  onPageChange,
  onLimitChange,
  onRefundDeposit,
  onReversePayment,
  onRecordNew,
}) => {
  if (isLoading) {
    return (
      <div className="bg-card p-6 rounded-xl border border-border shadow-2xs space-y-3">
        <Skeleton count={6} height="h-12" />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to load payments"
        message={error}
        onRetry={onRetry}
      />
    );
  }

  if (payments.length === 0) {
    return (
      <EmptyState
        icon={CreditCard}
        title="No payments found"
        description="Record advance, rental, or deposit payments received from customers."
        actionLabel={onRecordNew ? "Record Payment" : undefined}
        onAction={onRecordNew}
      />
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-slate-50/75 border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
              <th className="py-3.5 px-4">Receipt & Date</th>
              <th className="py-3.5 px-4">Booking / Invoice</th>
              <th className="py-3.5 px-4">Method & Reference</th>
              <th className="py-3.5 px-4">Purpose</th>
              <th className="py-3.5 px-4 text-right">Amount</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {payments.map((p) => {
              const canRefund = p.purpose === "deposit" && p.status === "verified";
              const canReverse =
                p.status === "verified" &&
                !["refund", "reversal"].includes(p.purpose);
              const isOutflow = p.purpose === "refund" || p.purpose === "reversal";

              return (
                <tr key={p._id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold font-mono text-text-primary">
                      {p.paymentNumber}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {formatDateTime(p.paymentDate || p.createdAt)}
                    </p>
                  </td>

                  <td className="py-3.5 px-4 text-xs space-y-0.5">
                    {p.booking && (
                      <Link
                        to={`/admin/bookings/${p.booking._id || p.booking}`}
                        className="font-semibold text-primary hover:underline block"
                      >
                        {p.booking.bookingNumber || "Booking"}
                      </Link>
                    )}
                    {p.invoice ? (
                      <Link
                        to={`/admin/invoices/${p.invoice._id || p.invoice}`}
                        className="text-text-secondary hover:text-text-primary block"
                      >
                        {p.invoice.invoiceNumber}
                      </Link>
                    ) : (
                      <span className="text-text-secondary">No linked invoice</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-xs">
                    <p className="font-medium text-text-primary">
                      {METHOD_LABELS[p.paymentMethod] || p.paymentMethod}
                    </p>
                    {p.transactionReference ? (
                      <p className="font-mono text-text-secondary">
                        Ref: {p.transactionReference}
                      </p>
                    ) : (
                      <p className="text-text-secondary italic">No reference</p>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 capitalize">
                      {p.purpose}
                    </span>
                  </td>

                  <td
                    className={`py-3.5 px-4 text-right font-bold whitespace-nowrap ${
                      p.status === "reversed"
                        ? "text-text-secondary line-through"
                        : isOutflow
                        ? "text-purple-700"
                        : "text-emerald-700"
                    }`}
                  >
                    {isOutflow ? "− " : "+ "}
                    {formatCurrency(p.amount)}
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <StatusBadge status={p.status} />
                  </td>

                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      {canRefund && (
                        <button
                          type="button"
                          onClick={() => onRefundDeposit(p)}
                          title="Refund Security Deposit"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Refund
                        </button>
                      )}

                      {canReverse && (
                        <button
                          type="button"
                          onClick={() => onReversePayment(p)}
                          title="Reverse Payment"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-danger bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
                        >
                          <Undo2 className="w-3.5 h-3.5" />
                          Reverse
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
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
  );
};

export default PaymentTable;
