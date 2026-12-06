import { useState } from "react";

/* Local FAQ chat widget. No external service, no data leaves the page.
   Answers use verified Be-Sites facts only. Quote intent routes to the
   existing quote form and the discovery call. */

const QUOTE_URL = "/#contact";
const DISCOVERY_URL = "https://cal.com/be-extraordinary/be-sites-discovery";
const PHONE_DISPLAY = "(213) 650-6047";
const PHONE_HREF = "tel:+12136506047";

type ChatLink = { href: string; label: string };
type ChatMessage = { from: "bot" | "user"; text: string; links?: ChatLink[] };

const QUOTE_LINKS: ChatLink[] = [
  { href: QUOTE_URL, label: "Request a quote" },
  { href: DISCOVERY_URL, label: "Book a discovery call" },
];

function normalize(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasWord(q: string, words: string[]): boolean {
  const tokens = new Set(q.split(" "));
  return words.some((w) => tokens.has(w));
}

function hasPhrase(q: string, phrases: string[]): boolean {
  return phrases.some((p) => q.includes(p));
}

function answerFor(raw: string): ChatMessage {
  const q = normalize(raw);

  if (
    hasWord(q, ["deposit", "upfront", "payment", "pay", "paid", "terms", "installment", "installments"]) ||
    hasPhrase(q, ["how do i pay", "when do i pay", "payment terms"])
  ) {
    return {
      from: "bot",
      text: "Terms are simple: 50% deposit before work starts, and the final 50% at launch. Your site goes live in 7 days from deposit plus your assets.",
      links: QUOTE_LINKS,
    };
  }

  if (
    hasWord(q, ["long", "timeline", "fast", "days", "week", "launch", "ready", "turnaround"]) ||
    hasPhrase(q, ["how long", "how fast", "when will"])
  ) {
    return {
      from: "bot",
      text: "Your site goes live in 7 days from deposit plus assets. The clock starts once the deposit is in and your photos, text, and logo are collected.",
      links: QUOTE_LINKS,
    };
  }

  if (
    hasWord(q, ["revision", "revisions", "change", "changes", "edit", "edits", "revise"]) ||
    hasPhrase(q, ["how many revisions", "rounds of changes"])
  ) {
    return {
      from: "bot",
      text: "Every build includes up to 2 revision rounds. That covers layout, wording, and photo swaps before launch.",
      links: QUOTE_LINKS,
    };
  }

  if (
    hasWord(q, ["care", "maintenance", "monthly", "hosting", "updates", "support"]) ||
    hasPhrase(q, ["care plan", "per month", "a month"])
  ) {
    return {
      from: "bot",
      text: "The Care Plan is $79/mo. It keeps your site maintained after launch so you are not stuck doing updates yourself.",
      links: QUOTE_LINKS,
    };
  }

  if (
    hasWord(q, ["pages", "page", "starter", "growth", "package", "packages", "plan", "plans", "include", "includes"]) ||
    hasPhrase(q, ["how many pages", "whats included", "what is included"])
  ) {
    return {
      from: "bot",
      text: "Two packages: Starter is $850 for a 1-3 page site. Growth is $1,799 for up to 8 pages. Both include up to 2 revision rounds, and the Care Plan is $79/mo after launch.",
      links: QUOTE_LINKS,
    };
  }

  if (
    hasWord(q, ["quote", "estimate"]) &&
    !hasWord(q, ["price", "pricing", "cost", "costs", "charge"]) &&
    !hasPhrase(q, ["how much", "what does it cost"])
  ) {
    return {
      from: "bot",
      text: "Start with the quote form: tell us about your business and we will confirm the fit. Starter is $850 for 1-3 pages and Growth is $1,799 for up to 8 pages, so you can see the range before you send it.",
      links: QUOTE_LINKS,
    };
  }

  if (
    hasWord(q, ["price", "pricing", "cost", "costs", "charge", "quote", "estimate"]) ||
    hasPhrase(q, ["how much", "what does it cost"])
  ) {
    return {
      from: "bot",
      text: "Starter is $850 flat for a 1-3 page site. Growth is $1,799 for up to 8 pages. Terms are 50% deposit before work, final 50% at launch, live in 7 days from deposit plus assets.",
      links: QUOTE_LINKS,
    };
  }

  if (
    hasWord(q, ["call", "phone", "talk", "contact", "reach", "number"]) ||
    hasPhrase(q, ["call you", "phone number"])
  ) {
    return {
      from: "bot",
      text: `You can call ${PHONE_DISPLAY}, send the quote form, or book a discovery call and we will walk through your site together.`,
      links: [{ href: PHONE_HREF, label: `Call ${PHONE_DISPLAY}` }, ...QUOTE_LINKS],
    };
  }

  if (
    hasWord(q, ["start", "begin", "build", "website", "site", "order", "hire", "book"]) ||
    hasPhrase(q, ["get started", "i want a website", "need a website"])
  ) {
    return {
      from: "bot",
      text: "Start with the quote form: tell us about your business and we will confirm the fit. Prefer to talk first? Book the discovery call.",
      links: QUOTE_LINKS,
    };
  }

  return {
    from: "bot",
    text: "I can answer pricing, deposit, timeline, and revision questions. For anything specific to your business, send the quote form or book a discovery call and we will map it out.",
    links: QUOTE_LINKS,
  };
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      from: "bot",
      text: "Hi. Ask me about pricing, timelines, or how to get started.",
    },
  ]);

  const ask = (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;
    const reply = answerFor(trimmed);
    setMessages((prev) => [...prev, { from: "user", text: trimmed }, reply]);
    setInput("");
  };

  return (
    <div className="fixed bottom-24 right-5 z-50 md:bottom-5">
      {open ? (
        <div
          role="dialog"
          aria-label="Be-Sites chat"
          className="mb-3 w-[min(22rem,calc(100vw-2.5rem))] overflow-hidden rounded-2xl border border-border bg-background shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <p className="font-semibold text-foreground">Be-Sites</p>
              <p className="text-xs text-muted-foreground">Pricing, timelines, next steps.</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="grid h-8 w-8 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:text-foreground"
            >
              ×
            </button>
          </div>

          <div className="max-h-64 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`rounded-xl px-3.5 py-2.5 leading-relaxed ${
                  m.from === "user"
                    ? "ml-6 bg-primary font-medium text-primary-foreground"
                    : "mr-4 border border-border bg-muted/40 text-foreground"
                }`}
              >
                <p>{m.text}</p>
                {m.links ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.links.map((l) => (
                      <a
                        key={l.href + l.label}
                        href={l.href}
                        className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-[0.7rem] font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                      >
                        {l.label} →
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 px-4 pb-2">
            {["How much is a website?", "How long does it take?", "What is the deposit?"].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => ask(chip)}
                className="rounded-full border border-border px-2.5 py-1 text-[0.7rem] text-muted-foreground transition-colors hover:text-foreground"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            id="be-sites-chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="flex items-center gap-2 border-t border-border p-3"
          >
            <input
              id="be-sites-chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Send
            </button>
          </form>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close chat" : "Open chat"}
        aria-expanded={open}
        className="ml-auto grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-xl transition-transform hover:scale-105"
      >
        {open ? (
          <span className="text-xl leading-none">×</span>
        ) : (
          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-none stroke-current stroke-2" aria-hidden>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 10h8M8 14h5m-9 6l1.9-3.8A8 8 0 1 1 12 20a8.3 8.3 0 0 1-3.6-.8L4 20z"
            />
          </svg>
        )}
      </button>
    </div>
  );
}
