import { Link } from "react-router-dom";
import { Activity, Clock, Boxes, Info } from "lucide-react";
import StatCard from "../dashboard/StatCard.jsx";
import UtilizationChart from "../charts/UtilizationChart.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";

export const UtilizationReport = ({ data = null, isLoading = false }) => {
  const products = data?.products || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Overall Fleet Utilization"
          value={`${data?.overallFleetUtilizationRate ?? 0}%`}
          subtitle={`Measured across ${data?.periodDays ?? 30} day window`}
          icon={Activity}
          iconBgClass="bg-icon-bg text-primary"
          isLoading={isLoading}
        />

        <StatCard
          title="Rented Unit-Days"
          value={data?.fleetRentedUnitDays ?? 0}
          subtitle="Active unit-days booked"
          icon={Clock}
          iconBgClass="bg-slate-100 text-slate-700"
          isLoading={isLoading}
        />

        <StatCard
          title="Total Fleet Capacity"
          value={`${data?.fleetCapacityUnitDays ?? 0} unit-days`}
          subtitle={`${products.length} active equipment SKU(s)`}
          icon={Boxes}
          iconBgClass="bg-blue-50 text-blue-600"
          isLoading={isLoading}
        />
      </div>

      {data?.definition && (
        <div className="p-3.5 rounded-xl bg-slate-50 border border-border flex items-start gap-2 text-xs text-text-secondary">
          <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <span>{data.definition}</span>
        </div>
      )}

      <UtilizationChart utilizationData={data} isLoading={isLoading} />

      <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-base font-semibold text-text-primary">
            Per-SKU Equipment Utilization
          </h3>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton count={5} height="h-10" />
          </div>
        ) : products.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Activity}
              title="No active equipment found"
              description="Add active inventory products to measure fleet utilization."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  <th className="py-3 px-4">Equipment</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-center">Units</th>
                  <th className="py-3 px-4 text-right">Rented / Capacity (Unit-Days)</th>
                  <th className="py-3 px-4 min-w-40">Utilization Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((p) => (
                  <tr key={p.productId} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4">
                      <Link
                        to={`/admin/products/${p.productId}`}
                        className="font-semibold text-text-primary hover:text-primary block"
                      >
                        {p.name}
                      </Link>
                      <span className="text-xs font-mono text-text-secondary">
                        {p.sku}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-text-secondary">
                      {p.categoryName}
                    </td>
                    <td className="py-3 px-4 text-center font-medium">
                      {p.totalQuantity}
                    </td>
                    <td className="py-3 px-4 text-right text-xs text-text-secondary whitespace-nowrap">
                      <strong className="text-text-primary">
                        {p.rentedUnitDays}
                      </strong>{" "}
                      / {p.capacityUnitDays}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full"
                            style={{
                              width: `${Math.min(100, p.utilizationPercentage || 0)}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-text-primary w-12 text-right">
                          {p.utilizationPercentage}%
                        </span>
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

export default UtilizationReport;
