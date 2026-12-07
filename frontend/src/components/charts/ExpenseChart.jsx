import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import { TrendingDown } from "lucide-react";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import { getCategoryLabel } from "../../services/expenseService.js";
import { paiseToRupees, formatRupees } from "../../utils/formatCurrency.js";

const EMERALD_SLATE_PALETTE = [
  "#059669",
  "#0F172A",
  "#10B981",
  "#334155",
  "#047857",
  "#64748B",
  "#94A3B8",
];

const MonthlyTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="bg-card border border-border rounded-lg shadow-md p-3 text-xs space-y-1">
      <p className="font-semibold text-text-primary border-b border-border pb-1">
        {item.fullMonth || label}
      </p>
      <p className="text-text-secondary">
        Expenses:{" "}
        <strong className="text-text-primary">{formatRupees(item.amount)}</strong>
      </p>
      <p className="text-text-secondary">
        Records: <strong className="text-text-primary">{item.count}</strong>
      </p>
    </div>
  );
};

const CategoryTooltip = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="bg-card border border-border rounded-lg shadow-md p-3 text-xs space-y-1">
      <p className="font-semibold text-text-primary border-b border-border pb-1">
        {item.label}
      </p>
      <p className="text-text-secondary">
        Spend:{" "}
        <strong className="text-text-primary">{formatRupees(item.amount)}</strong>
      </p>
      <p className="text-text-secondary">
        Share: <strong className="text-primary">{item.percentage}%</strong> (
        {item.count} entries)
      </p>
    </div>
  );
};

export const ExpenseChart = ({
  trends = [],
  byCategory = [],
  isLoading = false,
}) => {
  const monthlyData = trends.map((t) => ({
    month: t.monthName ? `${t.monthName.slice(0, 3)} ${String(t.year).slice(-2)}` : t.period,
    fullMonth: `${t.monthName || ""} ${t.year || ""}`.trim() || t.period,
    amount: paiseToRupees(t.amount || 0),
    count: t.count || 0,
  }));

  const categoryData = byCategory.map((c) => ({
    label: getCategoryLabel(c.category),
    amount: paiseToRupees(c.totalAmount || 0),
    percentage: c.percentage || 0,
    count: c.count || 0,
  }));

  const hasMonthly = monthlyData.some((d) => d.amount > 0);
  const hasCategories = categoryData.some((d) => d.amount > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-card rounded-xl border border-border shadow-2xs p-6 flex flex-col min-w-0">
        <div className="mb-5">
          <h3 className="text-base font-semibold text-text-primary">
            Monthly Expense Trend
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Active business operating expenses by month
          </p>
        </div>

        {isLoading ? (
          <Skeleton height="h-68" className="rounded-lg" />
        ) : !hasMonthly ? (
          <EmptyState
            icon={TrendingDown}
            title="No expense trend data"
            description="Active expense entries in the selected date range will appear here."
            className="h-68"
          />
        ) : (
          <div className="h-68 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyData}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E2E8F0"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={{ stroke: "#E2E8F0" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) =>
                    val >= 1000 ? `₹${(val / 1000).toFixed(0)}k` : `₹${val}`
                  }
                />
                <Tooltip content={<MonthlyTooltip />} cursor={{ fill: "#F8FAFC" }} />
                <Bar
                  dataKey="amount"
                  name="Expenses"
                  fill="#475569"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="bg-card rounded-xl border border-border shadow-2xs p-6 flex flex-col min-w-0">
        <div className="mb-5">
          <h3 className="text-base font-semibold text-text-primary">
            Expenses by Category
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Spend distribution across active operating expense categories
          </p>
        </div>

        {isLoading ? (
          <Skeleton height="h-68" className="rounded-lg" />
        ) : !hasCategories ? (
          <EmptyState
            icon={TrendingDown}
            title="No categorized expenses"
            description="Category distribution will display once active expenses are recorded."
            className="h-68"
          />
        ) : (
          <div className="h-68 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E2E8F0"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  tickFormatter={(val) =>
                    val >= 1000 ? `₹${(val / 1000).toFixed(0)}k` : `₹${val}`
                  }
                  axisLine={{ stroke: "#E2E8F0" }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={125}
                  tick={{ fill: "#1E293B", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CategoryTooltip />} cursor={{ fill: "#F8FAFC" }} />
                <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={18}>
                  {categoryData.map((entry, idx) => (
                    <Cell
                      key={entry.label}
                      fill={
                        EMERALD_SLATE_PALETTE[idx % EMERALD_SLATE_PALETTE.length]
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpenseChart;
