import { RotateCcw, Undo2, CreditCard } from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";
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

export const PaymentHistory = ({
  payments = [],
  isLoading = false,
  error = null,
  onRetry,
  onRefundDeposit,
  onReversePayment,
  onRecordNew,
}) => {
  if (isLoading) {
    return (
      <div className="bg-card p-6 rounded-xl border border-border shadow-2xs space-y-3">
        <Skeleton count={3} height="h-14" />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Unable to load payment history"
        message={error}
        onRetry={onRetry}
      />
    );
  }

  if (payments.length === 0) {
    return (
      <EmptyState
        icon={CreditCard}
        title="No payments recorded yet"
        description="Record advance, partial, full, or security deposit payments received from the customer."
        actionLabel={onRecordNew ? "Record Payment" : undefined}
        onAction={onRecordNew}
      />
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <h3 className="text-base font-semibold text-text-primary">
          Payment Transaction History ({payments.length})
        </h3>
      </div>

      <div className="divide-y divide-border">
        {payments.map((p) => {
          const canRefund =
            p.purpose === "deposit" && p.status === "verified" && onRefundDeposit;
          const canReverse =
            p.status === "verified" &&
            !["refund", "reversal"].includes(p.purpose) &&
            onReversePayment;
          const isOutflow = p.purpose === "refund" || p.purpose === "reversal";

          return (
            <div
              key={p._id}
              className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-text-primary font-mono">
                    {p.paymentNumber}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium capitalize">
                    {p.purpose}
                  </span>
                  <StatusBadge status={p.status} />
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary">
                  <span>{formatDateTime(p.paymentDate || p.createdAt)}</span>
                  <span>· Method: {METHOD_LABELS[p.paymentMethod] || p.paymentMethod}</span>
                  {p.transactionReference && (
                    <span className="font-mono text-text-primary">
                      · Ref: {p.transactionReference}
                    </span>
                  )}
                  {p.verifiedBy?.name && <span>· By: {p.verifiedBy.name}</span>}
                </div>

                {p.originalPayment?.paymentNumber && (
                  <p className="text-[11px] text-purple-700">
                    Linked to original receipt:{" "}
                    <span className="font-mono font-semibold">
                      {p.originalPayment.paymentNumber}
                    </span>
                  </p>
                )}

                {p.notes && (
                  <p className="text-xs text-text-secondary italic">{p.notes}</p>
                )}
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <span
                  className={`text-sm font-bold whitespace-nowrap ${
                    p.status === "reversed"
                      ? "text-text-secondary line-through"
                      : isOutflow
                      ? "text-purple-700"
                      : "text-emerald-700"
                  }`}
                >
                  {isOutflow ? "− " : "+ "}
                  {formatCurrency(p.amount)}
                </span>

                <div className="flex items-center gap-1.5">
                  {canRefund && (
                    <button
                      type="button"
                      onClick={() => onRefundDeposit(p)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-medium transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Refund
                    </button>
                  )}

                  {canReverse && (
                    <button
                      type="button"
                      onClick={() => onReversePayment(p)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-danger hover:bg-red-100 text-xs font-medium transition-colors cursor-pointer"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      Reverse
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PaymentHistory;
