import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  IndianRupee,
  CalendarCheck,
  Boxes,
  TrendingUp,
  RefreshCw,
  Download,
  Plus,
  ChevronDown,
  AlertTriangle,
  Info,
  Wallet,
  Receipt,
  CreditCard,
  ShieldAlert,
} from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import DateRangeFilter from "../../components/common/DateRangeFilter.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import StatCard from "../../components/dashboard/StatCard.jsx";
import InventoryOverview from "../../components/dashboard/InventoryOverview.jsx";
import TopProducts from "../../components/dashboard/TopProducts.jsx";
import RecentBookings from "../../components/dashboard/RecentBookings.jsx";
import UpcomingReturns from "../../components/dashboard/UpcomingReturns.jsx";
import RevenueChart from "../../components/charts/RevenueChart.jsx";
import BookingChart from "../../components/charts/BookingChart.jsx";
import ProfitChart from "../../components/charts/ProfitChart.jsx";
import UtilizationChart from "../../components/charts/UtilizationChart.jsx";
import dashboardService from "../../services/dashboardService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const getCurrentMonthBounds = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const lastDay = String(new Date(year, now.getMonth() + 1, 0).getDate()).padStart(2, "0");
  return {
    startDate: `${year}-${month}-01`,
    endDate: `${year}-${month}-${lastDay}`,
    year,
  };
};

const getLastMonthBounds = () => {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const lastDay = String(new Date(year, d.getMonth() + 1, 0).getDate()).padStart(2, "0");
  return {
    startDate: `${year}-${month}-01`,
    endDate: `${year}-${month}-${lastDay}`,
    year,
  };
};

const EXPORT_OPTIONS = [
  { type: "revenue", label: "Revenue Report (CSV)" },
  { type: "profit", label: "Profit Report (CSV)" },
  { type: "expenses", label: "Expenses Report (CSV)" },
  { type: "products", label: "Product Performance (CSV)" },
  { type: "utilization", label: "Utilization Report (CSV)" },
  { type: "outstanding", label: "Outstanding Payments (CSV)" },
  { type: "maintenance", label: "Maintenance Report (CSV)" },
];

export const Dashboard = () => {
  const navigate = useNavigate();
  const initialBounds = getCurrentMonthBounds();
  const currentYear = new Date().getFullYear();
  const yearOptions = [currentYear - 1, currentYear, currentYear + 1];

  const [preset, setPreset] = useState("this_month");
  const [dateRange, setDateRange] = useState({
    startDate: initialBounds.startDate,
    endDate: initialBounds.endDate,
  });
  const [selectedYear, setSelectedYear] = useState(initialBounds.year);

  const [summary, setSummary] = useState(null);
  const [activity, setActivity] = useState(null);
  const [productPerf, setProductPerf] = useState(null);
  const [utilization, setUtilization] = useState(null);
  const [maintenanceStats, setMaintenanceStats] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const exportMenuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target)) {
        setExportMenuOpen(false);
      }
    };
    if (exportMenuOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [exportMenuOpen]);

  const buildApiFilters = useCallback(() => {
    return {
      startDate: dateRange.startDate
        ? `${dateRange.startDate}T00:00:00+05:30`
        : undefined,
      endDate: dateRange.endDate
        ? `${dateRange.endDate}T23:59:59+05:30`
        : undefined,
      year: selectedYear,
    };
  }, [dateRange, selectedYear]);

  const loadAllDashboardEndpoints = useCallback(async (filters) => {
    const [summaryRes, activityRes, productsRes, utilizationRes, maintenanceRes] =
      await Promise.all([
        dashboardService.getSummary(filters),
        dashboardService.getActivity(10),
        dashboardService.getProductPerformance({
          startDate: filters.startDate,
          endDate: filters.endDate,
          limit: 5,
        }),
        dashboardService.getUtilizationAnalytics({
          startDate: filters.startDate,
          endDate: filters.endDate,
        }),
        dashboardService.getMaintenanceAnalytics({
          startDate: filters.startDate,
          endDate: filters.endDate,
        }),
      ]);

    return {
      summary: summaryRes.data || null,
      activity: activityRes.data || null,
      productPerf: productsRes.data || null,
      utilization: utilizationRes.data || null,
      maintenanceStats: maintenanceRes.data || null,
    };
  }, []);

  const fetchDashboardData = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const result = await loadAllDashboardEndpoints(buildApiFilters());
        setSummary(result.summary);
        setActivity(result.activity);
        setProductPerf(result.productPerf);
        setUtilization(result.utilization);
        setMaintenanceStats(result.maintenanceStats);
      } catch (err) {
        const msg = extractErrorMessage(err, "Failed to load dashboard analytics.");
        setError(msg);
        if (silent) {
          toast.error(msg);
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [buildApiFilters, loadAllDashboardEndpoints]
  );

  useEffect(() => {
    let isMounted = true;
    const filters = buildApiFilters();

    loadAllDashboardEndpoints(filters)
      .then((result) => {
        if (!isMounted) return;
        setError(null);
        setSummary(result.summary);
        setActivity(result.activity);
        setProductPerf(result.productPerf);
        setUtilization(result.utilization);
        setMaintenanceStats(result.maintenanceStats);
      })
      .catch((err) => {
        if (!isMounted) return;
        const msg = extractErrorMessage(err, "Failed to load dashboard analytics.");
        setError(msg);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [buildApiFilters, loadAllDashboardEndpoints]);

  const handlePresetChange = (nextPreset) => {
    setIsRefreshing(true);
    setPreset(nextPreset);
    if (nextPreset === "this_month") {
      const b = getCurrentMonthBounds();
      setDateRange({ startDate: b.startDate, endDate: b.endDate });
      setSelectedYear(b.year);
    } else if (nextPreset === "last_month") {
      const b = getLastMonthBounds();
      setDateRange({ startDate: b.startDate, endDate: b.endDate });
      setSelectedYear(b.year);
    } else if (nextPreset === "full_year") {
      setDateRange({
        startDate: `${selectedYear}-01-01`,
        endDate: `${selectedYear}-12-31`,
      });
    } else if (nextPreset === "all_time") {
      setDateRange({ startDate: "", endDate: "" });
    }
  };

  const handleDateRangeChange = (nextRange) => {
    setIsRefreshing(true);
    setPreset("custom");
    setDateRange(nextRange);
  };

  const handleYearChange = (e) => {
    setIsRefreshing(true);
    const newYear = Number(e.target.value);
    setSelectedYear(newYear);
    if (preset === "full_year") {
      setDateRange({
        startDate: `${newYear}-01-01`,
        endDate: `${newYear}-12-31`,
      });
    }
  };

  const handleExportCsv = async (reportType) => {
    setExportMenuOpen(false);
    setIsExporting(true);
    const toastId = toast.loading(`Generating ${reportType} CSV report...`);

    try {
      const filters = buildApiFilters();
      const blob = await dashboardService.exportReportCsv(reportType, {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });

      const url = window.URL.createObjectURL(new Blob([blob], { type: "text/csv;charset=utf-8;" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `RentSphere-${reportType}-report-${new Date().toISOString().slice(0, 10)}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success("Report downloaded successfully.", { id: toastId });
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to export report."), {
        id: toastId,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const equipment = summary?.equipment || {};
  const quantities = summary?.quantities || {};
  const rentals = summary?.rentals || {};
  const financials = summary?.financials || {};
  const monthlyTrends = summary?.monthlyTrends || [];

  const periodLabel =
    preset === "this_month"
      ? "This Month"
      : preset === "last_month"
      ? "Last Month"
      : preset === "full_year"
      ? `Year ${selectedYear}`
      : preset === "all_time"
      ? "All Time"
      : "Selected Range";

  if (error && !summary && !isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Dashboard"
          subtitle="Overview of your event rental operations and financial metrics"
        />
        <ErrorState
          title="Unable to load dashboard"
          message={error}
          onRetry={() => fetchDashboardData()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle="Overview of rental operations, inventory utilization, and financial health"
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={() => fetchDashboardData({ silent: true })}
              disabled={isLoading || isRefreshing}
              className={isRefreshing ? "[&_svg]:animate-spin" : ""}
            >
              Refresh
            </Button>

            <div className="relative" ref={exportMenuRef}>
              <Button
                variant="outline"
                size="sm"
                icon={Download}
                isLoading={isExporting}
                onClick={() => setExportMenuOpen((prev) => !prev)}
              >
                <span className="inline-flex items-center gap-1">
                  Export Report
                  <ChevronDown className="w-3.5 h-3.5" />
                </span>
              </Button>

              {exportMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-xl shadow-lg py-1.5 z-30">
                  <p className="px-3.5 py-1.5 text-[11px] font-semibold text-text-secondary uppercase tracking-wider border-b border-border">
                    Export CSV ({periodLabel})
                  </p>
                  {EXPORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.type}
                      type="button"
                      onClick={() => handleExportCsv(opt.type)}
                      className="w-full text-left px-3.5 py-2 text-xs text-text-primary hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => navigate("/admin/bookings/new")}
            >
              New Booking
            </Button>
          </>
        }
      />

      <div className="bg-card p-4 rounded-xl border border-border shadow-2xs flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "this_month", label: "This Month" },
            { id: "last_month", label: "Last Month" },
            { id: "full_year", label: "Full Year" },
            { id: "all_time", label: "All Time" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handlePresetChange(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                preset === tab.id
                  ? "bg-primary text-white shadow-2xs"
                  : "bg-slate-100 text-text-secondary hover:text-text-primary hover:bg-slate-200/75"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Chart Year:</span>
            <select
              value={selectedYear}
              onChange={handleYearChange}
              aria-label="Chart year"
              className="bg-transparent text-text-primary font-medium focus:outline-none cursor-pointer"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <DateRangeFilter
            startDate={dateRange.startDate}
            endDate={dateRange.endDate}
            onChange={handleDateRangeChange}
            onReset={() => handlePresetChange("all_time")}
            label="Period"
          />
        </div>
      </div>

      {!isLoading && (rentals.overdueRentals > 0 || quantities.maintenance > 0) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl border border-amber-200 bg-amber-50/75 text-xs text-amber-900">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-warning shrink-0" />
            <span>
              {rentals.overdueRentals > 0 && (
                <span className="font-semibold">
                  {rentals.overdueRentals} overdue rental{rentals.overdueRentals > 1 ? "s" : ""} require follow-up.{" "}
                </span>
              )}
              {quantities.maintenance > 0 && (
                <span>
                  {quantities.maintenance} equipment unit{quantities.maintenance > 1 ? "s are" : " is"} currently in maintenance.
                </span>
              )}
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Rental Revenue"
          value={formatCurrency(financials.invoicedRentalRevenue || 0)}
          subtitle={`Cash collected: ${formatCurrency(financials.verifiedPaymentsCollected || 0)}`}
          subtitleClass="text-emerald-700"
          icon={IndianRupee}
          isLoading={isLoading}
        />

        <StatCard
          title="Active Rentals"
          value={rentals.activeRentals ?? 0}
          subtitle={
            rentals.overdueRentals > 0
              ? `${rentals.confirmedRentals ?? 0} confirmed • ${rentals.overdueRentals} overdue`
              : `${rentals.confirmedRentals ?? 0} confirmed • ${rentals.totalBookings ?? 0} total bookings`
          }
          subtitleClass={
            rentals.overdueRentals > 0 ? "text-danger" : "text-text-secondary"
          }
          icon={CalendarCheck}
          isLoading={isLoading}
        />

        <StatCard
          title="Available Equipment"
          value={`${quantities.available ?? 0} / ${equipment.totalEquipment ?? 0}`}
          subtitle={`${equipment.activeProducts ?? 0} active SKUs • ${quantities.issued ?? 0} on rent`}
          icon={Boxes}
          isLoading={isLoading}
        />

        <StatCard
          title="Operating Profit"
          value={formatCurrency(financials.operatingProfit || 0)}
          subtitle={`Cash basis: ${formatCurrency(financials.cashOperatingProfit || 0)}`}
          subtitleClass={
            (financials.operatingProfit || 0) < 0
              ? "text-danger"
              : "text-emerald-700"
          }
          icon={TrendingUp}
          isLoading={isLoading}
        />
      </div>

      <div className="bg-card rounded-xl border border-border shadow-2xs p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-border">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">
              Financial Accounting Breakdown ({periodLabel})
            </h3>
            <p className="text-xs text-text-secondary">
              Distinguishing billed accrual revenue, actual verified cash collections, receivables, and deposit liabilities
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-text-secondary bg-slate-100 px-2.5 py-1 rounded-md self-start sm:self-auto">
            <Info className="w-3.5 h-3.5 text-primary" />
            {financials.accountingBasis?.method || "Accrual & Cash Distinction"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-3.5 rounded-lg bg-surface border border-border/70">
            <div className="flex items-center gap-2 text-xs text-text-secondary mb-1">
              <Receipt className="w-3.5 h-3.5 text-primary" />
              <span>Invoiced Revenue</span>
            </div>
            <p className="text-base font-bold text-text-primary">
              {isLoading ? "..." : formatCurrency(financials.invoicedRentalRevenue || 0)}
            </p>
            <p className="text-[11px] text-text-secondary mt-0.5">
              Billed rental + arrangement fees
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-surface border border-border/70">
            <div className="flex items-center gap-2 text-xs text-text-secondary mb-1">
              <CreditCard className="w-3.5 h-3.5 text-primary" />
              <span>Verified Collected</span>
            </div>
            <p className="text-base font-bold text-emerald-700">
              {isLoading ? "..." : formatCurrency(financials.verifiedPaymentsCollected || 0)}
            </p>
            <p className="text-[11px] text-text-secondary mt-0.5">
              Actual cash, UPI & bank receipts
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-surface border border-border/70">
            <div className="flex items-center gap-2 text-xs text-text-secondary mb-1">
              <Wallet className="w-3.5 h-3.5 text-warning" />
              <span>Outstanding Balances</span>
            </div>
            <p className="text-base font-bold text-amber-700">
              {isLoading ? "..." : formatCurrency(financials.outstandingInvoiceBalances || 0)}
            </p>
            <p className="text-[11px] text-text-secondary mt-0.5">
              Unpaid invoice receivables
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-surface border border-border/70">
            <div className="flex items-center gap-2 text-xs text-text-secondary mb-1">
              <TrendingUp className="w-3.5 h-3.5 text-slate-600" />
              <span>Operating Expenses</span>
            </div>
            <p className="text-base font-bold text-text-primary">
              {isLoading ? "..." : formatCurrency(financials.monthlyOperatingExpenses || 0)}
            </p>
            <p className="text-[11px] text-text-secondary mt-0.5">
              Active non-voided expenses
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-surface border border-border/70">
            <div className="flex items-center gap-2 text-xs text-text-secondary mb-1">
              <ShieldAlert className="w-3.5 h-3.5 text-slate-600" />
              <span>Deposits Held</span>
            </div>
            <p className="text-base font-bold text-text-primary">
              {isLoading ? "..." : formatCurrency(financials.refundableDepositsHeld || 0)}
            </p>
            <p className="text-[11px] text-text-secondary mt-0.5">
              Liability (excluded from income)
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart
          data={monthlyTrends}
          year={selectedYear}
          isLoading={isLoading}
        />
        <BookingChart
          data={monthlyTrends}
          year={selectedYear}
          isLoading={isLoading}
        />
        <ProfitChart
          data={monthlyTrends}
          year={selectedYear}
          isLoading={isLoading}
        />
        <UtilizationChart
          utilizationData={utilization}
          isLoading={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <InventoryOverview
          equipment={equipment}
          quantities={quantities}
          maintenance={maintenanceStats}
          isLoading={isLoading}
        />

        <TopProducts
          products={productPerf?.mostRentedEquipment || []}
          isLoading={isLoading}
        />

        <UpcomingReturns
          upcomingReturns={activity?.upcomingReturns || []}
          overdueRentals={activity?.overdueRentals || []}
          isLoading={isLoading}
        />
      </div>

      <RecentBookings
        bookings={activity?.recentBookings || []}
        isLoading={isLoading}
        error={error}
        onRetry={() => fetchDashboardData({ silent: true })}
      />
    </div>
  );
};

export default Dashboard;
