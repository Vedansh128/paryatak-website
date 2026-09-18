import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { askLocalGuide } from "@/lib/guide.functions";

export const Route = createFileRoute("/local-guide")({
  head: () => ({
    meta: [
      { title: "Ask your local guide | PARYATAK" },
      {
        name: "description",
        content:
          "Ask PARYATAK's local guide about timings, food, crowds, budgets and what to do in a few hours anywhere in India.",
      },
      { property: "og:title", content: "Ask your local guide | PARYATAK" },
      {
        property: "og:description",
        content: "Practical answers built from PARYATAK's destination data.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LocalGuide,
});

const SAMPLES = [
  "I have only 4 hours in Jaipur, what should I do?",
  "Where can I eat authentic local food in Varanasi?",
  "Suggest less crowded places to visit",
  "What can I do in Munnar if it rains?",
  "Which places should I avoid during peak hours?",
];

type Message = { role: "user" | "guide"; text: string; source?: "ai" | "database" };

/** Chat bubbles are plain text, so drop markdown emphasis markers. */
function plainText(text: string) {
  return text.replace(/\*\*/g, "").replace(/(^|\n)[*-]\s+/g, "$1• ");
}

function LocalGuide() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "guide",
      text: "Namaste! I'm your PARYATAK local guide. Ask me about any destination — timings, food, crowds, budgets or how to spend a few free hours.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(question: string) {
    const trimmed = question.trim();
    if (!trimmed || busy) return;
    setMessages((current) => [...current, { role: "user", text: trimmed }]);
    setInput("");
    setBusy(true);
    try {
      const reply = await askLocalGuide({ data: { question: trimmed } });
      setMessages((current) => [
        ...current,
        { role: "guide", text: reply.answer, source: reply.source },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          role: "guide",
          text: "I couldn't reach my notes just now. Please ask again in a moment — meanwhile every destination page lists timings, budgets and hidden gems.",
          source: "database",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-page max-w-3xl py-12">
      <header>
        <p className="inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-1 text-sm font-semibold text-accent-foreground">
          <Sparkles className="size-4" aria-hidden="true" />
          Ask your local guide
        </p>
        <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Local answers, not brochure answers
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Every answer is grounded in PARYATAK's destination, experience and business data.
        </p>
      </header>

      <div className="mt-8 flex flex-wrap gap-2">
        {SAMPLES.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => void send(sample)}
            className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
          >
            {sample}
          </button>
        ))}
      </div>

      <div className="mt-8 space-y-4 rounded-3xl border border-border bg-card p-6 shadow-card">
        <ul className="space-y-4" aria-live="polite">
          {messages.map((message, index) => (
            <li
              key={index}
              className={message.role === "user" ? "flex justify-end" : "flex justify-start"}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/60 text-foreground"
                }`}
              >
                <p className="whitespace-pre-line">{plainText(message.text)}</p>
                {message.source === "database" ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Answered from PARYATAK's destination database.
                  </p>
                ) : null}
              </div>
            </li>
          ))}
          {busy ? (
            <li className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Checking local notes…
              </div>
            </li>
          ) : null}
        </ul>

        <form
          className="flex gap-2 border-t border-border pt-4"
          onSubmit={(event) => {
            event.preventDefault();
            void send(input);
          }}
        >
          <Input
            aria-label="Ask the local guide a question"
            placeholder="Ask anything about your trip…"
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
          <Button type="submit" variant="hero" disabled={busy || !input.trim()}>
            <Send className="size-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Ask</span>
          </Button>
        </form>
      </div>
    </div>
  );
}
