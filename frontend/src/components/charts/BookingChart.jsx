import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { TrendingUp } from "lucide-react";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-card border border-border rounded-lg shadow-md p-3 text-xs space-y-1">
      <p className="font-semibold text-text-primary">{label}</p>
      <p className="text-text-secondary">
        Bookings:{" "}
        <span className="font-bold text-primary">{payload[0].value}</span>
      </p>
    </div>
  );
};

export const BookingChart = ({ data = [], year, isLoading = false }) => {
  const chartData = data.map((item) => ({
    month: item.monthName ? item.monthName.slice(0, 3) : "",
    fullMonth: item.monthName || "",
    bookingCount: item.bookingCount || 0,
  }));

  const hasBookings = chartData.some((d) => d.bookingCount > 0);

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs p-6 flex flex-col h-full min-w-0">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h3 className="text-base font-semibold text-text-primary">
            Monthly Booking Trends
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Active and completed rental volume by month {year ? `(${year})` : ""}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="h-72 flex items-center">
          <Skeleton height="h-full" className="rounded-lg" />
        </div>
      ) : !hasBookings ? (
        <EmptyState
          icon={TrendingUp}
          title="No bookings recorded"
          description="Monthly booking trend lines will appear once bookings are created."
          className="h-72"
        />
      ) : (
        <div className="h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: "#64748B", fontSize: 12 }}
                axisLine={{ stroke: "#E2E8F0" }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#64748B", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="bookingCount"
                name="Bookings"
                stroke="#059669"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#059669", strokeWidth: 2, stroke: "#FFFFFF" }}
                activeDot={{ r: 6, fill: "#047857" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default BookingChart;
