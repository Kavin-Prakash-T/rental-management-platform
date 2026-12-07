import { AlertCircle, RefreshCw, X } from "lucide-react";
import Button from "../common/Button.jsx";

export const ChatError = ({ error, onRetry, onDismiss, isRetrying = false }) => {
  if (!error) return null;

  const titleByType = {
    auth: "Authentication Required",
    rate_limit: "Rate Limit Reached",
    quota: "AI Quota / Upstream Limit",
    validation: "Invalid Message",
    network: "Connection Error",
  };

  const title = titleByType[error.type] || "Unable to Generate Insight";

  return (
    <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-red-900">
      <div className="flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-danger">{title}</p>
          <p className="mt-0.5 text-red-800">{error.message}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        {error.failedPrompt && error.type !== "auth" && error.type !== "validation" && onRetry && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            icon={RefreshCw}
            isLoading={isRetrying}
            onClick={onRetry}
          >
            Retry
          </Button>
        )}

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss error"
            className="p-1 rounded-md text-red-700 hover:bg-red-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default ChatError;
