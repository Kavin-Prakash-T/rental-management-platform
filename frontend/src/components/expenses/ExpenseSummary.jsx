import { TrendingDown, Calendar, Layers, PieChart } from "lucide-react";
import StatCard from "../dashboard/StatCard.jsx";
import { getCategoryLabel } from "../../services/expenseService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";

export const ExpenseSummary = ({
  monthlySummary = null,
  filteredSummary = null,
  hasDateOrCategoryFilter = false,
  isLoading = false,
}) => {
  const monthTotal = monthlySummary?.totalAmount || 0;
  const monthCount = monthlySummary?.totalCount || 0;

  const periodTotal = filteredSummary?.totalAmount || 0;
  const periodCount = filteredSummary?.totalCount || 0;
  const categories = filteredSummary?.byCategory || [];
  const topCategory = categories[0] || null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="This Month's Expenses"
          value={formatCurrency(monthTotal)}
          subtitle={`${monthCount} active record(s) this month`}
          icon={Calendar}
          iconBgClass="bg-red-50 text-danger"
          isLoading={isLoading}
        />

        <StatCard
          title={
            hasDateOrCategoryFilter
              ? "Filtered Expenses Total"
              : "All Active Expenses"
          }
          value={formatCurrency(periodTotal)}
          subtitle={`${periodCount} non-voided entry(s) matched`}
          icon={TrendingDown}
          iconBgClass="bg-slate-100 text-slate-700"
          isLoading={isLoading}
        />

        <StatCard
          title="Highest Spend Category"
          value={
            topCategory ? getCategoryLabel(topCategory.category) : "No Spend"
          }
          subtitle={
            topCategory
              ? `${formatCurrency(topCategory.totalAmount)} (${
                  topCategory.percentageOfTotal
                }%)`
              : "No active expenses in scope"
          }
          icon={PieChart}
          iconBgClass="bg-amber-50 text-amber-600"
          isLoading={isLoading}
        />

        <StatCard
          title="Active Expense Categories"
          value={categories.length}
          subtitle="Categories with recorded spend"
          icon={Layers}
          iconBgClass="bg-icon-bg text-primary"
          isLoading={isLoading}
        />
      </div>

      {!isLoading && categories.length > 0 && (
        <div className="bg-card px-5 py-3.5 rounded-xl border border-border shadow-2xs flex flex-wrap items-center gap-3 text-xs">
          <span className="font-semibold text-text-primary">
            Category Breakdown:
          </span>
          {categories.map((item) => (
            <span
              key={item.category}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface border border-border text-text-secondary"
            >
              <span className="font-medium text-text-primary">
                {getCategoryLabel(item.category)}:
              </span>
              <span>{formatCurrency(item.totalAmount)}</span>
              <span className="text-[11px] text-text-secondary">
                ({item.percentageOfTotal}%)
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExpenseSummary;
