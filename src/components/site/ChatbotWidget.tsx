import { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

const CHATBOT_SRC = "https://www.chatbase.co/chatbot-iframe/4WN0PBsKtI4m3EC20H70x";

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open ? (
        <div
          className={cn(
            "flex h-[70vh] max-h-[560px] w-[min(92vw,380px)] flex-col overflow-hidden",
            "rounded-2xl border border-border bg-card shadow-2xl",
          )}
        >
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-foreground">PARYATAK Assistant</p>
              <p className="text-xs text-muted-foreground">Ask about trips, places and more</p>
            </div>
            <button
              type="button"
              aria-label="Close chat"
              onClick={() => setOpen(false)}
              className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-primary-soft hover:text-primary"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <iframe
            src={CHATBOT_SRC}
            title="PARYATAK Assistant"
            className="h-full w-full flex-1 border-0 bg-background"
            allow="clipboard-write; microphone"
          />
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close chat" : "Open chat"}
        aria-expanded={open}
        className="brand-mark grid size-14 place-items-center rounded-full text-primary-foreground shadow-xl transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        {open ? (
          <X className="size-6" aria-hidden="true" />
        ) : (
          <MessageCircle className="size-6" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
