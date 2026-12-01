import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Activity } from "lucide-react";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="bg-card border border-border rounded-lg shadow-md p-3 text-xs space-y-1">
      <p className="font-semibold text-text-primary">{item.fullName}</p>
      <p className="text-text-secondary">
        Utilization:{" "}
        <span className="font-bold text-primary">
          {item.utilizationPercentage}%
        </span>
      </p>
      <p className="text-text-secondary">
        Rented / Capacity:{" "}
        <span className="font-medium text-text-primary">
          {item.rentedUnitDays} / {item.capacityUnitDays} unit-days
        </span>
      </p>
    </div>
  );
};

export const UtilizationChart = ({
  utilizationData = null,
  isLoading = false,
}) => {
  const overallRate = utilizationData?.overallFleetUtilizationRate ?? 0;
  const periodDays = utilizationData?.periodDays ?? 30;
  const products = (utilizationData?.products || []).slice(0, 6);

  const chartData = products.map((p) => ({
    name: p.name?.length > 16 ? `${p.name.slice(0, 16)}…` : p.name || p.sku,
    fullName: p.name || p.sku,
    utilizationPercentage: p.utilizationPercentage || 0,
    rentedUnitDays: p.rentedUnitDays || 0,
    capacityUnitDays: p.capacityUnitDays || 0,
  }));

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs p-6 flex flex-col h-full min-w-0">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h3 className="text-base font-semibold text-text-primary">
            Equipment Utilization
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Rented unit-days vs eligible capacity ({periodDays}d window)
          </p>
        </div>

        {!isLoading && utilizationData && (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-icon-bg text-primary shrink-0">
            Fleet: {overallRate}%
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="h-72 flex items-center">
          <Skeleton height="h-full" className="rounded-lg" />
        </div>
      ) : chartData.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No active equipment to measure"
          description="Active inventory and rental bookings will generate equipment utilization rates."
          className="h-72"
        />
      ) : (
        <div className="h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
              <XAxis
                type="number"
                domain={[0, 100]}
                tick={{ fill: "#64748B", fontSize: 11 }}
                tickFormatter={(v) => `${v}%`}
                axisLine={{ stroke: "#E2E8F0" }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={110}
                tick={{ fill: "#1E293B", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "#F8FAFC" }} />
              <Bar
                dataKey="utilizationPercentage"
                fill="#059669"
                radius={[0, 4, 4, 0]}
                barSize={18}
                background={{ fill: "#F1F5F9", radius: 4 }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default UtilizationChart;
