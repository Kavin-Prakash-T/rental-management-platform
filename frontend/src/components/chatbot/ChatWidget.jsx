import { useState } from "react";
import { Bot, Maximize2, MessageCircle, X } from "lucide-react";
import FAQChatbot from "./FAQChatbot.jsx";

export const ChatWidget = ({ business = null }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  const businessName = business?.businessName || "RentSphere Event Rentals";

  const handleOpen = () => {
    setIsOpen(true);
    setIsMinimized(false);
  };

  const handleMinimize = () => {
    setIsMinimized(true);
  };

  const handleRestore = () => {
    setIsOpen(true);
    setIsMinimized(false);
  };

  const handleClose = () => {
    setIsOpen(false);
    setIsMinimized(false);
  };

  return (
    <>
      {/* Expanded compact responsive chat panel (kept mounted to preserve session state across minimize/close) */}
      <div
        className={
          isOpen && !isMinimized
            ? "fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-96 h-[min(560px,calc(100vh-5rem))]"
            : "hidden"
        }
      >
        <FAQChatbot
          businessName={businessName}
          onMinimize={handleMinimize}
          onClose={handleClose}
        />
      </div>

      {/* Minimized compact bottom-right bar */}
      {isOpen && isMinimized && (
        <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 flex items-center gap-2 bg-primary text-white pl-3.5 pr-2 py-2 rounded-full shadow-lg border border-emerald-500">
          <button
            type="button"
            onClick={handleRestore}
            className="flex items-center gap-2 text-xs font-semibold hover:opacity-90 transition-opacity"
            aria-label="Restore RentSphere chat"
          >
            <Bot className="w-4 h-4" />
            <span>RentSphere Support</span>
          </button>
          <button
            type="button"
            onClick={handleRestore}
            title="Expand chat"
            aria-label="Expand chat"
            className="p-1 rounded-full hover:bg-white/15 transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleClose}
            title="Close chat"
            aria-label="Close chat"
            className="p-1 rounded-full hover:bg-white/15 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating emerald launcher button */}
      {!isOpen && (
        <button
          type="button"
          onClick={handleOpen}
          aria-label="Open customer FAQ chat"
          title="Ask RentSphere Assistant"
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary-hover text-white px-4 py-3 shadow-lg shadow-emerald-900/20 transition-all hover:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-sm font-semibold hidden sm:inline">
            Ask FAQ
          </span>
        </button>
      )}
    </>
  );
};

export default ChatWidget;
