import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";
import { LineChart as LineChartIcon } from "lucide-react";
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
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span
            className={`font-semibold ${
              entry.value < 0 ? "text-danger" : "text-text-primary"
            }`}
          >
            {formatRupees(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

export const ProfitChart = ({ data = [], year, isLoading = false }) => {
  const chartData = data.map((item) => ({
    month: item.monthName ? item.monthName.slice(0, 3) : item.period || "",
    accrualProfit: paiseToRupees(item.operatingProfit ?? item.accrualProfit ?? 0),
    cashProfit: paiseToRupees(item.cashOperatingProfit ?? item.cashProfit ?? 0),
  }));

  const hasData = chartData.some(
    (d) => d.accrualProfit !== 0 || d.cashProfit !== 0
  );

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs p-6 flex flex-col h-full min-w-0">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h3 className="text-base font-semibold text-text-primary">
            Monthly Operating Profit Trends
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Accrual profit (billed) vs Cash profit (verified collections) {year ? `(${year})` : ""}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="h-72 flex items-center">
          <Skeleton height="h-full" className="rounded-lg" />
        </div>
      ) : !hasData ? (
        <EmptyState
          icon={LineChartIcon}
          title="No profit trends available"
          description="Profit calculations will populate once invoices, collections, or expenses exist."
          className="h-72"
        />
      ) : (
        <div className="h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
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
                  Math.abs(val) >= 1000 ? `₹${(val / 1000).toFixed(0)}k` : `₹${val}`
                }
              />
              <ReferenceLine y={0} stroke="#CBD5E1" strokeDasharray="4 4" />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }}
                iconType="circle"
              />
              <Line
                type="monotone"
                dataKey="accrualProfit"
                name="Accrual Profit"
                stroke="#059669"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: "#059669", strokeWidth: 2, stroke: "#FFFFFF" }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="cashProfit"
                name="Cash Profit"
                stroke="#475569"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ r: 3, fill: "#475569", strokeWidth: 1.5, stroke: "#FFFFFF" }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default ProfitChart;
