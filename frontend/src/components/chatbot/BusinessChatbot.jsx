import { useEffect, useRef } from "react";
import { Bot, Trash2, ShieldCheck } from "lucide-react";
import Button from "../common/Button.jsx";
import ChatMessage from "./ChatMessage.jsx";
import ChatInput from "./ChatInput.jsx";
import SuggestedQuestions from "./SuggestedQuestions.jsx";
import TypingIndicator from "./TypingIndicator.jsx";
import ChatError from "./ChatError.jsx";
import useChat from "../../hooks/useChat.js";

export const BusinessChatbot = () => {
  const {
    messages,
    isLoading,
    error,
    sendMessage,
    retryLast,
    clearConversation,
    dismissError,
  } = useChat();

  const bottomAnchorRef = useRef(null);

  useEffect(() => {
    bottomAnchorRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, error]);

  const isFreshConversation = messages.length <= 1;

  return (
    <div className="bg-card rounded-2xl border border-border shadow-2xs flex flex-col h-[calc(100vh-13.5rem)] min-h-[540px] overflow-hidden">
      {/* Assistant Header */}
      <div className="px-5 py-3.5 border-b border-border bg-slate-50/75 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-icon-bg text-primary border border-emerald-200 flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-text-primary">
              RentSphere Executive AI Advisor
            </h2>
            <p className="text-[11px] text-text-secondary inline-flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-primary" />
              Read-only database analytics · Last 6 messages retained in context
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          icon={Trash2}
          disabled={isLoading || isFreshConversation}
          onClick={clearConversation}
        >
          Clear Conversation
        </Button>
      </div>

      {/* Scrollable Message Thread */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-surface/50">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}

        {isFreshConversation && !isLoading && (
          <div className="pt-2">
            <SuggestedQuestions
              onSelect={(q) => sendMessage(q)}
              disabled={isLoading}
            />
          </div>
        )}

        {isLoading && <TypingIndicator />}

        {error && (
          <ChatError
            error={error}
            onRetry={retryLast}
            onDismiss={dismissError}
            isRetrying={isLoading}
          />
        )}

        <div ref={bottomAnchorRef} />
      </div>

      {/* Quick Prompts Bar when conversation is active */}
      {!isFreshConversation && (
        <div className="px-4 py-2.5 border-t border-border bg-slate-50/60 overflow-x-auto">
          <SuggestedQuestions
            compact
            onSelect={(q) => sendMessage(q)}
            disabled={isLoading}
          />
        </div>
      )}

      {/* Input Area */}
      <ChatInput onSend={(text) => sendMessage(text)} disabled={isLoading} />
    </div>
  );
};

export default BusinessChatbot;
