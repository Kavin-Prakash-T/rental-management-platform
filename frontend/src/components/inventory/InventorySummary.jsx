import {
  Boxes,
  CheckCircle2,
  Clock,
  Truck,
  Wrench,
  AlertTriangle,
} from "lucide-react";
import StockStatusCard from "./StockStatusCard.jsx";

export const InventorySummary = ({
  summary = null,
  overdueCount = 0,
  isLoading = false,
  onOverdueClick,
}) => {
  const equipment = summary?.equipment || {};
  const quantities = summary?.quantities || {};

  const totalEquipment = equipment.totalEquipment || 0;
  const activeProducts = equipment.activeProducts || 0;
  const available = quantities.available || 0;
  const reserved = quantities.reserved || 0;
  const issued = quantities.issued || 0;
  const maintenance = quantities.maintenance || 0;
  const damaged = quantities.damaged || 0;

  const pctOf = (count) =>
    totalEquipment > 0 ? `${Math.round((count / totalEquipment) * 100)}% of fleet` : "0% of fleet";

  const segments = [
    { label: "Available", count: available, color: "bg-primary" },
    { label: "On Rent", count: issued, color: "bg-slate-800" },
    { label: "Reserved", count: reserved, color: "bg-amber-500" },
    { label: "Maintenance", count: maintenance, color: "bg-slate-400" },
    { label: "Damaged", count: damaged, color: "bg-danger" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StockStatusCard
          title="Total Equipment"
          value={totalEquipment}
          subtitle={`${activeProducts} active SKU(s)`}
          icon={Boxes}
          iconBgClass="bg-slate-100 text-slate-700"
          isLoading={isLoading}
        />

        <StockStatusCard
          title="Available"
          value={available}
          subtitle={pctOf(available)}
          icon={CheckCircle2}
          iconBgClass="bg-icon-bg text-primary"
          valueClass="text-primary"
          subtitleClass="text-emerald-700"
          isLoading={isLoading}
        />

        <StockStatusCard
          title="Reserved"
          value={reserved}
          subtitle={pctOf(reserved)}
          icon={Clock}
          iconBgClass="bg-amber-50 text-amber-600"
          subtitleClass="text-amber-700"
          isLoading={isLoading}
        />

        <StockStatusCard
          title="On Rent (Issued)"
          value={issued}
          subtitle={pctOf(issued)}
          icon={Truck}
          iconBgClass="bg-blue-50 text-blue-600"
          subtitleClass="text-blue-700"
          isLoading={isLoading}
        />

        <StockStatusCard
          title="Maintenance"
          value={maintenance}
          subtitle={
            damaged > 0
              ? `${damaged} marked damaged`
              : "In service / inspection"
          }
          icon={Wrench}
          iconBgClass="bg-slate-100 text-slate-600"
          subtitleClass={damaged > 0 ? "text-danger" : "text-text-secondary"}
          isLoading={isLoading}
        />

        <StockStatusCard
          title="Overdue Rentals"
          value={overdueCount}
          subtitle={
            overdueCount > 0
              ? "Click to inspect overdue"
              : "All rentals on schedule"
          }
          icon={AlertTriangle}
          iconBgClass={
            overdueCount > 0
              ? "bg-red-100 text-danger"
              : "bg-icon-bg text-primary"
          }
          valueClass={overdueCount > 0 ? "text-danger" : "text-text-primary"}
          subtitleClass={overdueCount > 0 ? "text-danger" : "text-text-secondary"}
          onClick={onOverdueClick}
          isLoading={isLoading}
        />
      </div>

      {!isLoading && totalEquipment > 0 && (
        <div className="bg-card px-5 py-3.5 rounded-xl border border-border shadow-2xs space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-text-primary">
              Warehouse Pool Allocation ({totalEquipment} Total Units)
            </span>
            <div className="flex flex-wrap items-center gap-4">
              {segments.map((seg) => (
                <div key={seg.label} className="inline-flex items-center gap-1.5 text-text-secondary">
                  <span className={`w-2.5 h-2.5 rounded-full ${seg.color}`} />
                  <span>
                    {seg.label}: <strong className="text-text-primary">{seg.count}</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
            {segments.map((seg) => {
              const pct = totalEquipment > 0 ? (seg.count / totalEquipment) * 100 : 0;
              if (pct <= 0) return null;
              return (
                <div
                  key={seg.label}
                  style={{ width: `${pct}%` }}
                  className={`${seg.color} h-full`}
                  title={`${seg.label}: ${seg.count} units (${pct.toFixed(1)}%)`}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default InventorySummary;
