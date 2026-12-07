import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, RotateCcw, Send } from "lucide-react";
import { askAssistant, type AskError } from "@/lib/assistant.functions";

type Bubble = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const STORAGE_KEY = "dpk-assistant-chat-v1";

const PROMPTS = [
  "Course ki price kya hai?",
  "AI Mastery mein kya hai?",
  "Kaise buy karun?",
  "Telegram group kab milega?",
];

function toneOf(text: string): "hi" | "hing" | "en" {
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (
    /\b(kya|hai|hain|kaise|kese|kab|nahi|nhi|karun|karo|milega|mein|main|bhai|kitna|kitne|kaun|mujhe|chahiye)\b/i.test(
      text,
    )
  ) {
    return "hing";
  }
  return "en";
}

const ERROR_COPY: Record<AskError, Record<"hi" | "hing" | "en", string>> = {
  unavailable: {
    hi: "अभी असिस्टेंट उपलब्ध नहीं है। ईमेल करें: contact@aiwithdpk.com",
    hing: "Abhi assistant available nahi hai. Email karo: contact@aiwithdpk.com",
    en: "The assistant isn't available right now. Email contact@aiwithdpk.com",
  },
  busy: {
    hi: "बहुत जल्दी संदेश आ रहे हैं। एक मिनट बाद फिर कोशिश करें।",
    hing: "Bahut jaldi messages aa rahe hain. Ek minute baad phir try karo.",
    en: "Too many messages just now. Please try again in a minute.",
  },
  failed: {
    hi: "जवाब नहीं आ पाया। फिर कोशिश करें, या contact@aiwithdpk.com पर लिखें।",
    hing: "Jawab nahi aa paya. Dobara try karo, ya contact@aiwithdpk.com par likho.",
    en: "I couldn't get an answer. Try again, or email contact@aiwithdpk.com",
  },
  empty: {
    hi: "कृपया अपना सवाल लिखें।",
    hing: "Apna sawaal likho.",
    en: "Type a question to get started.",
  },
};

function linkify(text: string) {
  const parts = text.split(/(https?:\/\/[^\s]+|[\w.+-]+@[\w.-]+\.[a-z]{2,})/gi);
  return parts.map((part, index) => {
    if (/^https?:\/\//i.test(part)) {
      const href = part.replace(/[),.;]+$/, "");
      const tail = part.slice(href.length);
      return (
        <span key={index}>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="underline decoration-primary underline-offset-2"
          >
            {href}
          </a>
          {tail}
        </span>
      );
    }
    if (/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(part)) {
      return (
        <a key={index} href={`mailto:${part}`} className="underline decoration-primary underline-offset-2">
          {part}
        </a>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

function Mark({ className = "size-9" }: { className?: string }) {
  return (
    <span
      className={`grid place-items-center rounded-lg bg-primary font-display text-lg font-medium text-ink ${className}`}
      aria-hidden="true"
    >
      D
    </span>
  );
}

export function AssistantScreen() {
  const ask = useServerFn(askAssistant);
  const [messages, setMessages] = useState<Bubble[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [ready, setReady] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const clean = parsed.filter((item): item is Bubble => {
            if (!item || typeof item !== "object") return false;
            const bubble = item as Bubble;
            return (
              typeof bubble.id === "string" &&
              (bubble.role === "user" || bubble.role === "assistant") &&
              typeof bubble.content === "string"
            );
          });
          setMessages(clean.slice(-40));
        }
      }
    } catch {
      /* keep the empty thread */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
  }, [messages, ready]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight });
  }, [messages, pending]);

  async function send(text: string) {
    const trimmed = text.trim().slice(0, 1500);
    if (!trimmed || pending) return;
    const userMsg: Bubble = { id: crypto.randomUUID(), role: "user", content: trimmed };
    const next = [...messages, userMsg];
    setMessages(next);
    setDraft("");
    setPending(true);
    if (field.current) field.current.style.height = "auto";
    try {
      const result = await ask({
        data: { messages: next.map(({ role, content }) => ({ role, content })) },
      });
      const reply = result.ok ? result.reply : ERROR_COPY[result.error][toneOf(trimmed)];
      setMessages((curr) => [...curr, { id: crypto.randomUUID(), role: "assistant", content: reply }]);
    } catch {
      setMessages((curr) => [
        ...curr,
        { id: crypto.randomUUID(), role: "assistant", content: ERROR_COPY.failed[toneOf(trimmed)] },
      ]);
    } finally {
      setPending(false);
    }
  }

  function clearChat() {
    setMessages([]);
    setDraft("");
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <div className="flex h-dvh bg-bg text-fg">
      <aside className="hidden w-80 shrink-0 flex-col border-r border-line bg-panel lg:flex">
        <div className="flex items-center gap-3 px-6 pt-7">
          <Mark />
          <div>
            <p className="text-xs font-medium tracking-widest text-primary uppercase">AIwithDPK</p>
            <p className="font-display text-xl leading-tight text-balance">DPK Assistant</p>
          </div>
        </div>
        <p className="px-6 pt-4 text-sm text-pretty text-muted">
          Support for the AI Mastery course. Answers stay inside the course knowledge base.
        </p>
        <div className="mx-6 mt-6 rounded-card bg-surface p-5 shadow-card">
          <p className="text-xs font-medium tracking-widest text-primary uppercase">AI Mastery</p>
          <p className="mt-2 font-display text-5xl leading-none tabular-nums">₹149</p>
          <p className="mt-2 text-sm text-muted">One-time. Not a subscription.</p>
          <p className="mt-4 text-sm text-pretty">
            Short video lessons on how to use AI tools and grow on Instagram.
          </p>
        </div>
        <div className="mt-4 flex flex-col gap-2 px-6">
          <a
            href="https://aiwithdpk.com/checkout"
            className="flex h-11 items-center justify-center gap-1 rounded-full bg-primary px-4 text-sm font-semibold text-ink"
          >
            Go to checkout
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <a
            href="mailto:contact@aiwithdpk.com"
            className="flex h-11 items-center justify-center rounded-full text-sm font-medium text-fg shadow-card"
          >
            contact@aiwithdpk.com
          </a>
        </div>
        <p className="mt-auto px-6 py-6 text-xs leading-relaxed text-faint">
          Paid buyers get a Telegram group invite. This chat cannot look up an order or resend that invite.
        </p>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-line px-3 py-2 sm:px-4">
          <Mark className="size-9 lg:hidden" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-lg leading-tight">DPK Assistant</p>
            <p className="truncate text-xs text-muted">AIwithDPK · AI Mastery</p>
          </div>
          <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-ink tabular-nums">
            ₹149
          </span>
          <button
            type="button"
            onClick={clearChat}
            className="grid size-11 place-items-center rounded-full text-muted hover:bg-surface hover:text-fg"
            aria-label="New chat"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
          </button>
        </header>

        <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-4 py-5" role="log" aria-live="polite">
          {messages.length === 0 ? (
            <div className="mx-auto flex h-full max-w-lg flex-col justify-end pb-2 sm:justify-center">
              <p className="text-xs font-medium tracking-widest text-primary uppercase">Ask in Hindi, Hinglish, or English</p>
              <h1 className="mt-2 font-display text-4xl leading-tight text-balance sm:text-5xl">
                Questions about AI Mastery.
              </h1>
              <p className="mt-3 max-w-md text-sm text-pretty text-muted">
                AI Mastery is ₹149, one-time — short video lessons on AI tools and Instagram growth. Ask about
                checkout or the Telegram group after you pay.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void send(prompt)}
                    className="min-h-11 rounded-full bg-surface px-4 text-left text-sm text-fg shadow-card hover:text-primary"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ul className="mx-auto flex max-w-2xl flex-col gap-3">
              {messages.map((message) => (
                <li key={message.id} className={message.role === "user" ? "flex justify-end" : "flex justify-start"}>
                  <div
                    className={
                      message.role === "user"
                        ? "max-w-[85%] rounded-card rounded-br-md bg-primary px-4 py-3 text-sm text-ink"
                        : "max-w-[85%] rounded-card rounded-bl-md bg-surface px-4 py-3 text-sm text-fg shadow-card"
                    }
                  >
                    <p className="sr-only">{message.role === "user" ? "You" : "DPK Assistant"}</p>
                    <p className="wrap-break-word whitespace-pre-wrap text-pretty">{linkify(message.content)}</p>
                  </div>
                </li>
              ))}
              {pending ? (
                <li className="flex justify-start" aria-label="DPK Assistant is typing">
                  <div className="flex h-11 items-center gap-1.5 rounded-card rounded-bl-md bg-surface px-4 shadow-card">
                    <span className="dpk-dot size-1.5 rounded-full bg-primary" />
                    <span className="dpk-dot size-1.5 rounded-full bg-primary" />
                    <span className="dpk-dot size-1.5 rounded-full bg-primary" />
                  </div>
                </li>
              ) : null}
            </ul>
          )}
        </div>

        <form
          className="border-t border-line bg-panel px-3 py-3 sm:px-4"
          onSubmit={(event) => {
            event.preventDefault();
            void send(draft);
          }}
        >
          <div className="mx-auto flex max-w-2xl items-end gap-2">
            <label htmlFor="message" className="sr-only">
              Message
            </label>
            <textarea
              id="message"
              ref={field}
              rows={1}
              value={draft}
              placeholder="Ask about the course…"
              disabled={pending}
              onChange={(event) => {
                setDraft(event.target.value);
                const el = event.target;
                el.style.height = "auto";
                el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl bg-surface px-4 py-3 text-base text-fg shadow-card outline-none placeholder:text-faint focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={pending || draft.trim().length === 0}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-ink disabled:opacity-40"
              aria-label="Send message"
            >
              <Send className="size-4" aria-hidden="true" />
            </button>
          </div>
          <p className="mx-auto mt-2 max-w-2xl text-center text-xs text-faint">
            Answers only from the knowledge base. Anything else goes to contact@aiwithdpk.com.
          </p>
        </form>
      </section>
    </div>
  );
}
