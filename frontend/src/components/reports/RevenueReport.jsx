import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { IndianRupee, Receipt, Truck, CreditCard, Download } from "lucide-react";
import StatCard from "../dashboard/StatCard.jsx";
import Button from "../common/Button.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import {
  formatCurrency,
  paiseToRupees,
  formatRupees,
} from "../../utils/formatCurrency.js";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-card border border-border rounded-lg shadow-md p-3 text-xs space-y-1.5">
      <p className="font-semibold text-text-primary border-b border-border pb-1">
        {label}
      </p>
      {payload.map((entry) => (
        <div
          key={entry.dataKey}
          className="flex items-center justify-between gap-4"
        >
          <span className="flex items-center gap-1.5 text-text-secondary">
            <span
              className="w-2.5 h-2.5 rounded-xs"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-semibold text-text-primary">
            {formatRupees(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

export const RevenueReport = ({
  data = null,
  isLoading = false,
  onExportCsv,
  exportingType = null,
}) => {
  const trends = data?.trends || [];
  const chartData = trends.map((t) => ({
    periodLabel: t.monthName
      ? `${t.monthName.slice(0, 3)} ${String(t.year).slice(-2)}`
      : t.period,
    rentalRevenue: paiseToRupees(t.invoicedRentalRevenue || 0),
    arrangementFees: paiseToRupees(t.arrangementFees || 0),
    cashCollected: paiseToRupees(t.cashCollected || 0),
  }));

  const hasChartData = chartData.some(
    (d) =>
      d.rentalRevenue > 0 || d.arrangementFees > 0 || d.cashCollected > 0
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Operating Revenue"
          value={formatCurrency(data?.totalOperatingRevenue || 0)}
          subtitle="Rental revenue + arrangement fees"
          icon={IndianRupee}
          iconBgClass="bg-icon-bg text-primary"
          isLoading={isLoading}
        />
        <StatCard
          title="Rental Revenue (Taxed)"
          value={formatCurrency(data?.totalInvoicedRentalRevenue || 0)}
          subtitle={`Across ${data?.totalInvoicesCount || 0} non-cancelled invoices`}
          icon={Receipt}
          iconBgClass="bg-slate-100 text-slate-700"
          isLoading={isLoading}
        />
        <StatCard
          title="Transport Arrangement Fees"
          value={formatCurrency(data?.totalArrangementFees || 0)}
          subtitle="Excludes carrier pass-through costs"
          icon={Truck}
          iconBgClass="bg-blue-50 text-blue-600"
          isLoading={isLoading}
        />
        <StatCard
          title="Verified Cash Collected"
          value={formatCurrency(data?.totalCashCollected || 0)}
          subtitle={`Across ${data?.totalCollectionsCount || 0} advance/rental receipts`}
          icon={CreditCard}
          iconBgClass="bg-emerald-50 text-emerald-700"
          isLoading={isLoading}
        />
      </div>

      <div className="bg-card rounded-xl border border-border shadow-2xs p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Monthly Operating Revenue & Collections
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Equipment rental billing, shop transport arrangement fees, and verified cash collections
            </p>
          </div>

          {onExportCsv && (
            <Button
              variant="outline"
              size="sm"
              icon={Download}
              isLoading={exportingType === "transportation"}
              onClick={() => onExportCsv("transportation")}
            >
              Export Transportation CSV
            </Button>
          )}
        </div>

        {isLoading ? (
          <Skeleton height="h-72" className="rounded-lg" />
        ) : !hasChartData ? (
          <EmptyState
            icon={IndianRupee}
            title="No revenue records in selected range"
            description="Adjust the date range or create/invoice bookings to view monthly revenue trends."
            className="h-72"
          />
        ) : (
          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E2E8F0"
                  vertical={false}
                />
                <XAxis
                  dataKey="periodLabel"
                  tick={{ fill: "#64748B", fontSize: 11 }}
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
                <Legend
                  wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }}
                  iconType="circle"
                />
                <Bar
                  dataKey="rentalRevenue"
                  name="Rental Revenue"
                  fill="#059669"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
                <Bar
                  dataKey="arrangementFees"
                  name="Arrangement Fees"
                  fill="#0EA5E9"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
                <Bar
                  dataKey="cashCollected"
                  name="Cash Collected"
                  fill="#334155"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {!isLoading && trends.length > 0 && (
        <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h4 className="text-sm font-semibold text-text-primary">
              Monthly Revenue Ledger Breakdown
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  <th className="py-3 px-4">Period</th>
                  <th className="py-3 px-4 text-center">Invoices</th>
                  <th className="py-3 px-4 text-right">Rental Revenue</th>
                  <th className="py-3 px-4 text-right">Arrangement Fees</th>
                  <th className="py-3 px-4 text-right">Total Operating Rev</th>
                  <th className="py-3 px-4 text-right">Cash Collected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {trends.map((row) => (
                  <tr key={row.period} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-medium text-text-primary">
                      {row.monthName} {row.year}
                    </td>
                    <td className="py-3 px-4 text-center text-text-secondary">
                      {row.invoiceCount || 0}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {formatCurrency(row.invoicedRentalRevenue || 0)}
                    </td>
                    <td className="py-3 px-4 text-right text-blue-700">
                      {formatCurrency(row.arrangementFees || 0)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-primary">
                      {formatCurrency(row.totalOperatingRevenue || 0)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-text-primary">
                      {formatCurrency(row.cashCollected || 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default RevenueReport;
