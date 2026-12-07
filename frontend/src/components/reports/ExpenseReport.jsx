import { TrendingDown, Layers, PieChart } from "lucide-react";
import StatCard from "../dashboard/StatCard.jsx";
import ExpenseChart from "../charts/ExpenseChart.jsx";
import { getCategoryLabel } from "../../services/expenseService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";

export const ExpenseReport = ({ data = null, isLoading = false }) => {
  const byCategory = data?.byCategory || [];
  const trends = data?.trends || [];
  const topCat = byCategory[0] || null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Operating Expenses"
          value={formatCurrency(data?.totalExpenses || 0)}
          subtitle={`Across ${data?.totalCount || 0} active expense entry(s)`}
          icon={TrendingDown}
          iconBgClass="bg-red-50 text-danger"
          isLoading={isLoading}
        />

        <StatCard
          title="Highest Spend Category"
          value={topCat ? getCategoryLabel(topCat.category) : "None"}
          subtitle={
            topCat
              ? `${formatCurrency(topCat.totalAmount)} (${topCat.percentage}%)`
              : "No active expenses in range"
          }
          icon={PieChart}
          iconBgClass="bg-amber-50 text-amber-600"
          isLoading={isLoading}
        />

        <StatCard
          title="Active Categories"
          value={byCategory.length}
          subtitle="Categories with recorded spend"
          icon={Layers}
          iconBgClass="bg-slate-100 text-slate-700"
          isLoading={isLoading}
        />
      </div>

      <ExpenseChart
        trends={trends}
        byCategory={byCategory}
        isLoading={isLoading}
      />

      {!isLoading && byCategory.length > 0 && (
        <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h4 className="text-sm font-semibold text-text-primary">
              Category Spend Summary
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  <th className="py-3 px-4">Expense Category</th>
                  <th className="py-3 px-4 text-center">Entries</th>
                  <th className="py-3 px-4 text-right">Total Spend</th>
                  <th className="py-3 px-4 text-right">Share (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {byCategory.map((cat) => (
                  <tr key={cat.category} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-medium text-text-primary">
                      {getCategoryLabel(cat.category)}
                    </td>
                    <td className="py-3 px-4 text-center text-text-secondary">
                      {cat.count}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-text-primary">
                      {formatCurrency(cat.totalAmount)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-primary">
                      {cat.percentage}%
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

export default ExpenseReport;
