import { useState } from "react";
import { RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../common/Button.jsx";
import notificationService from "../../services/notificationService.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

export const RetryEmailButton = ({
  logId,
  status,
  onSuccess,
  size = "xs",
  disabled = false,
  label = "Retry Email",
}) => {
  const [isRetrying, setIsRetrying] = useState(false);

  if (!logId || status !== "failed") {
    return null;
  }

  const handleRetry = async () => {
    if (isRetrying || disabled) return;
    setIsRetrying(true);
    try {
      const res = await notificationService.retryNotification(logId);
      const outcome = res?.data;

      if (outcome?.success === false) {
        toast.error(
          outcome.error ||
            outcome.reason ||
            outcome.log?.errorDetails ||
            "Email delivery retry failed."
        );
      } else if (outcome?.skipped) {
        toast(outcome.reason || "Notification already sent for this event.");
      } else {
        toast.success("Customer email sent successfully.");
      }

      if (onSuccess) {
        await onSuccess(outcome);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to retry email delivery."));
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      icon={RefreshCw}
      isLoading={isRetrying}
      disabled={disabled}
      onClick={handleRetry}
    >
      {label}
    </Button>
  );
};

export default RetryEmailButton;
