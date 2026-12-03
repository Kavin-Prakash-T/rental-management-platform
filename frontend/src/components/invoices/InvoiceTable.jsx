import { Link } from "react-router-dom";
import { Eye, Download, Receipt } from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";
import Pagination from "../common/Pagination.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import ErrorState from "../common/ErrorState.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDate } from "../../utils/formatDate.js";

export const InvoiceTable = ({
  invoices = [],
  pagination = { page: 1, limit: 10, total: 0, totalPages: 1 },
  isLoading = false,
  error = null,
  onRetry,
  onPageChange,
  onLimitChange,
  onDownloadPdf,
  downloadingId = null,
  onGenerateNew,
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
        title="Failed to load invoices"
        message={error}
        onRetry={onRetry}
      />
    );
  }

  if (invoices.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="No invoices found"
        description="Generate a tax invoice from any confirmed, issued, or completed booking to track payments, QR codes, and PDF bills."
        actionLabel={onGenerateNew ? "Generate Invoice" : undefined}
        onAction={onGenerateNew}
      />
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-slate-50/75 border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
              <th className="py-3.5 px-4">Invoice Number</th>
              <th className="py-3.5 px-4">Customer</th>
              <th className="py-3.5 px-4">Booking</th>
              <th className="py-3.5 px-4 text-right">Total</th>
              <th className="py-3.5 px-4 text-right">Paid</th>
              <th className="py-3.5 px-4 text-right">Outstanding</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {invoices.map((inv) => {
              const total = inv.pricing?.totalInvoiceAmount || 0;
              const paid = inv.pricing?.totalPaid || 0;
              const outstanding = inv.pricing?.outstandingBalance || 0;
              const isCancelled = inv.status === "cancelled";

              return (
                <tr key={inv._id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <Link
                      to={`/admin/invoices/${inv._id}`}
                      className="font-semibold text-text-primary hover:text-primary transition-colors block"
                    >
                      {inv.invoiceNumber}
                    </Link>
                    <span className="text-xs text-text-secondary">
                      Issued {formatDate(inv.createdAt)}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <p className="font-medium text-text-primary">
                      {inv.customer?.name || "Customer"}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {inv.customer?.phone}
                    </p>
                  </td>

                  <td className="py-3.5 px-4">
                    {inv.booking ? (
                      <Link
                        to={`/admin/bookings/${inv.booking._id || inv.booking}`}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        {inv.booking.bookingNumber || "View Booking"}
                      </Link>
                    ) : (
                      <span className="text-xs text-text-secondary">—</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-right font-semibold text-text-primary whitespace-nowrap">
                    {formatCurrency(total)}
                  </td>

                  <td className="py-3.5 px-4 text-right text-emerald-700 font-medium whitespace-nowrap">
                    {formatCurrency(paid)}
                  </td>

                  <td
                    className={`py-3.5 px-4 text-right font-semibold whitespace-nowrap ${
                      isCancelled
                        ? "text-text-secondary line-through"
                        : outstanding > 0
                        ? "text-amber-700"
                        : "text-text-secondary"
                    }`}
                  >
                    {formatCurrency(outstanding)}
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <StatusBadge status={inv.status} />
                  </td>

                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Link
                        to={`/admin/invoices/${inv._id}`}
                        title="View Invoice Details"
                        className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-icon-bg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => onDownloadPdf(inv)}
                        disabled={downloadingId === inv._id}
                        title="Download PDF"
                        className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-icon-bg transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                      </button>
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

export default InvoiceTable;
