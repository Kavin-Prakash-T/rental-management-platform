import { useEffect, useRef } from "react";
import { Bot, Minus, Trash2, X } from "lucide-react";
import { useChat } from "../../hooks/useChat.js";
import ChatMessage from "./ChatMessage.jsx";
import ChatInput from "./ChatInput.jsx";
import SuggestedQuestions from "./SuggestedQuestions.jsx";
import TypingIndicator from "./TypingIndicator.jsx";
import ChatError from "./ChatError.jsx";

const CUSTOMER_SUGGESTED_QUESTIONS = [
  "What equipment is available for rental?",
  "What are the rental charges?",
  "How do I book equipment?",
  "Is transportation available?",
  "What is the return policy?",
  "How can I contact the shop?",
];

export const FAQChatbot = ({
  businessName = "RentSphere Event Rentals",
  onMinimize,
  onClose,
}) => {
  const {
    messages,
    isLoading,
    error,
    sendMessage,
    retryLast,
    clearConversation,
    dismissError,
  } = useChat({ mode: "public", businessName });

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, error]);

  const hasUserMessages = messages.some((m) => m.role === "user");

  return (
    <div
      className="flex flex-col h-full bg-white rounded-2xl border border-emerald-200 shadow-2xl overflow-hidden"
      role="dialog"
      aria-label="RentSphere customer FAQ assistant"
    >
      {/* Emerald header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 bg-primary text-white shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold leading-tight truncate">
              RentSphere Assistant
            </h2>
            <p className="text-[11px] text-emerald-100 truncate">
              Equipment, rates &amp; booking FAQs
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {hasUserMessages && (
            <button
              type="button"
              onClick={clearConversation}
              disabled={isLoading}
              title="Clear conversation"
              aria-label="Clear conversation"
              className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/15 transition-colors disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          {onMinimize && (
            <button
              type="button"
              onClick={onMinimize}
              title="Minimize chat"
              aria-label="Minimize chat"
              className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/15 transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title="Close chat"
              aria-label="Close chat"
              className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/15 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable conversation history */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3 bg-slate-50/60">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}

        {!hasUserMessages && (
          <div className="pt-1">
            <SuggestedQuestions
              questions={CUSTOMER_SUGGESTED_QUESTIONS}
              title="Popular Questions"
              singleColumn
              onSelect={(q) => sendMessage(q)}
              disabled={isLoading}
            />
          </div>
        )}

        {isLoading && <TypingIndicator label="Finding answers..." />}

        <div ref={bottomRef} />
      </div>

      {/* Quick follow-up chips once conversation starts */}
      {hasUserMessages && (
        <div className="px-3 py-1.5 border-t border-border bg-white/95 shrink-0">
          <SuggestedQuestions
            questions={CUSTOMER_SUGGESTED_QUESTIONS}
            title="More questions"
            compact
            onSelect={(q) => sendMessage(q)}
            disabled={isLoading}
          />
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="px-3 pt-2 bg-white border-t border-border shrink-0">
          <ChatError
            error={error}
            onRetry={retryLast}
            onDismiss={dismissError}
            isRetrying={isLoading}
          />
        </div>
      )}

      {/* Input area */}
      <div className="p-3 border-t border-border bg-white shrink-0">
        <ChatInput
          compact
          maxLength={500}
          placeholder="Ask about equipment, rates, delivery..."
          onSend={(text) => sendMessage(text)}
          disabled={isLoading}
        />
      </div>
    </div>
  );
};

export default FAQChatbot;
