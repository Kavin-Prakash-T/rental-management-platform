import { AlertCircle, RefreshCw } from "lucide-react";
import Button from "./Button.jsx";

export const ErrorState = ({
  title = "Something went wrong",
  message = "Failed to load data. Please check your network and try again.",
  onRetry,
  className = "",
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 text-center bg-card rounded-xl border border-red-200 ${className}`}
    >
      <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-danger mb-3">
        <AlertCircle className="w-6 h-6" />
      </div>

      <h4 className="text-sm font-semibold text-text-primary mb-1">
        {title}
      </h4>

      <p className="text-xs text-text-secondary max-w-sm mb-4 leading-relaxed">
        {message}
      </p>

      {onRetry && (
        <Button
          size="sm"
          variant="outline"
          icon={RefreshCw}
          onClick={onRetry}
        >
          Try Again
        </Button>
      )}
    </div>
  );
};

export default ErrorState;
