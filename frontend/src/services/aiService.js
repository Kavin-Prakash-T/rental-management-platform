import api from "./api.js";

const MAX_HISTORY_MESSAGES = 6;
const MAX_MESSAGE_LENGTH = 1000;

export const sanitizeChatHistory = (messages = []) => {
  if (!Array.isArray(messages)) return [];

  return messages
    .filter(
      (m) =>
        m &&
        !m.isWelcome &&
        !m.isError &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, MAX_MESSAGE_LENGTH),
    }));
};

export const aiService = {
  sendAdminChatMessage: async ({ message, history = [] }) => {
    const trimmedMessage = String(message || "")
      .trim()
      .slice(0, MAX_MESSAGE_LENGTH);

    const sanitizedHistory = sanitizeChatHistory(history);

    const response = await api.post(
      "/admin/ai/chat",
      {
        message: trimmedMessage,
        history: sanitizedHistory,
      },
      { timeout: 35000 }
    );
    return response.data;
  },
};

export default aiService;
