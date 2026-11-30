import { FolderOpen } from "lucide-react";
import Button from "./Button.jsx";

export const EmptyState = ({
  icon: Icon = FolderOpen,
  title = "No data found",
  description = "There are no records to display at this time.",
  actionLabel,
  onAction,
  className = "",
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 text-center bg-card rounded-xl border border-dashed border-border ${className}`}
    >
      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-text-secondary mb-3">
        <Icon className="w-6 h-6" />
      </div>

      <h4 className="text-sm font-semibold text-text-primary mb-1">
        {title}
      </h4>

      <p className="text-xs text-text-secondary max-w-sm mb-4 leading-relaxed">
        {description}
      </p>

      {actionLabel && onAction && (
        <Button size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
