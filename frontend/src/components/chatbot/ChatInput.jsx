import { useState } from "react";
import { Send } from "lucide-react";
import Button from "../common/Button.jsx";

export const ChatInput = ({
  onSend,
  disabled = false,
  maxLength = 1000,
  placeholder = "Ask about profit margins, top equipment, expenses, or overdue balances...",
  compact = false,
}) => {
  const [text, setText] = useState("");

  const trimmed = text.trim();
  const isOverLimit = trimmed.length > maxLength;
  const canSend = trimmed.length > 0 && !isOverLimit && !disabled;

  const submitCurrent = () => {
    if (!canSend) return;
    onSend(trimmed);
    setText("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitCurrent();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitCurrent();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`border-t border-border bg-card space-y-2 ${
        compact ? "p-3" : "p-4"
      }`}
    >
      <div className="flex items-end gap-2.5">
        <div className="flex-1 relative">
          <textarea
            rows={compact ? 1 : 2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={placeholder}
            aria-label="Chat message input"
            className={`w-full resize-none rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-secondary focus:bg-card focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 ${
              isOverLimit
                ? "border-danger focus:border-danger focus:ring-danger/20"
                : "border-border focus:border-primary focus:ring-primary/20"
            }`}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size={compact ? "sm" : "md"}
          icon={Send}
          disabled={!canSend}
          isLoading={disabled}
          className={compact ? "shrink-0 h-10 px-3" : "shrink-0 h-11 px-4"}
        >
          {compact ? "" : "Send"}
        </Button>
      </div>

      <div className="flex items-center justify-between text-[11px] text-text-secondary px-1">
        <span>
          <kbd className="px-1 py-0.5 rounded bg-slate-100 border border-border font-mono text-[10px]">
            Enter
          </kbd>{" "}
          to send ·{" "}
          <kbd className="px-1 py-0.5 rounded bg-slate-100 border border-border font-mono text-[10px]">
            Shift+Enter
          </kbd>{" "}
          new line
        </span>
        <span className={isOverLimit ? "text-danger font-semibold" : ""}>
          {text.length}/{maxLength}
        </span>
      </div>
    </form>
  );
};

export default ChatInput;
