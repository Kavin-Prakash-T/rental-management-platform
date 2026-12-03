import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Eye,
  Download,
  XCircle,
  User,
  Phone,
  Mail,
  Building2,
  Calendar,
  StickyNote,
} from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import Skeleton from "../../components/common/Skeleton.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import Modal from "../../components/common/Modal.jsx";
import Textarea from "../../components/common/Textarea.jsx";
import InvoiceSummary from "../../components/invoices/InvoiceSummary.jsx";
import PaymentQRCode from "../../components/invoices/PaymentQRCode.jsx";
import InvoicePreview from "../../components/invoices/InvoicePreview.jsx";
import invoiceService from "../../services/invoiceService.js";
import { downloadBlobFile } from "../../utils/downloadFile.js";
import { formatDate, formatDateTime } from "../../utils/formatDate.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const formatAddress = (addr) => {
  if (!addr) return "";
  return [addr.street, addr.city, addr.state, addr.pincode, addr.country]
    .filter(Boolean)
    .join(", ");
};

export const InvoiceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [invoice, setInvoice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchInvoice = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await invoiceService.getInvoiceById(id);
      setInvoice(res.data || null);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load invoice details."));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let isMounted = true;
    invoiceService
      .getInvoiceById(id)
      .then((res) => {
        if (!isMounted) return;
        setError(null);
        setInvoice(res.data || null);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load invoice details."));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleDownloadPdf = async () => {
    if (!invoice) return;
    setIsDownloading(true);
    try {
      const blob = await invoiceService.getInvoicePdfBlob(invoice._id);
      downloadBlobFile(blob, `Invoice-${invoice.invoiceNumber}.pdf`);
      toast.success(`Downloaded Invoice-${invoice.invoiceNumber}.pdf`);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to download PDF invoice."));
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    setIsCancelling(true);
    try {
      const res = await invoiceService.cancelInvoice(id, cancelReason);
      toast.success(res.message || "Invoice cancelled.");
      setCancelOpen(false);
      setCancelReason("");
      await fetchInvoice();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to cancel invoice."));
    } finally {
      setIsCancelling(false);
    }
  };

  const canCancel = invoice && invoice.status !== "cancelled";

  return (
    <div className="space-y-6">
      <PageHeader
        title={invoice ? `Invoice ${invoice.invoiceNumber}` : "Invoice Details"}
        subtitle={
          invoice
            ? `Issued on ${formatDate(invoice.createdAt)} · Tax invoice compiled from rental booking`
            : "Inspect itemized charges, deposit, payment balance, UPI QR code, and PDF bill"
        }
        badge={invoice && <StatusBadge status={invoice.status} />}
        breadcrumbs={
          <div className="flex items-center gap-1.5">
            <Link to="/admin/invoices" className="hover:text-text-primary transition-colors">
              Invoices
            </Link>
            <span>/</span>
            <span className="text-text-primary font-medium">
              {invoice?.invoiceNumber || "Details"}
            </span>
          </div>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={ArrowLeft}
              onClick={() => navigate("/admin/invoices")}
            >
              Back to Invoices
            </Button>

            {invoice && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  icon={Eye}
                  onClick={() => setPreviewOpen(true)}
                >
                  Preview PDF
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  icon={Download}
                  isLoading={isDownloading}
                  onClick={handleDownloadPdf}
                >
                  Download PDF
                </Button>
              </>
            )}

            {canCancel && (
              <Button
                variant="danger"
                size="sm"
                icon={XCircle}
                onClick={() => {
                  setCancelReason("");
                  setCancelOpen(true);
                }}
              >
                Cancel Invoice
              </Button>
            )}
          </>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-card p-6 rounded-xl border border-border space-y-4">
            <Skeleton count={7} height="h-10" />
          </div>
          <div className="bg-card p-6 rounded-xl border border-border space-y-4">
            <Skeleton count={5} height="h-12" />
          </div>
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load invoice details"
          message={error}
          onRetry={fetchInvoice}
        />
      ) : invoice ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-6">
            {/* Parties & Rental Period */}
            <div className="bg-card rounded-xl border border-border shadow-2xs p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1.5 text-xs">
                <p className="font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-primary" />
                  Billed To
                </p>
                <p className="text-sm font-bold text-text-primary">
                  {invoice.customer?.name}
                </p>
                {invoice.customer?.phone && (
                  <p className="text-text-secondary flex items-center gap-1.5">
                    <Phone className="w-3 h-3" />
                    {invoice.customer.phone}
                  </p>
                )}
                {invoice.customer?.email && (
                  <p className="text-text-secondary flex items-center gap-1.5">
                    <Mail className="w-3 h-3" />
                    {invoice.customer.email}
                  </p>
                )}
                {formatAddress(invoice.customer?.address) && (
                  <p className="text-text-secondary leading-relaxed pt-0.5">
                    {formatAddress(invoice.customer.address)}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 text-xs">
                <p className="font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-primary" />
                  Issuer Details
                </p>
                <p className="text-sm font-bold text-text-primary">
                  {invoice.businessDetails?.name || "RentSphere"}
                </p>
                {invoice.businessDetails?.gstin && (
                  <p className="text-text-secondary font-mono">
                    GSTIN: {invoice.businessDetails.gstin}
                  </p>
                )}
                {formatAddress(invoice.businessDetails?.address) && (
                  <p className="text-text-secondary leading-relaxed">
                    {formatAddress(invoice.businessDetails.address)}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 text-xs">
                <p className="font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                  Booking & Period
                </p>
                {invoice.booking ? (
                  <Link
                    to={`/admin/bookings/${invoice.booking._id || invoice.booking}`}
                    className="text-sm font-bold text-primary hover:underline block"
                  >
                    {invoice.booking.bookingNumber || "View Linked Booking"}
                  </Link>
                ) : null}
                <p className="text-text-primary">
                  <strong>Start:</strong> {formatDateTime(invoice.rentalPeriod?.startDate)}
                </p>
                <p className="text-text-primary">
                  <strong>End:</strong> {formatDateTime(invoice.rentalPeriod?.endDate)}
                </p>
                <p className="text-text-secondary capitalize">
                  {invoice.rentalPeriod?.duration || 1}{" "}
                  {invoice.rentalPeriod?.rentalType === "hourly" ? "hr(s)" : "day(s)"}
                </p>
              </div>
            </div>

            {invoice.status === "cancelled" && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-danger space-y-1">
                <p className="font-semibold">This invoice has been cancelled</p>
                <p className="text-red-700">
                  {invoice.cancellationReason
                    ? `Reason: ${invoice.cancellationReason}`
                    : "A replacement invoice can be generated from the linked booking."}
                </p>
              </div>
            )}

            <InvoiceSummary invoice={invoice} />
          </div>

          <div className="lg:col-span-1 space-y-6">
            <PaymentQRCode invoice={invoice} />

            <div className="bg-card rounded-xl border border-border shadow-2xs p-6 space-y-3 text-xs">
              <p className="font-semibold text-text-primary flex items-center gap-1.5">
                <StickyNote className="w-4 h-4 text-primary" />
                Invoice Notes & Actions
              </p>

              <p className="text-text-secondary leading-relaxed whitespace-pre-line">
                {invoice.notes || "No additional invoice notes."}
              </p>

              <div className="pt-3 border-t border-border space-y-2">
                {invoice.booking && (
                  <Link
                    to={`/admin/bookings/${invoice.booking._id || invoice.booking}`}
                    className="block text-center w-full py-2 px-3 rounded-lg border border-border font-medium text-text-primary hover:bg-slate-50 transition-colors"
                  >
                    View Linked Booking
                  </Link>
                )}

                <p className="text-[11px] text-text-secondary text-center">
                  Invoice email notifications are dispatched automatically upon generation when email SMTP is configured.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <InvoicePreview
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        invoiceId={invoice?._id}
        invoiceNumber={invoice?.invoiceNumber || ""}
      />

      <Modal
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel Tax Invoice"
        description="Cancelling voids this invoice so a revised invoice can be generated for the booking if needed."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCancelSubmit} className="space-y-4">
          <Textarea
            label="Cancellation Reason"
            rows={3}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Booking pricing adjusted, discount added..."
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setCancelOpen(false)}
              disabled={isCancelling}
            >
              Keep Invoice
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              isLoading={isCancelling}
            >
              Confirm Cancellation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default InvoiceDetails;
