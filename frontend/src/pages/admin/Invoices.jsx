import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Receipt,
  RefreshCw,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import Select from "../../components/common/Select.jsx";
import Modal from "../../components/common/Modal.jsx";
import InvoiceTable from "../../components/invoices/InvoiceTable.jsx";
import invoiceService from "../../services/invoiceService.js";
import bookingService from "../../services/bookingService.js";
import { downloadBlobFile } from "../../utils/downloadFile.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "issued", label: "Issued" },
  { value: "partially_paid", label: "Partially Paid" },
  { value: "paid", label: "Paid" },
  { value: "cancelled", label: "Cancelled" },
];

export const Invoices = () => {
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortValue, setSortValue] = useState("createdAt:desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [downloadingId, setDownloadingId] = useState(null);

  // Generate invoice modal
  const [generateOpen, setGenerateOpen] = useState(false);
  const [eligibleBookings, setEligibleBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState("");

  const fetchInvoices = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const [sortBy, sortOrder] = sortValue.split(":");

    try {
      const res = await invoiceService.getInvoices({
        search,
        status: statusFilter,
        page,
        limit,
        sortBy,
        sortOrder,
      });

      setInvoices(res.data?.invoices || []);
      setPagination(
        res.data?.pagination || {
          page,
          limit,
          total: 0,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load invoices."));
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter, sortValue, page, limit]);

  useEffect(() => {
    let isMounted = true;
    const [sortBy, sortOrder] = sortValue.split(":");

    invoiceService
      .getInvoices({
        search,
        status: statusFilter,
        page,
        limit,
        sortBy,
        sortOrder,
      })
      .then((res) => {
        if (!isMounted) return;
        setError(null);
        setInvoices(res.data?.invoices || []);
        setPagination(
          res.data?.pagination || {
            page,
            limit,
            total: 0,
            totalPages: 1,
          }
        );
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load invoices."));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [search, statusFilter, sortValue, page, limit]);

  const handleOpenGenerateModal = async () => {
    setGenerateOpen(true);
    setSelectedBookingId("");
    setGenerateError("");
    setBookingsLoading(true);

    try {
      const res = await bookingService.getBookings({
        limit: 100,
        sortBy: "createdAt",
        sortOrder: "desc",
      });
      const valid = (res.data?.bookings || []).filter((b) =>
        ["confirmed", "issued", "completed"].includes(b.status)
      );
      setEligibleBookings(valid);
    } catch (err) {
      setGenerateError(
        extractErrorMessage(err, "Failed to load eligible bookings.")
      );
    } finally {
      setBookingsLoading(false);
    }
  };

  const handleGenerateInvoice = async (e) => {
    e.preventDefault();
    if (!selectedBookingId) {
      setGenerateError("Please select a booking to generate an invoice.");
      return;
    }

    setGenerateError("");
    setIsGenerating(true);

    try {
      const res = await invoiceService.generateInvoice(selectedBookingId);
      const created = res.data;
      toast.success(
        res.message || `Invoice ${created?.invoiceNumber} generated successfully.`
      );
      setGenerateOpen(false);
      if (created?._id) {
        navigate(`/admin/invoices/${created._id}`);
      } else {
        await fetchInvoices();
      }
    } catch (err) {
      setGenerateError(
        extractErrorMessage(err, "Failed to generate invoice for booking.")
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadPdf = async (invoice) => {
    setDownloadingId(invoice._id);
    try {
      const blob = await invoiceService.getInvoicePdfBlob(invoice._id);
      downloadBlobFile(blob, `Invoice-${invoice.invoiceNumber}.pdf`);
      toast.success(`Downloaded Invoice-${invoice.invoiceNumber}.pdf`);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to download PDF invoice."));
    } finally {
      setDownloadingId(null);
    }
  };

  const bookingOptions = useMemo(
    () =>
      eligibleBookings.map((b) => ({
        value: b._id,
        label: `${b.bookingNumber} — ${b.customer?.name || "Customer"} (${b.status.toUpperCase()}) · ${formatCurrency(
          b.totalAmount || 0
        )}`,
      })),
    [eligibleBookings]
  );

  const hasFilters =
    Boolean(search) ||
    Boolean(statusFilter) ||
    sortValue !== "createdAt:desc";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices & Billing"
        subtitle="Generate tax invoices from bookings, view itemized charges, preview PDF bills, and display UPI QR codes"
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={async () => {
                await fetchInvoices();
                toast.success("Invoices refreshed");
              }}
            >
              Refresh
            </Button>

            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={handleOpenGenerateModal}
            >
              Generate Invoice
            </Button>
          </>
        }
      />

      <div className="bg-card p-4 rounded-xl border border-border shadow-2xs space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by invoice number, customer name or phone..."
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
          <p className="text-xs text-text-secondary">
            Showing <strong className="text-text-primary">{pagination.total}</strong> invoice record(s)
          </p>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-1.5 text-xs">
              <span className="font-semibold text-text-secondary">Sort:</span>
              <select
                value={sortValue}
                onChange={(e) => {
                  setSortValue(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort invoices"
                className="bg-transparent text-text-primary font-medium focus:outline-none cursor-pointer"
              >
                <option value="createdAt:desc">Newest First</option>
                <option value="createdAt:asc">Oldest First</option>
                <option value="invoiceNumber:asc">Invoice No. (A–Z)</option>
                <option value="invoiceNumber:desc">Invoice No. (Z–A)</option>
                <option value="status:asc">Status</option>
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

      <InvoiceTable
        invoices={invoices}
        pagination={pagination}
        isLoading={isLoading}
        error={error}
        onRetry={fetchInvoices}
        onPageChange={(newPage) => setPage(newPage)}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
        onDownloadPdf={handleDownloadPdf}
        downloadingId={downloadingId}
        onGenerateNew={handleOpenGenerateModal}
      />

      <Modal
        isOpen={generateOpen}
        onClose={() => setGenerateOpen(false)}
        title="Generate Invoice from Booking"
        description="Only confirmed, issued, or completed bookings without an active invoice can generate a new tax invoice."
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleGenerateInvoice} className="space-y-4">
          {generateError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-danger">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{generateError}</span>
            </div>
          )}

          <Select
            label="Eligible Rental Booking"
            required
            placeholder={
              bookingsLoading
                ? "Loading eligible bookings..."
                : "Select confirmed, issued or completed booking..."
            }
            options={bookingOptions}
            value={selectedBookingId}
            disabled={bookingsLoading}
            onChange={(e) => {
              setSelectedBookingId(e.target.value);
              setGenerateError("");
            }}
            helperText="Authoritative pricing, GST, transport fees, deposits & verified payments are compiled automatically by the backend."
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setGenerateOpen(false)}
              disabled={isGenerating}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              icon={Receipt}
              isLoading={isGenerating}
              disabled={!selectedBookingId || bookingsLoading}
            >
              Generate Tax Invoice
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Invoices;
