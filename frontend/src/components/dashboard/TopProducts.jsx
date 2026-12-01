import { Award, Package } from "lucide-react";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";

export const TopProducts = ({ products = [], isLoading = false }) => {
  const maxRented = products.reduce(
    (max, item) => Math.max(max, item.totalQuantityRented || 0),
    0
  );

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs p-6 flex flex-col h-full">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h3 className="text-base font-semibold text-text-primary">
            Most Rented Equipment
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Top performing inventory items by rented unit volume
          </p>
        </div>

        <div className="w-9 h-9 rounded-lg bg-icon-bg text-primary flex items-center justify-center shrink-0">
          <Award className="w-5 h-5" />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton count={5} height="h-12" />
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No rental history yet"
          description="Confirmed, issued, and completed bookings will rank top equipment here."
          className="flex-1"
        />
      ) : (
        <div className="space-y-4 flex-1">
          {products.map((item, idx) => {
            const qty = item.totalQuantityRented || 0;
            const barWidth = maxRented > 0 ? Math.max(6, (qty / maxRented) * 100) : 0;

            return (
              <div
                key={item.productId || idx}
                className="p-3 rounded-lg border border-border/80 bg-surface/50 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center shrink-0 ${
                        idx === 0
                          ? "bg-primary text-white"
                          : "bg-slate-200/80 text-text-primary"
                      }`}
                    >
                      {idx + 1}
                    </span>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-text-primary truncate">
                        {item.name || "Unknown Equipment"}
                      </p>
                      <p className="text-xs text-text-secondary truncate">
                        {item.sku ? `${item.sku} • ` : ""}
                        {item.categoryName || "Uncategorized"}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-text-primary">
                      {formatCurrency(item.totalRevenue || 0)}
                    </p>
                    <p className="text-[11px] text-text-secondary">
                      {qty} units ({item.timesBooked || 0} bookings)
                    </p>
                  </div>
                </div>

                <div className="h-1.5 w-full rounded-full bg-slate-200/75 overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TopProducts;
