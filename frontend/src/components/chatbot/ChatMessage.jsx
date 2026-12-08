import ReactMarkdown from "react-markdown";
import { Bot, User, Database, AlertTriangle, HelpCircle } from "lucide-react";
import { formatDateTime } from "../../utils/formatDate.js";

const TOOL_LABELS = {
  get_profit_summary: "Profit Summary",
  compare_monthly_profit: "Monthly Profit Comparison",
  get_top_revenue_equipment: "Top Equipment Revenue",
  get_underutilized_equipment: "Fleet Utilization",
  get_expense_breakdown: "Expense Breakdown",
  get_outstanding_receivables: "Outstanding Receivables",
  get_dashboard_overview: "Dashboard Overview",
};

const safeHref = (href) => {
  if (!href || typeof href !== "string") return undefined;
  const trimmed = href.trim();
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("tel:") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  return undefined;
};

const markdownComponents = {
  h1: ({ children }) => (
    <h1 className="text-base font-bold text-text-primary mt-2 mb-1.5">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-sm font-bold text-text-primary mt-2.5 mb-1">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-sm font-semibold text-text-primary mt-2 mb-1">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="text-sm leading-relaxed mb-2 last:mb-0">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="list-disc list-inside space-y-1 text-sm mb-2 last:mb-0 pl-1">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal list-inside space-y-1 text-sm mb-2 last:mb-0 pl-1">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-text-primary">{children}</strong>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-primary pl-3 py-0.5 my-2 text-text-secondary italic">
      {children}
    </blockquote>
  ),
  code: ({ className, children }) => {
    const isBlock = Boolean(className);
    if (isBlock) {
      return (
        <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto my-2">
          <code>{children}</code>
        </pre>
      );
    }
    return (
      <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs font-mono">
        {children}
      </code>
    );
  },
  a: ({ href, children }) => {
    const verified = safeHref(href);
    if (!verified) return <span>{children}</span>;
    return (
      <a
        href={verified}
        target={verified.startsWith("http") ? "_blank" : undefined}
        rel="noopener noreferrer"
        className="text-primary underline hover:text-primary-hover"
      >
        {children}
      </a>
    );
  },
};

export const ChatMessage = ({ message }) => {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex items-start gap-3 ${
        isUser ? "flex-row-reverse" : "flex-row"
      }`}
    >
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
          isUser
            ? "bg-primary text-white"
            : "bg-icon-bg text-primary border border-emerald-200"
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      <div
        className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3 shadow-2xs ${
          isUser
            ? "bg-primary text-white rounded-tr-xs"
            : "bg-card border border-border text-text-primary rounded-tl-xs"
        }`}
      >
        {isUser ? (
          <p className="text-sm whitespace-pre-wrap leading-relaxed">
            {message.content}
          </p>
        ) : (
          <div className="space-y-2">
            <ReactMarkdown components={markdownComponents}>
              {message.content}
            </ReactMarkdown>

            {message.upstreamNotice && (
              <div className="mt-2 p-2 rounded-lg bg-amber-50 border border-amber-200 flex items-center gap-1.5 text-[11px] text-amber-800">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Returned raw analytics directly because LLM phrasing hit an upstream notice.
                </span>
              </div>
            )}
          </div>
        )}

        <div
          className={`flex flex-wrap items-center gap-2 mt-2 text-[11px] ${
            isUser ? "text-emerald-100 justify-end" : "text-text-secondary"
          }`}
        >
          <span>{formatDateTime(message.timestamp, "hh:mm a")}</span>

          {!isUser && message.toolUsed && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface border border-border text-[10px] font-medium text-text-primary">
              <Database className="w-3 h-3 text-primary" />
              {TOOL_LABELS[message.toolUsed] || message.toolUsed}
            </span>
          )}

          {!isUser && message.matchedFaq?.category && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-medium text-emerald-800">
              <HelpCircle className="w-3 h-3 text-primary" />
              FAQ: {message.matchedFaq.category}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
