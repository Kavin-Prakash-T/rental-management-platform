import { Pencil, Ban, Receipt, Wrench } from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";
import Pagination from "../common/Pagination.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import ErrorState from "../common/ErrorState.jsx";
import { getCategoryLabel } from "../../services/expenseService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDate } from "../../utils/formatDate.js";

const METHOD_LABELS = {
  cash: "Cash",
  upi: "UPI",
  bank_transfer: "Bank Transfer",
};

export const ExpenseTable = ({
  expenses = [],
  pagination = { page: 1, limit: 10, total: 0, totalPages: 1 },
  isLoading = false,
  error = null,
  onRetry,
  onPageChange,
  onLimitChange,
  onEdit,
  onVoid,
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
        title="Failed to load expenses"
        message={error}
        onRetry={onRetry}
      />
    );
  }

  if (expenses.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="No expense records found"
        description="Record rent, salaries, electricity, fuel, or equipment purchase expenses to track operating margins."
        actionLabel={onRecordNew ? "Record Expense" : undefined}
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
              <th className="py-3.5 px-4">Expense # & Date</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Description & Notes</th>
              <th className="py-3.5 px-4">Method</th>
              <th className="py-3.5 px-4 text-right">Amount</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {expenses.map((exp) => {
              const isVoided = exp.isVoided || exp.status === "voided";

              return (
                <tr key={exp._id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold font-mono text-text-primary">
                      {exp.expenseNumber}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {formatDate(exp.date || exp.createdAt)}
                    </p>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                      {getCategoryLabel(exp.category)}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 max-w-sm">
                    <p className="font-medium text-text-primary">
                      {exp.description}
                    </p>
                    {exp.relatedMaintenance && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 mt-0.5">
                        <Wrench className="w-3 h-3" />
                        Linked Maintenance Record
                      </span>
                    )}
                    {exp.notes && (
                      <p className="text-xs text-text-secondary truncate mt-0.5">
                        {exp.notes}
                      </p>
                    )}
                    {isVoided && exp.voidReason && (
                      <p className="text-xs text-danger mt-0.5">
                        Void reason: {exp.voidReason}
                      </p>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-xs font-medium text-text-primary whitespace-nowrap">
                    {METHOD_LABELS[exp.paymentMethod] || exp.paymentMethod}
                  </td>

                  <td
                    className={`py-3.5 px-4 text-right font-bold whitespace-nowrap ${
                      isVoided
                        ? "text-text-secondary line-through"
                        : "text-text-primary"
                    }`}
                  >
                    {formatCurrency(exp.amount)}
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <StatusBadge status={isVoided ? "voided" : "active"} />
                  </td>

                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    {!isVoided ? (
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEdit(exp)}
                          title="Edit Expense"
                          className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-icon-bg transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onVoid(exp)}
                          title="Void Expense"
                          className="p-1.5 rounded-lg text-danger hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Ban className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-text-secondary italic">
                        Voided
                      </span>
                    )}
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

export default ExpenseTable;
