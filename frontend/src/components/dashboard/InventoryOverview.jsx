import { Boxes, Wrench, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";

export const InventoryOverview = ({
  equipment = {},
  quantities = {},
  maintenance = null,
  isLoading = false,
}) => {
  const totalEquipment = equipment?.totalEquipment || 0;
  const activeProducts = equipment?.activeProducts || 0;
  const totalProducts = equipment?.totalProducts || 0;

  const available = quantities?.available || 0;
  const reserved = quantities?.reserved || 0;
  const issued = quantities?.issued || 0;
  const inMaintenance = quantities?.maintenance || 0;
  const damaged = quantities?.damaged || 0;

  const breakdown = [
    {
      label: "Available",
      count: available,
      barColor: "bg-primary",
      dotColor: "bg-primary",
      icon: CheckCircle2,
    },
    {
      label: "Issued (On Rent)",
      count: issued,
      barColor: "bg-slate-700",
      dotColor: "bg-slate-700",
      icon: Boxes,
    },
    {
      label: "Reserved",
      count: reserved,
      barColor: "bg-amber-500",
      dotColor: "bg-amber-500",
      icon: Clock,
    },
    {
      label: "In Maintenance",
      count: inMaintenance,
      barColor: "bg-slate-400",
      dotColor: "bg-slate-400",
      icon: Wrench,
    },
    {
      label: "Damaged",
      count: damaged,
      barColor: "bg-danger",
      dotColor: "bg-danger",
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs p-6 flex flex-col h-full">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h3 className="text-base font-semibold text-text-primary">
            Inventory Pool & Maintenance
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Real-time fleet allocation across {totalProducts} product catalog items
          </p>
        </div>

        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-icon-bg text-primary shrink-0">
          {activeProducts} Active SKUs
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton height="h-3" width="w-full" />
          <Skeleton count={5} height="h-8" />
        </div>
      ) : totalEquipment === 0 ? (
        <EmptyState
          icon={Boxes}
          title="No equipment units registered"
          description="Add rental equipment products to monitor warehouse capacity and unit allocation."
          className="flex-1"
        />
      ) : (
        <div className="space-y-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-medium text-text-secondary">
                Total Fleet Units
              </span>
              <span className="font-bold text-text-primary">
                {totalEquipment} Units
              </span>
            </div>

            <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden flex">
              {breakdown.map((item) => {
                const pct = totalEquipment > 0 ? (item.count / totalEquipment) * 100 : 0;
                if (pct <= 0) return null;
                return (
                  <div
                    key={item.label}
                    style={{ width: `${pct}%` }}
                    className={`${item.barColor} h-full transition-all`}
                    title={`${item.label}: ${item.count} units (${pct.toFixed(1)}%)`}
                  />
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-border">
            {breakdown.map((item) => {
              const pct =
                totalEquipment > 0
                  ? Math.round((item.count / totalEquipment) * 1000) / 10
                  : 0;
              const ItemIcon = item.icon;

              return (
                <div
                  key={item.label}
                  className="py-2.5 flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${item.dotColor}`} />
                    <ItemIcon className="w-4 h-4 text-text-secondary" />
                    <span className="text-text-primary font-medium text-xs sm:text-sm">
                      {item.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs text-text-secondary">{pct}%</span>
                    <span className="font-semibold text-text-primary w-12 text-right">
                      {item.count}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {maintenance && (
            <div className="pt-3 border-t border-border flex items-center justify-between text-xs bg-slate-50/75 -mx-2 px-3 py-2.5 rounded-lg">
              <div className="flex items-center gap-2 text-text-secondary">
                <Wrench className="w-4 h-4 text-slate-500" />
                <span>
                  Maintenance Cost ({maintenance.totalEvents || 0} events)
                </span>
              </div>
              <span className="font-semibold text-text-primary">
                {formatCurrency(maintenance.totalMaintenanceCost || 0)}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default InventoryOverview;
