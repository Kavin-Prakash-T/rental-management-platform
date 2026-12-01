import {
  Package,
  Layers,
  IndianRupee,
  Boxes,
  Wrench,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDate } from "../../utils/formatDate.js";

export const ProductDetailsCard = ({ product }) => {
  if (!product) return null;

  const totalQty = product.totalQuantity || 0;
  const stockBuckets = [
    {
      label: "Available",
      count: product.availableQuantity || 0,
      color: "text-primary",
      bg: "bg-icon-bg",
      icon: CheckCircle2,
    },
    {
      label: "Reserved",
      count: product.reservedQuantity || 0,
      color: "text-amber-700",
      bg: "bg-amber-50",
      icon: Clock,
    },
    {
      label: "Issued",
      count: product.issuedQuantity || 0,
      color: "text-slate-700",
      bg: "bg-slate-100",
      icon: Boxes,
    },
    {
      label: "Maintenance",
      count: product.maintenanceQuantity || 0,
      color: "text-slate-600",
      bg: "bg-slate-100",
      icon: Wrench,
    },
    {
      label: "Damaged",
      count: product.damagedQuantity || 0,
      color: "text-danger",
      bg: "bg-red-50",
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border border-border shadow-2xs p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-border">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-icon-bg text-primary flex items-center justify-center shrink-0">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-bold text-text-primary">
                  {product.name}
                </h2>
                <StatusBadge status={product.isActive ? "active" : "inactive"} />
              </div>
              <div className="flex items-center gap-3 text-xs text-text-secondary mt-1.5 flex-wrap">
                <span className="font-mono font-semibold text-text-primary bg-slate-100 px-2 py-0.5 rounded">
                  SKU: {product.sku}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" />
                  {product.category?.name || "Uncategorized"}
                </span>
                <span className="capitalize">
                  Condition: <strong className="text-text-primary">{product.condition || "good"}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="text-left sm:text-right text-xs text-text-secondary space-y-1">
            <p className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Added: {formatDate(product.createdAt)}
            </p>
            <p>Updated: {formatDate(product.updatedAt)}</p>
          </div>
        </div>

        <div className="pt-5">
          <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">
            Description
          </h3>
          <p className="text-sm text-text-primary leading-relaxed">
            {product.description?.trim()
              ? product.description
              : "No description provided for this equipment item."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-card rounded-xl border border-border shadow-2xs p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-text-secondary uppercase tracking-wider">
            <IndianRupee className="w-4 h-4 text-primary" />
            <span>Daily Rental Rate</span>
          </div>
          <p className="text-2xl font-bold text-text-primary mt-2">
            {formatCurrency(product.dailyRate || 0)}
          </p>
          <p className="text-xs text-text-secondary mt-1">Standard 24-hour billing rate</p>
        </div>

        <div className="bg-card rounded-xl border border-border shadow-2xs p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-text-secondary uppercase tracking-wider">
            <Clock className="w-4 h-4 text-primary" />
            <span>Hourly Rental Rate</span>
          </div>
          <p className="text-2xl font-bold text-text-primary mt-2">
            {formatCurrency(product.hourlyRate || 0)}
          </p>
          <p className="text-xs text-text-secondary mt-1">
            {product.hourlyRate > 0
              ? "Applied for hourly bookings"
              : "Pro-rated from daily rate if hourly"}
          </p>
        </div>

        <div className="bg-card rounded-xl border border-border shadow-2xs p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-text-secondary uppercase tracking-wider">
            <Package className="w-4 h-4 text-slate-600" />
            <span>Unit Purchase Cost</span>
          </div>
          <p className="text-2xl font-bold text-text-primary mt-2">
            {formatCurrency(product.purchasePrice || 0)}
          </p>
          <p className="text-xs text-text-secondary mt-1">
            Total asset value: {formatCurrency((product.purchasePrice || 0) * totalQty)}
          </p>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-2xs p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Inventory Allocation
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Derived stock states across {totalQty} total owned units
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-text-primary">
            Total Fleet: {totalQty}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {stockBuckets.map((bucket) => {
            const Icon = bucket.icon;
            return (
              <div
                key={bucket.label}
                className="p-4 rounded-xl border border-border bg-surface/50 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-text-secondary">
                    {bucket.label}
                  </span>
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${bucket.bg} ${bucket.color}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <p className={`text-xl font-bold ${bucket.color}`}>
                  {bucket.count}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsCard;
