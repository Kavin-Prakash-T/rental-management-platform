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
import { Layers } from "lucide-react";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import { paiseToRupees, formatRupees } from "../../utils/formatCurrency.js";

const BAR_COLORS = [
  "#059669",
  "#10B981",
  "#047857",
  "#334155",
  "#475569",
  "#64748B",
];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="bg-card border border-border rounded-lg shadow-md p-3 text-xs space-y-1">
      <p className="font-semibold text-text-primary border-b border-border pb-1">
        {item.categoryName}
      </p>
      <p className="text-text-secondary">
        Rental Revenue:{" "}
        <strong className="text-primary">{formatRupees(item.revenue)}</strong>
      </p>
      <p className="text-text-secondary">
        Units Rented:{" "}
        <strong className="text-text-primary">{item.totalQuantityRented}</strong>{" "}
        ({item.bookingCount} booking line(s))
      </p>
    </div>
  );
};

export const CategoryChart = ({ data = [], isLoading = false }) => {
  const chartData = data.map((c) => ({
    categoryName: c.categoryName || "Uncategorized",
    revenue: paiseToRupees(c.totalRevenue || 0),
    totalQuantityRented: c.totalQuantityRented || 0,
    bookingCount: c.bookingCount || 0,
  }));

  const hasData = chartData.some(
    (d) => d.revenue > 0 || d.totalQuantityRented > 0
  );

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs p-6 flex flex-col min-w-0">
      <div className="mb-5">
        <h3 className="text-base font-semibold text-text-primary">
          Category-Wise Equipment Performance
        </h3>
        <p className="text-xs text-text-secondary mt-0.5">
          Billed equipment revenue grouped by rental category
        </p>
      </div>

      {isLoading ? (
        <Skeleton height="h-72" className="rounded-lg" />
      ) : !hasData ? (
        <EmptyState
          icon={Layers}
          title="No category performance data"
          description="Confirmed, issued, and completed bookings will display category revenue here."
          className="h-72"
        />
      ) : (
        <div className="h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E2E8F0"
                vertical={false}
              />
              <XAxis
                dataKey="categoryName"
                tick={{ fill: "#475569", fontSize: 11 }}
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
              <Bar dataKey="revenue" radius={[4, 4, 0, 0]} maxBarSize={36}>
                {chartData.map((entry, idx) => (
                  <Cell
                    key={entry.categoryName}
                    fill={BAR_COLORS[idx % BAR_COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default CategoryChart;
