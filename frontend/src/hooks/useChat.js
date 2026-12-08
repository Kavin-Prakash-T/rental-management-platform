import { useState, useCallback, useRef } from "react";
import aiService, { sanitizeChatHistory } from "../services/aiService.js";
import { extractErrorMessage } from "../utils/errorHandler.js";

const buildWelcomeMessage = (mode = "admin", businessName = "RentSphere Event Rentals") => {
  if (mode === "public") {
    return {
      id: "welcome-public",
      role: "assistant",
      isWelcome: true,
      timestamp: new Date().toISOString(),
      content: [
        `Hello! Welcome to **${businessName}**.`,
        "",
        "I can help answer questions about our rental equipment, daily and hourly rates, transportation options, booking steps, and store policies.",
      ].join("\n"),
    };
  }

  return {
    id: "welcome-msg",
    role: "assistant",
    isWelcome: true,
    timestamp: new Date().toISOString(),
    content: [
      "### Welcome to RentSphere Executive Business Insights",
      "",
      "I am your read-only business analytics advisor powered by live RentSphere database metrics. Ask about:",
      "- **Monthly profit & margin comparisons** (Accrual vs. Cash basis)",
      "- **Top revenue equipment** & **underutilized fleet capacity**",
      "- **Operating expenses** by category & **outstanding customer receivables**",
    ].join("\n"),
  };
};

const classifyChatError = (err, fallbackData = null, maxLength = 1000) => {
  if (fallbackData?.source === "fallback") {
    const lower = String(fallbackData.error || "").toLowerCase();
    if (lower.includes("quota") || lower.includes("rate") || lower.includes("429")) {
      return {
        type: "quota",
        message:
          fallbackData.message ||
          "Assistant quota or rate limit was reached upstream. Please wait a moment and retry.",
      };
    }
    return {
      type: "upstream",
      message:
        fallbackData.message ||
        "AI assistant could not complete this request right now. Please try again or contact our shop directly.",
    };
  }

  const status = err?.response?.status;
  const serverMsg = extractErrorMessage(err, "");

  if (status === 401 || status === 403) {
    return {
      type: "auth",
      message:
        serverMsg ||
        "Your session expired or is unauthorized. Please log in again.",
    };
  }
  if (status === 429) {
    return {
      type: "rate_limit",
      message:
        serverMsg ||
        "Too many chat requests. Please wait a moment before sending another message.",
    };
  }
  if (status === 400) {
    return {
      type: "validation",
      message:
        serverMsg ||
        `Your message could not be validated. Keep messages under ${maxLength} characters.`,
    };
  }
  if (!err?.response) {
    return {
      type: "network",
      message:
        "Network or timeout error reaching the RentSphere assistant. Verify your connection and retry.",
    };
  }

  const lowerMsg = serverMsg.toLowerCase();
  if (lowerMsg.includes("quota") || lowerMsg.includes("groq")) {
    return {
      type: "quota",
      message: serverMsg,
    };
  }

  return {
    type: "server",
    message: serverMsg || "Unable to get a response right now. Please try again.",
  };
};

export const useChat = ({ mode = "admin", businessName = "RentSphere Event Rentals" } = {}) => {
  const maxLength = mode === "public" ? 500 : 1000;

  const [messages, setMessages] = useState(() => [
    buildWelcomeMessage(mode, businessName),
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const inFlightRef = useRef(false);

  const sendMessage = useCallback(
    async (rawText, { skipUserAppend = false } = {}) => {
      const trimmed = String(rawText || "").trim();
      if (!trimmed || inFlightRef.current) return;
      if (trimmed.length > maxLength) {
        setError({
          type: "validation",
          message: `Message cannot exceed ${maxLength} characters.`,
          failedPrompt: trimmed,
        });
        return;
      }

      setError(null);
      inFlightRef.current = true;
      setIsLoading(true);

      const historySnapshot = sanitizeChatHistory(messages, maxLength);

      if (!skipUserAppend) {
        const userMsg = {
          id: `user-${Date.now()}`,
          role: "user",
          content: trimmed,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, userMsg]);
      }

      try {
        const res =
          mode === "public"
            ? await aiService.sendPublicChatMessage({
                message: trimmed,
                history: historySnapshot,
              })
            : await aiService.sendAdminChatMessage({
                message: trimmed,
                history: historySnapshot,
              });

        const payload = res.data || {};

        if (payload.source === "fallback") {
          const classified = classifyChatError(null, payload, maxLength);
          setError({
            ...classified,
            failedPrompt: trimmed,
          });
          return;
        }

        const assistantMsg = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content:
            payload.message ||
            "No response content was returned for this query.",
          toolUsed: payload.toolUsed || null,
          matchedFaq: payload.matchedFaq || null,
          source: payload.source || "groq_llm",
          tokensUsed: payload.tokensUsed || 0,
          upstreamNotice:
            payload.source === "analytics_direct" ? payload.error || null : null,
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        const classified = classifyChatError(err, null, maxLength);
        setError({
          ...classified,
          failedPrompt: trimmed,
        });
      } finally {
        inFlightRef.current = false;
        setIsLoading(false);
      }
    },
    [messages, mode, maxLength]
  );

  const retryLast = useCallback(() => {
    if (!error?.failedPrompt || inFlightRef.current) return;
    sendMessage(error.failedPrompt, { skipUserAppend: true });
  }, [error, sendMessage]);

  const clearConversation = useCallback(() => {
    if (inFlightRef.current) return;
    setError(null);
    setMessages([
      {
        ...buildWelcomeMessage(mode, businessName),
        id: `welcome-${Date.now()}`,
      },
    ]);
  }, [mode, businessName]);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    retryLast,
    clearConversation,
    dismissError: () => setError(null),
  };
};

export default useChat;
