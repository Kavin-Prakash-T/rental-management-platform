import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import ReportFilters from "../../components/reports/ReportFilters.jsx";
import ProfitReport from "../../components/reports/ProfitReport.jsx";
import RevenueReport from "../../components/reports/RevenueReport.jsx";
import ExpenseReport from "../../components/reports/ExpenseReport.jsx";
import ProductPerformance from "../../components/reports/ProductPerformance.jsx";
import UtilizationReport from "../../components/reports/UtilizationReport.jsx";
import OutstandingPayments from "../../components/reports/OutstandingPayments.jsx";
import MaintenanceReport from "../../components/reports/MaintenanceReport.jsx";
import reportService from "../../services/reportService.js";
import { downloadBlobFile } from "../../utils/downloadFile.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const REPORT_TABS = [
  { id: "profit", label: "Profit & Overview", exportType: "profit" },
  { id: "revenue", label: "Revenue & Transport", exportType: "revenue" },
  { id: "expenses", label: "Expenses", exportType: "expenses" },
  { id: "products", label: "Equipment & Categories", exportType: "products" },
  { id: "utilization", label: "Utilization", exportType: "utilization" },
  { id: "outstanding", label: "Outstanding Payments", exportType: "outstanding" },
  { id: "maintenance", label: "Maintenance", exportType: "maintenance" },
];

export const Reports = () => {
  const [activeTab, setActiveTab] = useState("profit");
  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" });

  const [reports, setReports] = useState({
    profit: null,
    revenue: null,
    expenses: null,
    products: null,
    utilization: null,
    outstanding: null,
    maintenance: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exportingType, setExportingType] = useState(null);

  const buildFilterPayload = useCallback(() => {
    const f = {};
    if (dateRange.startDate) {
      f.startDate = new Date(`${dateRange.startDate}T00:00:00.000`).toISOString();
    }
    if (dateRange.endDate) {
      f.endDate = new Date(`${dateRange.endDate}T23:59:59.999`).toISOString();
    }
    return f;
  }, [dateRange.startDate, dateRange.endDate]);

  const fetchAllReports = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const f = buildFilterPayload();

    try {
      const [
        profitRes,
        revenueRes,
        expenseRes,
        productRes,
        utilRes,
        outRes,
        maintRes,
      ] = await Promise.all([
        reportService.getProfitReport(f),
        reportService.getRevenueReport(f),
        reportService.getExpenseReport(f),
        reportService.getProductReport({ ...f, limit: 15 }),
        reportService.getUtilizationReport(f),
        reportService.getOutstandingReport(f),
        reportService.getMaintenanceReport(f),
      ]);

      setReports({
        profit: profitRes.data || null,
        revenue: revenueRes.data || null,
        expenses: expenseRes.data || null,
        products: productRes.data || null,
        utilization: utilRes.data || null,
        outstanding: outRes.data || null,
        maintenance: maintRes.data || null,
      });
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to generate analytics reports."));
    } finally {
      setIsLoading(false);
    }
  }, [buildFilterPayload]);

  useEffect(() => {
    let isMounted = true;
    const f = buildFilterPayload();

    Promise.all([
      reportService.getProfitReport(f),
      reportService.getRevenueReport(f),
      reportService.getExpenseReport(f),
      reportService.getProductReport({ ...f, limit: 15 }),
      reportService.getUtilizationReport(f),
      reportService.getOutstandingReport(f),
      reportService.getMaintenanceReport(f),
    ])
      .then(
        ([
          profitRes,
          revenueRes,
          expenseRes,
          productRes,
          utilRes,
          outRes,
          maintRes,
        ]) => {
          if (!isMounted) return;
          setError(null);
          setReports({
            profit: profitRes.data || null,
            revenue: revenueRes.data || null,
            expenses: expenseRes.data || null,
            products: productRes.data || null,
            utilization: utilRes.data || null,
            outstanding: outRes.data || null,
            maintenance: maintRes.data || null,
          });
        }
      )
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to generate analytics reports."));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [buildFilterPayload]);

  const handleExportCsv = async (type) => {
    setExportingType(type);
    try {
      const f = buildFilterPayload();
      const blob = await reportService.exportReportCsv(type, f);
      const stamp = new Date().toISOString().slice(0, 10);
      downloadBlobFile(blob, `RentSphere-${type}-report-${stamp}.csv`);
      toast.success(`Exported ${type} CSV report`);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to export CSV report."));
    } finally {
      setExportingType(null);
    }
  };

  const currentTabConfig =
    REPORT_TABS.find((t) => t.id === activeTab) || REPORT_TABS[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Analytics & Reports"
        subtitle="Inspect revenue, operating expenses, profit trends, fleet utilization, receivables, and export CSV ledgers"
      />

      <ReportFilters
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onRefresh={fetchAllReports}
        onExportCsv={handleExportCsv}
        exportType={currentTabConfig.exportType}
        isExporting={exportingType === currentTabConfig.exportType}
        isRefreshing={isLoading}
      />

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1.5 border border-border">
        {REPORT_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? "bg-card text-primary shadow-2xs border border-border/60"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error ? (
        <ErrorState
          title="Unable to load business reports"
          message={error}
          onRetry={fetchAllReports}
        />
      ) : (
        <>
          {activeTab === "profit" && (
            <ProfitReport data={reports.profit} isLoading={isLoading} />
          )}

          {activeTab === "revenue" && (
            <RevenueReport
              data={reports.revenue}
              isLoading={isLoading}
              onExportCsv={handleExportCsv}
              exportingType={exportingType}
            />
          )}

          {activeTab === "expenses" && (
            <ExpenseReport data={reports.expenses} isLoading={isLoading} />
          )}

          {activeTab === "products" && (
            <ProductPerformance data={reports.products} isLoading={isLoading} />
          )}

          {activeTab === "utilization" && (
            <UtilizationReport
              data={reports.utilization}
              isLoading={isLoading}
            />
          )}

          {activeTab === "outstanding" && (
            <OutstandingPayments
              data={reports.outstanding}
              isLoading={isLoading}
            />
          )}

          {activeTab === "maintenance" && (
            <MaintenanceReport
              data={reports.maintenance}
              isLoading={isLoading}
            />
          )}
        </>
      )}
    </div>
  );
};

export default Reports;
