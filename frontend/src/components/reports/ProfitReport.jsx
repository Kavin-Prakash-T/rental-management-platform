import { TrendingUp, IndianRupee, Wallet, Info } from "lucide-react";
import StatCard from "../dashboard/StatCard.jsx";
import RevenueChart from "../charts/RevenueChart.jsx";
import ProfitChart from "../charts/ProfitChart.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";

export const ProfitReport = ({ data = null, isLoading = false }) => {
  const trends = data?.trends || [];
  const accrualProfit = data?.operatingProfitAccrual || 0;
  const cashProfit = data?.operatingProfitCash || 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Invoiced Operating Revenue"
          value={formatCurrency(data?.totalInvoicedRevenue || 0)}
          subtitle="Rental revenue + arrangement fees"
          icon={IndianRupee}
          iconBgClass="bg-icon-bg text-primary"
          isLoading={isLoading}
        />

        <StatCard
          title="Active Expenses"
          value={formatCurrency(data?.totalExpenses || 0)}
          subtitle="Excludes voided & pass-throughs"
          icon={Wallet}
          iconBgClass="bg-slate-100 text-slate-700"
          isLoading={isLoading}
        />

        <StatCard
          title="Accrual Operating Profit"
          value={formatCurrency(accrualProfit)}
          subtitle={`Margin: ${data?.accrualMarginPercentage ?? 0}%`}
          icon={TrendingUp}
          iconBgClass={
            accrualProfit >= 0 ? "bg-icon-bg text-primary" : "bg-red-50 text-danger"
          }
          subtitleClass={accrualProfit >= 0 ? "text-emerald-700" : "text-danger"}
          isLoading={isLoading}
        />

        <StatCard
          title="Cash Operating Profit"
          value={formatCurrency(cashProfit)}
          subtitle={`Cash Margin: ${data?.cashMarginPercentage ?? 0}%`}
          icon={TrendingUp}
          iconBgClass={
            cashProfit >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-danger"
          }
          subtitleClass={cashProfit >= 0 ? "text-emerald-700" : "text-danger"}
          isLoading={isLoading}
        />
      </div>

      {data?.accountingBasis && (
        <div className="p-4 rounded-xl bg-slate-50 border border-border flex items-start gap-2.5 text-xs text-text-secondary">
          <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p>
              <strong className="text-text-primary">Accrual Basis:</strong>{" "}
              {data.accountingBasis.accrual}
            </p>
            <p>
              <strong className="text-text-primary">Cash Basis:</strong>{" "}
              {data.accountingBasis.cash}
            </p>
            <p className="text-[11px]">{data.accountingBasis.exclusions}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <RevenueChart
          data={trends.map((t) => ({
            ...t,
            invoicedRentalRevenue: t.invoicedRevenue,
          }))}
          isLoading={isLoading}
        />

        <ProfitChart data={trends} isLoading={isLoading} />
      </div>

      {!isLoading && trends.length > 0 && (
        <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h4 className="text-sm font-semibold text-text-primary">
              Monthly Profit & Margin Statement
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  <th className="py-3 px-4">Period</th>
                  <th className="py-3 px-4 text-right">Invoiced Rev</th>
                  <th className="py-3 px-4 text-right">Cash Collected</th>
                  <th className="py-3 px-4 text-right">Expenses</th>
                  <th className="py-3 px-4 text-right">Accrual Profit</th>
                  <th className="py-3 px-4 text-right">Cash Profit</th>
                  <th className="py-3 px-4 text-right">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {trends.map((row) => (
                  <tr key={row.period} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-medium text-text-primary">
                      {row.monthName} {row.year}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {formatCurrency(row.invoicedRevenue || 0)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {formatCurrency(row.cashCollected || 0)}
                    </td>
                    <td className="py-3 px-4 text-right text-text-secondary">
                      {formatCurrency(row.expenses || 0)}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-semibold ${
                        row.accrualProfit < 0 ? "text-danger" : "text-primary"
                      }`}
                    >
                      {formatCurrency(row.accrualProfit || 0)}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-semibold ${
                        row.cashProfit < 0 ? "text-danger" : "text-text-primary"
                      }`}
                    >
                      {formatCurrency(row.cashProfit || 0)}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-text-secondary">
                      {row.marginPercentage ?? 0}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfitReport;
