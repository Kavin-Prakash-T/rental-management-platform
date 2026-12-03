import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { QrCode, RefreshCw, AlertCircle, CheckCircle2, Settings } from "lucide-react";
import Button from "../common/Button.jsx";
import Skeleton from "../common/Skeleton.jsx";
import invoiceService from "../../services/invoiceService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

export const PaymentQRCode = ({ invoice }) => {
  const invoiceId = invoice?._id;
  const isPaid = invoice?.status === "paid" || invoice?.pricing?.outstandingBalance === 0;
  const isCancelled = invoice?.status === "cancelled";

  const [qrData, setQrData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadQr = useCallback(async () => {
    if (!invoiceId || isCancelled) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await invoiceService.getInvoiceQr(invoiceId);
      setQrData(res.data || null);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to generate UPI QR code."));
    } finally {
      setIsLoading(false);
    }
  }, [invoiceId, isCancelled]);

  useEffect(() => {
    if (!invoiceId || isCancelled) return;
    let isMounted = true;

    invoiceService
      .getInvoiceQr(invoiceId)
      .then((res) => {
        if (!isMounted) return;
        setError(null);
        setQrData(res.data || null);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Unable to generate UPI QR code."));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [invoiceId, isCancelled, invoice?.pricing?.outstandingBalance]);

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs p-6 space-y-4">
      <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <QrCode className="w-4 h-4 text-primary" />
          <h3 className="text-base font-semibold text-text-primary">
            UPI Payment QR
          </h3>
        </div>

        {!isCancelled && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            icon={RefreshCw}
            onClick={loadQr}
            disabled={isLoading}
          >
            Refresh
          </Button>
        )}
      </div>

      {isCancelled ? (
        <div className="p-4 rounded-lg bg-slate-50 border border-border text-xs text-text-secondary text-center">
          QR payment collection is disabled because this invoice is cancelled.
        </div>
      ) : isPaid ? (
        <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Invoice Paid in Full</p>
            <p className="mt-0.5">
              Outstanding balance is {formatCurrency(0)}. Record refunds or adjustments in Payments.
            </p>
          </div>
        </div>
      ) : isLoading ? (
        <div className="flex flex-col items-center py-4 space-y-3">
          <Skeleton height="h-44" width="w-44" />
          <Skeleton height="h-4" width="w-36" />
        </div>
      ) : error ? (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
          {error.toLowerCase().includes("upi") && (
            <Link
              to="/admin/settings"
              className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
            >
              <Settings className="w-3.5 h-3.5" />
              Configure UPI ID in Business Settings
            </Link>
          )}
        </div>
      ) : qrData ? (
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="p-3 bg-white rounded-xl border border-border shadow-2xs">
            <img
              src={qrData.qrCodeDataUrl}
              alt={`UPI QR code for ${qrData.invoiceNumber}`}
              className="w-48 h-48 object-contain"
            />
          </div>

          <div className="space-y-1 text-xs">
            <p className="text-text-secondary">
              Payable Amount:{" "}
              <strong className="text-sm text-text-primary">
                {formatCurrency(qrData.payableAmountPaise || 0)}
              </strong>
            </p>
            <p className="text-text-secondary">
              UPI ID: <strong className="font-mono text-text-primary">{qrData.upiId}</strong>
            </p>
            <p className="text-[11px] text-text-secondary">
              Payee: {qrData.displayName}
            </p>
          </div>

          <p className="text-[11px] text-text-secondary bg-surface border border-border rounded-lg p-2.5 leading-relaxed">
            Scan with any UPI app. Payments collected via UPI must be verified manually under Payments.
          </p>
        </div>
      ) : null}
    </div>
  );
};

export default PaymentQRCode;
