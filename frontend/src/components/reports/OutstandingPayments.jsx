import { Link } from "react-router-dom";
import { AlertCircle, Clock, CheckCircle2 } from "lucide-react";
import StatCard from "../dashboard/StatCard.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDate } from "../../utils/formatDate.js";

export const OutstandingPayments = ({ data = null, isLoading = false }) => {
  const aging = data?.agingBreakdown || {};
  const invoices = data?.invoices || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Outstanding"
          value={formatCurrency(data?.totalOutstanding || 0)}
          subtitle={`${data?.unpaidInvoicesCount || 0} unpaid invoice(s)`}
          icon={AlertCircle}
          iconBgClass={
            (data?.totalOutstanding || 0) > 0
              ? "bg-amber-50 text-amber-600"
              : "bg-icon-bg text-primary"
          }
          isLoading={isLoading}
        />
        <StatCard
          title="0–30 Days"
          value={formatCurrency(aging.current0To30 || 0)}
          subtitle="Current receivables"
          icon={Clock}
          iconBgClass="bg-slate-100 text-slate-700"
          isLoading={isLoading}
        />
        <StatCard
          title="31–60 Days"
          value={formatCurrency(aging.aging31To60 || 0)}
          subtitle="Follow-up recommended"
          icon={Clock}
          iconBgClass="bg-amber-50 text-amber-600"
          isLoading={isLoading}
        />
        <StatCard
          title="61–90 Days"
          value={formatCurrency(aging.aging61To90 || 0)}
          subtitle="Overdue receivables"
          icon={Clock}
          iconBgClass="bg-red-50 text-danger"
          isLoading={isLoading}
        />
        <StatCard
          title="90+ Days"
          value={formatCurrency(aging.agingOver90 || 0)}
          subtitle="High aging risk"
          icon={AlertCircle}
          iconBgClass="bg-red-100 text-danger"
          isLoading={isLoading}
        />
      </div>

      <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-base font-semibold text-text-primary">
            Unpaid & Partially Paid Invoices ({invoices.length})
          </h3>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton count={5} height="h-10" />
          </div>
        ) : invoices.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={CheckCircle2}
              title="No outstanding customer balances"
              description="All non-cancelled invoices in the selected period have been settled in full."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  <th className="py-3 px-4">Invoice & Booking</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Issued Date</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Paid</th>
                  <th className="py-3 px-4 text-right">Outstanding</th>
                  <th className="py-3 px-4 text-center">Age / Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {invoices.map((inv) => (
                  <tr key={inv.invoiceId} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4">
                      <Link
                        to={`/admin/invoices/${inv.invoiceId}`}
                        className="font-semibold text-primary hover:underline block"
                      >
                        {inv.invoiceNumber}
                      </Link>
                      <span className="text-xs text-text-secondary">
                        {inv.bookingNumber}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-text-primary">
                        {inv.customerName}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {inv.customerPhone}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-text-secondary whitespace-nowrap">
                      {formatDate(inv.invoiceDate)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {formatCurrency(inv.totalInvoiceAmount || 0)}
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-700 whitespace-nowrap">
                      {formatCurrency(inv.totalPaid || 0)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-amber-700 whitespace-nowrap">
                      {formatCurrency(inv.outstandingBalance || 0)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-xs font-medium text-text-primary">
                          {inv.ageDays}d old
                        </span>
                        <StatusBadge status={inv.status} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default OutstandingPayments;
