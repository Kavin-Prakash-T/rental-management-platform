import { Bot } from "lucide-react";

export const TypingIndicator = ({
  label = "Querying verified business analytics...",
}) => {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-lg bg-icon-bg text-primary border border-emerald-200 flex items-center justify-center shrink-0">
        <Bot className="w-4 h-4" />
      </div>

      <div className="bg-card border border-border rounded-2xl rounded-tl-xs px-4 py-3 shadow-2xs flex items-center gap-2.5">
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
          <span className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
          <span className="w-2 h-2 rounded-full bg-primary animate-bounce" />
        </div>
        <span className="text-xs text-text-secondary font-medium">
          {label}
        </span>
      </div>
    </div>
  );
};

export default TypingIndicator;
