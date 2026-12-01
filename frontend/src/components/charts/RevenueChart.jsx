import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { BarChart3 } from "lucide-react";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import { paiseToRupees, formatRupees } from "../../utils/formatCurrency.js";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-card border border-border rounded-lg shadow-md p-3 text-xs space-y-1.5">
      <p className="font-semibold text-text-primary border-b border-border pb-1">
        {label}
      </p>
      {payload.map((entry) => (
        <div
          key={entry.dataKey}
          className="flex items-center justify-between gap-4"
        >
          <span className="flex items-center gap-1.5 text-text-secondary">
            <span
              className="w-2.5 h-2.5 rounded-xs"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-semibold text-text-primary">
            {formatRupees(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

export const RevenueChart = ({ data = [], year, isLoading = false }) => {
  const chartData = data.map((item) => ({
    month: item.monthName ? item.monthName.slice(0, 3) : item.period || "",
    fullMonth: item.monthName || item.period || "",
    invoicedRevenue: paiseToRupees(item.invoicedRentalRevenue ?? item.totalOperatingRevenue ?? 0),
    expenses: paiseToRupees(item.operatingExpenses ?? item.expenses ?? 0),
  }));

  const hasActivity = chartData.some(
    (d) => d.invoicedRevenue > 0 || d.expenses > 0
  );

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs p-6 flex flex-col h-full min-w-0">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h3 className="text-base font-semibold text-text-primary">
            Revenue vs Operating Expenses
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Monthly billed rental revenue compared with active expenses {year ? `(${year})` : ""}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="h-72 flex items-end gap-3 pt-4">
          <Skeleton height="h-full" className="rounded-lg" />
        </div>
      ) : !hasActivity ? (
        <EmptyState
          icon={BarChart3}
          title="No financial trend data"
          description="Invoiced revenue and operating expenses for the selected year will display here."
          className="h-72"
        />
      ) : (
        <div className="h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: "#64748B", fontSize: 12 }}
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
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "#F8FAFC" }} />
              <Legend
                wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }}
                iconType="circle"
              />
              <Bar
                dataKey="invoicedRevenue"
                name="Invoiced Revenue"
                fill="#059669"
                radius={[4, 4, 0, 0]}
                maxBarSize={24}
              />
              <Bar
                dataKey="expenses"
                name="Operating Expenses"
                fill="#64748B"
                radius={[4, 4, 0, 0]}
                maxBarSize={24}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default RevenueChart;
