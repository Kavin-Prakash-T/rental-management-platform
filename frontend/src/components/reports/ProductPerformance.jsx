import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import CategoryChart from "../charts/CategoryChart.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";

export const ProductPerformance = ({ data = null, isLoading = false }) => {
  const mostRented = data?.mostRentedEquipment || [];
  const categoryPerf = data?.categoryPerformance || [];

  return (
    <div className="space-y-6">
      <CategoryChart data={categoryPerf} isLoading={isLoading} />

      <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Best-Performing Rental Equipment
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Ranked by total units rented and billed equipment revenue across confirmed/active/completed bookings
            </p>
          </div>
          <span className="text-xs font-medium text-text-secondary">
            Top {mostRented.length} SKU(s)
          </span>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton count={5} height="h-10" />
          </div>
        ) : mostRented.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Package}
              title="No equipment rental activity yet"
              description="Confirmed, issued, and completed bookings will appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  <th className="py-3 px-4">Equipment</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-center">Units Rented</th>
                  <th className="py-3 px-4 text-center">Times Booked</th>
                  <th className="py-3 px-4 text-center">Current / Avail Stock</th>
                  <th className="py-3 px-4 text-right">Billed Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {mostRented.map((item) => (
                  <tr key={item.productId} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4">
                      <Link
                        to={`/admin/products/${item.productId}`}
                        className="font-semibold text-text-primary hover:text-primary block"
                      >
                        {item.name}
                      </Link>
                      <span className="text-xs font-mono text-text-secondary">
                        {item.sku}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-text-secondary">
                      {item.categoryName || "Uncategorized"}
                    </td>
                    <td className="py-3 px-4 text-center font-semibold">
                      {item.totalQuantityRented}
                    </td>
                    <td className="py-3 px-4 text-center text-text-secondary">
                      {item.timesBooked}
                    </td>
                    <td className="py-3 px-4 text-center text-xs text-text-secondary">
                      {item.availableStock ?? "—"} / {item.currentStock ?? "—"}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-primary whitespace-nowrap">
                      {formatCurrency(item.totalRevenue || 0)}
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

export default ProductPerformance;
