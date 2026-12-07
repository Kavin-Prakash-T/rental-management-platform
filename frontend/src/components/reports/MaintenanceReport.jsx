import { Link } from "react-router-dom";
import { Wrench, IndianRupee, Activity, ShieldAlert } from "lucide-react";
import StatCard from "../dashboard/StatCard.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";

export const MaintenanceReport = ({ data = null, isLoading = false }) => {
  const byProduct = data?.byProduct || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Maintenance Cost"
          value={formatCurrency(data?.totalMaintenanceCost || 0)}
          subtitle={`Across ${data?.totalEvents || 0} service event(s)`}
          icon={IndianRupee}
          iconBgClass="bg-slate-100 text-slate-700"
          isLoading={isLoading}
        />

        <StatCard
          title="Maintenance Events"
          value={data?.totalEvents || 0}
          subtitle="Non-cancelled records"
          icon={Wrench}
          iconBgClass="bg-amber-50 text-amber-600"
          isLoading={isLoading}
        />

        <StatCard
          title="Fleet Purchase Value"
          value={formatCurrency(data?.totalFleetPurchaseValue || 0)}
          subtitle="Total catalog asset cost"
          icon={Activity}
          iconBgClass="bg-icon-bg text-primary"
          isLoading={isLoading}
        />

        <StatCard
          title="Maintenance Cost Ratio"
          value={`${data?.maintenanceCostRatioPercentage ?? 0}%`}
          subtitle="Repair cost vs fleet purchase value"
          icon={ShieldAlert}
          iconBgClass="bg-blue-50 text-blue-600"
          isLoading={isLoading}
        />
      </div>

      <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-base font-semibold text-text-primary">
            Maintenance Cost & Event Breakdown by Equipment
          </h3>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton count={5} height="h-10" />
          </div>
        ) : byProduct.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Wrench}
              title="No maintenance costs recorded"
              description="Scheduled servicing and corrective repair tasks in the selected period will appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  <th className="py-3 px-4">Equipment</th>
                  <th className="py-3 px-4 text-center">Total Events</th>
                  <th className="py-3 px-4 text-center">Scheduled</th>
                  <th className="py-3 px-4 text-center">Corrective</th>
                  <th className="py-3 px-4 text-right">Total Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {byProduct.map((row) => (
                  <tr key={row.productId} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4">
                      <Link
                        to={`/admin/products/${row.productId}`}
                        className="font-semibold text-text-primary hover:text-primary block"
                      >
                        {row.productName}
                      </Link>
                      <span className="text-xs font-mono text-text-secondary">
                        {row.sku}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-semibold">
                      {row.eventsCount}
                    </td>
                    <td className="py-3 px-4 text-center text-text-secondary">
                      {row.scheduledCount}
                    </td>
                    <td className="py-3 px-4 text-center text-amber-700 font-medium">
                      {row.correctiveCount}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-text-primary whitespace-nowrap">
                      {formatCurrency(row.totalCost || 0)}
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

export default MaintenanceReport;
