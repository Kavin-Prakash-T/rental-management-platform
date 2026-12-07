import { Sparkles } from "lucide-react";

const SUGGESTED_QUESTIONS = [
  "How much profit did we make this month?",
  "Why did profit decrease compared with last month?",
  "Which equipment generates the most revenue?",
  "Which customers have outstanding payments?",
  "Which equipment is underutilized?",
  "How can we improve profitability?",
];

export const SuggestedQuestions = ({
  onSelect,
  disabled = false,
  compact = false,
}) => {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-text-secondary uppercase tracking-wider">
        <Sparkles className="w-3.5 h-3.5 text-primary" />
        <span>Suggested Business Questions</span>
      </div>

      <div
        className={
          compact
            ? "flex flex-wrap gap-2"
            : "grid grid-cols-1 sm:grid-cols-2 gap-2"
        }
      >
        {SUGGESTED_QUESTIONS.map((question) => (
          <button
            key={question}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(question)}
            className={`text-left rounded-xl border border-border bg-surface hover:bg-emerald-50/70 hover:border-emerald-300 text-xs font-medium text-text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
              compact ? "px-3 py-1.5" : "px-3.5 py-2.5"
            }`}
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SuggestedQuestions;
