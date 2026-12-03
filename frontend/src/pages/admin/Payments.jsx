import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Plus,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import Select from "../../components/common/Select.jsx";
import Modal from "../../components/common/Modal.jsx";
import Textarea from "../../components/common/Textarea.jsx";
import PaymentSummary from "../../components/payments/PaymentSummary.jsx";
import PaymentTable from "../../components/payments/PaymentTable.jsx";
import PaymentForm from "../../components/payments/PaymentForm.jsx";
import RefundModal from "../../components/payments/RefundModal.jsx";
import paymentService from "../../services/paymentService.js";
import bookingService from "../../services/bookingService.js";
import dashboardService from "../../services/dashboardService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "verified", label: "Verified" },
  { value: "refunded", label: "Refunded" },
  { value: "reversed", label: "Reversed" },
];

export const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [bookings, setBookings] = useState([]);
  const [summaryStats, setSummaryStats] = useState({
    totalPayable: 0,
    amountCollected: 0,
    outstandingBalance: 0,
    refundableDeposit: 0,
    paymentCount: 0,
  });
  const [summaryLoading, setSummaryLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState("");
  const [purposeFilter, setPurposeFilter] = useState("");
  const [sortValue, setSortValue] = useState("createdAt:desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [refundTarget, setRefundTarget] = useState(null);

  const [reverseTarget, setReverseTarget] = useState(null);
  const [reverseReason, setReverseReason] = useState("");
  const [isReversing, setIsReversing] = useState(false);

  const fetchPaymentsAndSummary = useCallback(async () => {
    setIsLoading(true);
    setSummaryLoading(true);
    setError(null);
    const [sortBy, sortOrder] = sortValue.split(":");

    try {
      const [payRes, dashRes] = await Promise.all([
        paymentService.getPayments({
          search,
          status: statusFilter,
          paymentMethod: methodFilter,
          purpose: purposeFilter,
          page,
          limit,
          sortBy,
          sortOrder,
        }),
        dashboardService.getSummary().catch(() => null),
      ]);

      const fetchedList = payRes.data?.payments || [];
      const pag = payRes.data?.pagination || {
        page,
        limit,
        total: 0,
        totalPages: 1,
      };
      setPayments(fetchedList);
      setPagination(pag);

      const financials = dashRes?.data?.financials || {};
      const invoicedTotal =
        (financials.invoicedRentalRevenue || 0) +
        (financials.transportArrangementFees || 0);
      const collectedTotal = financials.totalCashCollected || 0;
      const outstandingTotal = financials.outstandingBalances || 0;
      const depositsHeld = financials.refundableDepositsLiability || 0;

      setSummaryStats({
        totalPayable: invoicedTotal || collectedTotal + outstandingTotal,
        amountCollected: collectedTotal,
        outstandingBalance: outstandingTotal,
        refundableDeposit: depositsHeld,
        paymentCount: pag.total || fetchedList.length,
      });
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load payment records."));
    } finally {
      setIsLoading(false);
      setSummaryLoading(false);
    }
  }, [
    search,
    statusFilter,
    methodFilter,
    purposeFilter,
    sortValue,
    page,
    limit,
  ]);

  useEffect(() => {
    let isMounted = true;
    const [sortBy, sortOrder] = sortValue.split(":");

    Promise.all([
      paymentService.getPayments({
        search,
        status: statusFilter,
        paymentMethod: methodFilter,
        purpose: purposeFilter,
        page,
        limit,
        sortBy,
        sortOrder,
      }),
      dashboardService.getSummary().catch(() => null),
    ])
      .then(([payRes, dashRes]) => {
        if (!isMounted) return;
        setError(null);
        const fetchedList = payRes.data?.payments || [];
        const pag = payRes.data?.pagination || {
          page,
          limit,
          total: 0,
          totalPages: 1,
        };
        setPayments(fetchedList);
        setPagination(pag);

        const financials = dashRes?.data?.financials || {};
        const invoicedTotal =
          (financials.invoicedRentalRevenue || 0) +
          (financials.transportArrangementFees || 0);
        const collectedTotal = financials.totalCashCollected || 0;
        const outstandingTotal = financials.outstandingBalances || 0;
        const depositsHeld = financials.refundableDepositsLiability || 0;

        setSummaryStats({
          totalPayable: invoicedTotal || collectedTotal + outstandingTotal,
          amountCollected: collectedTotal,
          outstandingBalance: outstandingTotal,
          refundableDeposit: depositsHeld,
          paymentCount: pag.total || fetchedList.length,
        });
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load payment records."));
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
    methodFilter,
    purposeFilter,
    sortValue,
    page,
    limit,
  ]);

  useEffect(() => {
    let isMounted = true;
    bookingService
      .getBookings({ limit: 100, sortBy: "createdAt", sortOrder: "desc" })
      .then((res) => {
        if (!isMounted) return;
        setBookings(res.data?.bookings || []);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const handleReverseSubmit = async (e) => {
    e.preventDefault();
    if (!reverseTarget || isReversing) return;

    setIsReversing(true);
    try {
      const res = await paymentService.reversePayment(reverseTarget._id, {
        ...(reverseReason.trim() ? { reason: reverseReason.trim() } : {}),
      });
      toast.success(res.message || "Payment reversed and invoice balance updated.");
      setReverseTarget(null);
      setReverseReason("");
      await fetchPaymentsAndSummary();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to reverse payment."));
    } finally {
      setIsReversing(false);
    }
  };

  const hasFilters = useMemo(
    () =>
      Boolean(search) ||
      Boolean(statusFilter) ||
      Boolean(methodFilter) ||
      Boolean(purposeFilter) ||
      sortValue !== "createdAt:desc",
    [search, statusFilter, methodFilter, purposeFilter, sortValue]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manual Payment Ledger"
        subtitle="Record verified cash, UPI & bank receipts, process security deposit refunds, and manage payment reversals"
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={async () => {
                await fetchPaymentsAndSummary();
                toast.success("Payments refreshed");
              }}
            >
              Refresh
            </Button>

            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => setFormOpen(true)}
            >
              Record Payment
            </Button>
          </>
        }
      />

      <PaymentSummary
        totalPayable={summaryStats.totalPayable}
        amountCollected={summaryStats.amountCollected}
        outstandingBalance={summaryStats.outstandingBalance}
        refundableDeposit={summaryStats.refundableDeposit}
        paymentCount={summaryStats.paymentCount}
        isLoading={summaryLoading}
      />

      <div className="bg-card p-4 rounded-xl border border-border shadow-2xs space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search payment #, transaction ref or notes..."
            containerClassName="w-full xl:max-w-sm"
          />

          <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1 border border-border self-start xl:self-auto">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === tab.value
                    ? "bg-card text-text-primary shadow-2xs"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-44">
              <Select
                placeholder="All Methods"
                options={[
                  { value: "cash", label: "Cash" },
                  { value: "upi", label: "UPI" },
                  { value: "bank_transfer", label: "Bank Transfer" },
                ]}
                value={methodFilter}
                onChange={(e) => {
                  setMethodFilter(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="w-44">
              <Select
                placeholder="All Purposes"
                options={[
                  { value: "rental", label: "Rental" },
                  { value: "advance", label: "Advance" },
                  { value: "deposit", label: "Deposit" },
                  { value: "refund", label: "Refund" },
                  { value: "reversal", label: "Reversal" },
                ]}
                value={purposeFilter}
                onChange={(e) => {
                  setPurposeFilter(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-1.5 text-xs">
              <span className="font-semibold text-text-secondary">Sort:</span>
              <select
                value={sortValue}
                onChange={(e) => {
                  setSortValue(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort payments"
                className="bg-transparent text-text-primary font-medium focus:outline-none cursor-pointer"
              >
                <option value="createdAt:desc">Newest First</option>
                <option value="createdAt:asc">Oldest First</option>
                <option value="paymentDate:desc">Payment Date (Latest)</option>
                <option value="amount:desc">Amount (High–Low)</option>
                <option value="amount:asc">Amount (Low–High)</option>
              </select>
            </div>

            {hasFilters && (
              <Button
                variant="secondary"
                size="sm"
                icon={RotateCcw}
                onClick={() => {
                  setSearch("");
                  setStatusFilter("");
                  setMethodFilter("");
                  setPurposeFilter("");
                  setSortValue("createdAt:desc");
                  setPage(1);
                }}
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      </div>

      <PaymentTable
        payments={payments}
        pagination={pagination}
        isLoading={isLoading}
        error={error}
        onRetry={fetchPaymentsAndSummary}
        onPageChange={(newPage) => setPage(newPage)}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
        onRefundDeposit={(p) => setRefundTarget(p)}
        onReversePayment={(p) => {
          setReverseReason("");
          setReverseTarget(p);
        }}
        onRecordNew={() => setFormOpen(true)}
      />

      <PaymentForm
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        bookings={bookings}
        onSuccess={async (res) => {
          toast.success(
            res.message ||
              `Payment ${res.data?.paymentNumber || ""} recorded successfully.`
          );
          await fetchPaymentsAndSummary();
        }}
      />

      <RefundModal
        isOpen={Boolean(refundTarget)}
        onClose={() => setRefundTarget(null)}
        payment={refundTarget}
        onSuccess={async (res) => {
          toast.success(
            res.message || "Security deposit refunded successfully."
          );
          await fetchPaymentsAndSummary();
        }}
      />

      <Modal
        isOpen={Boolean(reverseTarget)}
        onClose={() => setReverseTarget(null)}
        title="Confirm Payment Reversal"
        description="Reversing a payment voids the receipt and restores the amount onto any linked invoice balance."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleReverseSubmit} className="space-y-4">
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900">
            Reverse payment{" "}
            <strong className="font-mono">{reverseTarget?.paymentNumber}</strong>{" "}
            for{" "}
            <strong>{formatCurrency(reverseTarget?.amount || 0)}</strong>? This action cannot be undone.
          </div>

          <Textarea
            label="Reversal Reason"
            rows={3}
            value={reverseReason}
            onChange={(e) => setReverseReason(e.target.value)}
            placeholder="Incorrect amount entered, bounced transfer, duplicate entry..."
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setReverseTarget(null)}
              disabled={isReversing}
            >
              Keep Payment
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              isLoading={isReversing}
              disabled={isReversing}
            >
              Confirm Reversal
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Payments;
