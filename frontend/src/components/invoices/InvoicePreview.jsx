import { useState, useEffect, useCallback } from "react";
import { Download, AlertCircle, Loader2, RefreshCw } from "lucide-react";
import Modal from "../common/Modal.jsx";
import Button from "../common/Button.jsx";
import invoiceService from "../../services/invoiceService.js";
import { downloadBlobFile, revokeBlobUrl } from "../../utils/downloadFile.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const InvoicePreviewContent = ({ invoiceId, invoiceNumber, onClose }) => {
  const [pdfUrl, setPdfUrl] = useState(null);
  const [pdfBlob, setPdfBlob] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadPdf = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const blob = await invoiceService.getInvoicePdfBlob(invoiceId);
      const nextUrl = URL.createObjectURL(blob);
      setPdfBlob(blob);
      setPdfUrl((prev) => {
        revokeBlobUrl(prev);
        return nextUrl;
      });
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to render PDF invoice."));
    } finally {
      setIsLoading(false);
    }
  }, [invoiceId]);

  useEffect(() => {
    let isMounted = true;
    let localUrl = null;

    invoiceService
      .getInvoicePdfBlob(invoiceId)
      .then((blob) => {
        if (!isMounted) return;
        localUrl = URL.createObjectURL(blob);
        setPdfBlob(blob);
        setPdfUrl(localUrl);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to render PDF invoice."));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
      revokeBlobUrl(localUrl);
    };
  }, [invoiceId]);

  useEffect(() => {
    return () => {
      revokeBlobUrl(pdfUrl);
    };
  }, [pdfUrl]);

  return (
    <div className="space-y-4">
      {isLoading ? (
        <div className="h-[65vh] flex flex-col items-center justify-center bg-surface rounded-lg border border-border text-xs text-text-secondary gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span>Generating PDF preview from server...</span>
        </div>
      ) : error ? (
        <div className="p-6 rounded-lg bg-red-50 border border-red-200 text-xs text-danger flex flex-col items-center gap-3 text-center">
          <AlertCircle className="w-6 h-6" />
          <span>{error}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            icon={RefreshCw}
            onClick={loadPdf}
          >
            Retry PDF Load
          </Button>
        </div>
      ) : pdfUrl ? (
        <iframe
          src={pdfUrl}
          title={`Invoice ${invoiceNumber} PDF`}
          className="w-full h-[68vh] rounded-lg border border-border bg-white"
        />
      ) : null}

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
        <Button type="button" variant="secondary" size="sm" onClick={onClose}>
          Close
        </Button>

        {pdfBlob && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            icon={Download}
            onClick={() =>
              downloadBlobFile(pdfBlob, `Invoice-${invoiceNumber}.pdf`)
            }
          >
            Download PDF
          </Button>
        )}
      </div>
    </div>
  );
};

export const InvoicePreview = ({
  isOpen,
  onClose,
  invoiceId,
  invoiceNumber = "",
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`PDF Invoice Preview — ${invoiceNumber}`}
      description="Server-generated PDF document with itemized charges and UPI QR payment slip."
      maxWidth="max-w-4xl"
    >
      {isOpen && invoiceId && (
        <InvoicePreviewContent
          key={invoiceId}
          invoiceId={invoiceId}
          invoiceNumber={invoiceNumber}
          onClose={onClose}
        />
      )}
    </Modal>
  );
};

export default InvoicePreview;
