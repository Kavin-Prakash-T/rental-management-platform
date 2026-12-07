import { Pencil, Ban, CheckCircle, HelpCircle } from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";
import Pagination from "../common/Pagination.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import ErrorState from "../common/ErrorState.jsx";

export const FAQTable = ({
  faqs = [],
  pagination = { page: 1, limit: 10, total: 0, totalPages: 1 },
  isLoading = false,
  error = null,
  onRetry,
  onPageChange,
  onLimitChange,
  onEdit,
  onDeactivate,
  onReactivate,
  onAddNew,
}) => {
  if (isLoading) {
    return (
      <div className="bg-card p-6 rounded-xl border border-border shadow-2xs space-y-3">
        <Skeleton count={5} height="h-14" />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to load FAQs"
        message={error}
        onRetry={onRetry}
      />
    );
  }

  if (faqs.length === 0) {
    return (
      <EmptyState
        icon={HelpCircle}
        title="No FAQs found"
        description="Add frequently asked questions to publish helpful answers for customers and guide the public AI chatbot."
        actionLabel={onAddNew ? "Add FAQ" : undefined}
        onAction={onAddNew}
      />
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-slate-50/75 border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
              <th className="py-3.5 px-4 text-center w-16">Order</th>
              <th className="py-3.5 px-4">Question & Answer</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Keywords</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {faqs.map((faq) => (
              <tr key={faq._id} className="hover:bg-slate-50/60 transition-colors align-top">
                <td className="py-3.5 px-4 text-center">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-slate-100 text-xs font-bold text-text-primary">
                    {faq.displayOrder ?? 0}
                  </span>
                </td>

                <td className="py-3.5 px-4 max-w-md space-y-1">
                  <p className="font-semibold text-text-primary leading-snug">
                    {faq.question}
                  </p>
                  <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
                    {faq.answer}
                  </p>
                </td>

                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                    {faq.category || "General"}
                  </span>
                </td>

                <td className="py-3.5 px-4 max-w-xs">
                  {Array.isArray(faq.keywords) && faq.keywords.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {faq.keywords.slice(0, 5).map((kw) => (
                        <span
                          key={kw}
                          className="px-2 py-0.5 rounded-full bg-surface border border-border text-[11px] text-text-secondary"
                        >
                          {kw}
                        </span>
                      ))}
                      {faq.keywords.length > 5 && (
                        <span className="text-[11px] text-text-secondary">
                          +{faq.keywords.length - 5}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-text-secondary italic">None</span>
                  )}
                </td>

                <td className="py-3.5 px-4 text-center whitespace-nowrap">
                  <StatusBadge status={faq.isActive ? "active" : "inactive"} />
                </td>

                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(faq)}
                      title="Edit FAQ"
                      className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-icon-bg transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    {faq.isActive ? (
                      <button
                        type="button"
                        onClick={() => onDeactivate(faq)}
                        title="Deactivate FAQ"
                        className="p-1.5 rounded-lg text-danger hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                    ) : (
                      onReactivate && (
                        <button
                          type="button"
                          onClick={() => onReactivate(faq)}
                          title="Reactivate FAQ"
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )
                    )}
                  </div>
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
  );
};

export default FAQTable;
