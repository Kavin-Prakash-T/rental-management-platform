import { useState, useEffect, useCallback, useMemo } from "react";
import { Plus, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import Textarea from "../../components/common/Textarea.jsx";
import ExpenseSummary from "../../components/expenses/ExpenseSummary.jsx";
import ExpenseFilters from "../../components/expenses/ExpenseFilters.jsx";
import ExpenseTable from "../../components/expenses/ExpenseTable.jsx";
import ExpenseForm from "../../components/expenses/ExpenseForm.jsx";
import expenseService from "../../services/expenseService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const getCurrentMonthRange = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  return {
    startDate: start.toISOString(),
    endDate: end.toISOString(),
  };
};

export const Expenses = () => {
  const monthRange = useMemo(() => getCurrentMonthRange(), []);

  const [expenses, setExpenses] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [monthlySummary, setMonthlySummary] = useState(null);
  const [filteredSummary, setFilteredSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("active");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState("");
  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" });
  const [sortValue, setSortValue] = useState("date:desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  const [voidTarget, setVoidTarget] = useState(null);
  const [voidReason, setVoidReason] = useState("");
  const [voidError, setVoidError] = useState("");
  const [isVoiding, setIsVoiding] = useState(false);

  const fetchExpensesAndSummaries = useCallback(async () => {
    setIsLoading(true);
    setSummaryLoading(true);
    setError(null);
    const [sortBy, sortOrder] = sortValue.split(":");

    try {
      const [listRes, monthRes, filtRes] = await Promise.all([
        expenseService.getExpenses({
          search,
          status: statusFilter,
          category: categoryFilter,
          paymentMethod: methodFilter,
          startDate: dateRange.startDate || undefined,
          endDate: dateRange.endDate || undefined,
          page,
          limit,
          sortBy,
          sortOrder,
        }),
        expenseService.getExpenseSummary({
          startDate: monthRange.startDate,
          endDate: monthRange.endDate,
        }),
        expenseService.getExpenseSummary({
          category: categoryFilter || undefined,
          startDate: dateRange.startDate || undefined,
          endDate: dateRange.endDate || undefined,
        }),
      ]);

      setExpenses(listRes.data?.expenses || []);
      setPagination(
        listRes.data?.pagination || {
          page,
          limit,
          total: 0,
          totalPages: 1,
        }
      );
      setMonthlySummary(monthRes.data || null);
      setFilteredSummary(filtRes.data || null);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load expenses."));
    } finally {
      setIsLoading(false);
      setSummaryLoading(false);
    }
  }, [
    search,
    statusFilter,
    categoryFilter,
    methodFilter,
    dateRange.startDate,
    dateRange.endDate,
    sortValue,
    page,
    limit,
    monthRange.startDate,
    monthRange.endDate,
  ]);

  useEffect(() => {
    let isMounted = true;
    const [sortBy, sortOrder] = sortValue.split(":");

    Promise.all([
      expenseService.getExpenses({
        search,
        status: statusFilter,
        category: categoryFilter,
        paymentMethod: methodFilter,
        startDate: dateRange.startDate || undefined,
        endDate: dateRange.endDate || undefined,
        page,
        limit,
        sortBy,
        sortOrder,
      }),
      expenseService.getExpenseSummary({
        startDate: monthRange.startDate,
        endDate: monthRange.endDate,
      }),
      expenseService.getExpenseSummary({
        category: categoryFilter || undefined,
        startDate: dateRange.startDate || undefined,
        endDate: dateRange.endDate || undefined,
      }),
    ])
      .then(([listRes, monthRes, filtRes]) => {
        if (!isMounted) return;
        setError(null);
        setExpenses(listRes.data?.expenses || []);
        setPagination(
          listRes.data?.pagination || {
            page,
            limit,
            total: 0,
            totalPages: 1,
          }
        );
        setMonthlySummary(monthRes.data || null);
        setFilteredSummary(filtRes.data || null);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load expenses."));
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
          setSummaryLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [
    search,
    statusFilter,
    categoryFilter,
    methodFilter,
    dateRange.startDate,
    dateRange.endDate,
    sortValue,
    page,
    limit,
    monthRange.startDate,
    monthRange.endDate,
  ]);

  const handleVoidSubmit = async (e) => {
    e.preventDefault();
    if (!voidTarget || isVoiding) return;

    const trimmed = voidReason.trim();
    if (trimmed.length < 3) {
      setVoidError("Void reason must be at least 3 characters.");
      return;
    }

    setVoidError("");
    setIsVoiding(true);
    try {
      const res = await expenseService.voidExpense(voidTarget._id, trimmed);
      toast.success(res.message || "Expense safely voided.");
      setVoidTarget(null);
      setVoidReason("");
      await fetchExpensesAndSummaries();
    } catch (err) {
      setVoidError(extractErrorMessage(err, "Failed to void expense."));
    } finally {
      setIsVoiding(false);
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("active");
    setCategoryFilter("");
    setMethodFilter("");
    setDateRange({ startDate: "", endDate: "" });
    setSortValue("date:desc");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Expenses"
        subtitle="Track shop rent, salaries, utilities, fuel, and equipment purchases with backend-verified monthly totals"
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={async () => {
                await fetchExpensesAndSummaries();
                toast.success("Expenses refreshed");
              }}
            >
              Refresh
            </Button>

            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => {
                setEditingExpense(null);
                setFormOpen(true);
              }}
            >
              Record Expense
            </Button>
          </>
        }
      />

      <ExpenseSummary
        monthlySummary={monthlySummary}
        filteredSummary={filteredSummary}
        hasDateOrCategoryFilter={
          Boolean(categoryFilter) ||
          Boolean(dateRange.startDate) ||
          Boolean(dateRange.endDate)
        }
        isLoading={summaryLoading}
      />

      <ExpenseFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        statusFilter={statusFilter}
        onStatusChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        categoryFilter={categoryFilter}
        onCategoryChange={(val) => {
          setCategoryFilter(val);
          setPage(1);
        }}
        methodFilter={methodFilter}
        onMethodChange={(val) => {
          setMethodFilter(val);
          setPage(1);
        }}
        dateRange={dateRange}
        onDateRangeChange={(next) => {
          setDateRange(next);
          setPage(1);
        }}
        sortValue={sortValue}
        onSortChange={(val) => {
          setSortValue(val);
          setPage(1);
        }}
        onReset={handleResetFilters}
      />

      <ExpenseTable
        expenses={expenses}
        pagination={pagination}
        isLoading={isLoading}
        error={error}
        onRetry={fetchExpensesAndSummaries}
        onPageChange={(newPage) => setPage(newPage)}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
        onEdit={(exp) => {
          setEditingExpense(exp);
          setFormOpen(true);
        }}
        onVoid={(exp) => {
          setVoidReason("");
          setVoidError("");
          setVoidTarget(exp);
        }}
        onRecordNew={() => {
          setEditingExpense(null);
          setFormOpen(true);
        }}
      />

      <ExpenseForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingExpense(null);
        }}
        initialExpense={editingExpense}
        onSuccess={async (res, isEditing) => {
          toast.success(
            res.message ||
              (isEditing
                ? "Expense record updated."
                : "Expense recorded successfully.")
          );
          await fetchExpensesAndSummaries();
        }}
      />

      <Modal
        isOpen={Boolean(voidTarget)}
        onClose={() => setVoidTarget(null)}
        title="Void Operating Expense"
        description="Voiding preserves audit history while excluding the expense from monthly operating totals."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleVoidSubmit} className="space-y-4">
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900">
            Void expense{" "}
            <strong className="font-mono">{voidTarget?.expenseNumber}</strong> (
            <strong>{formatCurrency(voidTarget?.amount || 0)}</strong> —{" "}
            {voidTarget?.description})? Voided records cannot be edited afterward.
          </div>

          <Textarea
            label="Void Reason"
            required
            rows={3}
            value={voidReason}
            onChange={(e) => {
              setVoidReason(e.target.value);
              setVoidError("");
            }}
            error={voidError}
            placeholder="Duplicate bill entry, cancelled vendor purchase..."
            helperText="Required (minimum 3 characters)"
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setVoidTarget(null)}
              disabled={isVoiding}
            >
              Keep Active
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              isLoading={isVoiding}
              disabled={isVoiding}
            >
              Confirm Void
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Expenses;
