"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import GuideDock from "./GuideDock";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  MessageCircle,
  Minus,
  X,
} from "lucide-react";
import { rememberProjectOrigin } from "@/lib/navigation";
import {
  Brief,
  GuideState,
  Topic,
  briefText,
  initialGuide,
  cleanChatShortcuts,
  Message,
  respond,
  studio,
} from "@/lib/guide";
const GuideContext = createContext<{
  open: boolean;
  phase: GuideState["phase"];
  topic: Topic | null;
  launch: (topic?: Topic) => void;
}>({ open: false, phase: "idle", topic: null, launch: () => {} });
export const useStudioGuide = () => useContext(GuideContext);
export function DiscussButton({
  children = "Discuss a project",
  topic,
  className = "primary",
}: {
  children?: React.ReactNode;
  topic?: Topic;
  className?: string;
}) {
  const { launch } = useStudioGuide();
  return (
    <button className={className} onClick={() => launch(topic)}>
      {children}
      <ArrowUpRight size={17} />
    </button>
  );
}
export default function StudioGuide({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<GuideState>(initialGuide);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");
  const pathname = usePathname();
  const context = pathname.split("/")[2] as Topic | undefined;
  const reduced = useReducedMotion();
  const waved = useRef(false);
  const panel = useRef<HTMLElement>(null);
  const messages = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("sai-studio-conversation");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          Array.isArray(parsed.messages) &&
          parsed.brief &&
          typeof parsed.brief === "object"
        ) {
          const messages = parsed.messages
            .filter(
              (message: { role?: string; text?: string }) =>
                (message.role === "user" || message.role === "guide") &&
                typeof message.text === "string",
            )
            .map((message: { role: string; text: string }, index: number) =>
              message.role === "guide"
                ? {
                    ...message,
                    text:
                      index === 0
                        ? studio.greeting
                        : message.text
                            .replace(/Sai’s Studio Bot/g, studio.botName)
                            .replace(
                              /Sai’s studio guide/g,
                              "Saikiran’s automated portfolio guide",
                            )
                            .replace(/studio guide/g, "portfolio guide")
                            .replace(/\bSai\b/g, "Saikiran"),
                  }
                : message,
            );
          setState({
            ...initialGuide,
            ...parsed,
            messages: messages.length
              ? messages.map((message: Message) => cleanChatShortcuts(message))
              : initialGuide.messages,
            brief: { ...initialGuide.brief, ...parsed.brief },
            phase: "idle",
          });
        }
      }
    } catch {}
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem("sai-studio-conversation", JSON.stringify(state));
    } catch {}
  }, [state]);
  useEffect(() => {
    if (open) {
      messages.current?.scrollTo({
        top: messages.current.scrollHeight,
        behavior: "auto",
      });
    }
  }, [state.messages, open]);
  useEffect(() => {
    if (
      !open ||
      !window.visualViewport ||
      !window.matchMedia("(max-width:760px)").matches
    )
      return;
    const viewport = window.visualViewport;
    const currentPanel = panel.current;
    const resize = () => {
      if (panel.current) {
        panel.current.style.height = `${viewport.height}px`;
        panel.current.style.top = `${viewport.offsetTop}px`;
      }
    };
    resize();
    viewport.addEventListener("resize", resize);
    viewport.addEventListener("scroll", resize);
    return () => {
      viewport.removeEventListener("resize", resize);
      viewport.removeEventListener("scroll", resize);
      if (currentPanel) {
        currentPanel.style.height = "";
        currentPanel.style.top = "";
      }
    };
  }, [open]);
  useEffect(() => {
    if (!open || (state.phase !== "wave" && state.phase !== "point")) return;
    const timeout = setTimeout(
      () => setState((s) => ({ ...s, phase: "idle" })),
      reduced ? 0 : 1800,
    );
    return () => clearTimeout(timeout);
  }, [open, state.phase, reduced]);
  const launch = useCallback((topic?: Topic) => {
    opener.current = document.activeElement as HTMLElement;
    setOpen(true);
    setState((s) =>
      topic
        ? respond(
            s,
            `I need help with ${topic === "pharmacy" ? "an inventory workflow" : topic === "artisan" ? "QR-connected customer information" : "a data dashboard"}`,
            topic,
          )
        : { ...s, phase: waved.current ? "idle" : "wave" },
    );
    waved.current = true;
  }, []);
  const close = useCallback(() => {
    setOpen(false);
    setState((s) => ({ ...s, phase: "idle" }));
  }, []);
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      return;
    }
    if (!wasOpen.current) return;
    const frame = requestAnimationFrame(() => {
      if (opener.current?.isConnected) opener.current.focus();
      else document.querySelector<HTMLButtonElement>(".chat-launcher")?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key !== "Tab") return;
      const focusable = panel.current?.querySelectorAll<HTMLElement>(
        "button:not([disabled]), a[href], input, textarea",
      );
      if (!focusable?.length) return;
      const first = focusable[0],
        last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handler);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", handler);
    };
  }, [open, close]);
  function send(text: string) {
    if (!text.trim()) return;
    setState((s) => respond(s, text, context || null));
    setInput("");
    setCopied(false);
    setNotice("");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(briefText(state.brief));
      setCopied(true);
      setNotice("Brief copied.");
    } catch {
      setNotice(
        "Clipboard unavailable. Select and copy the editable fields below.",
      );
    }
  }
  const hasBrief = Boolean(state.brief.goal);
  const readyBrief = hasBrief && !state.intake && state.brief.outcome;
  return (
    <GuideContext.Provider
      value={{
        open,
        phase: state.phase,
        topic: state.topic || context || null,
        launch,
      }}
    >
      {children}
      <GuideDock
        open={open}
        phase={state.phase}
        topic={state.topic || context || null}
        onActivate={() => launch()}
      />
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="chat-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
              onClick={close}
            />
            <motion.aside
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-labelledby="guide-title"
              className="chat-panel"
              initial={{ x: reduced ? 0 : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: reduced ? 0 : "100%" }}
              transition={{ duration: reduced ? 0 : 0.26 }}
            >
              <header className="chat-header">
                <Image
                  src="/studio/guide-avatar.webp"
                  alt="Portrait of Rink’s, Saikiran’s automated portfolio guide"
                  width={44}
                  height={44}
                />
                <div>
                  <h2 id="guide-title">{studio.botName}</h2>
                  <span>AUTOMATED PORTFOLIO GUIDE</span>
                </div>
                <button onClick={close} aria-label="Close conversation">
                  <X size={20} />
                </button>
              </header>
              <div className="chat-mode">
                <i /> Local guided mode{" "}
                <span>
                  Runs in your browser. Your conversation stays on this device.
                </span>
              </div>
              {context && (
                <div className="chat-context">
                  YOU’RE EXPLORING / {context.toUpperCase()}
                </div>
              )}
              <div
                ref={messages}
                className="chat-messages"
                aria-live="polite"
                aria-relevant="additions"
              >
                {state.messages.map((message, index) => (
                  <div key={index} className={`message ${message.role}`}>
                    <span>
                      {message.role === "guide"
                        ? studio.botName.toUpperCase()
                        : "YOU"}
                    </span>
                    <p>{message.text}</p>
                    {message.actions && (
                      <div className="chat-actions">
                        {message.actions.map((action) =>
                          action.href ? (
                            action.href.startsWith("/") ? (
                              <Link
                                key={action.label}
                                href={action.href}
                                onClick={() => {
                                  if (action.href?.startsWith("/work/"))
                                    rememberProjectOrigin(
                                      action.href.split("/")[2].split("#")[0],
                                    );
                                  close();
                                }}
                              >
                                {action.label}
                                <ArrowUpRight size={13} />
                              </Link>
                            ) : (
                              <a
                                key={action.label}
                                href={action.href}
                                target={
                                  action.href.startsWith("http")
                                    ? "_blank"
                                    : undefined
                                }
                                rel="noreferrer"
                              >
                                {action.label}
                                <ArrowUpRight size={13} />
                              </a>
                            )
                          ) : (
                            <button
                              key={action.label}
                              onClick={() =>
                                send(action.intent || action.label)
                              }
                            >
                              {action.label}
                              <ArrowUpRight size={13} />
                            </button>
                          ),
                        )}
                      </div>
                    )}
                  </div>
                ))}
                {state.messages.length === 1 && (
                  <div className="starter-actions">
                    {studio.starters.map((text) => (
                      <button key={text} onClick={() => send(text)}>
                        {text}
                        <ArrowUpRight size={14} />
                      </button>
                    ))}
                  </div>
                )}
                {readyBrief && (
                  <section className="brief-editor">
                    <span className="eyebrow">
                      YOUR PROJECT BRIEF / EDITABLE
                    </span>
                    {(
                      [
                        "goal",
                        "users",
                        "workflow",
                        "outcome",
                      ] as (keyof Brief)[]
                    ).map((key) => (
                      <label key={key}>
                        {
                          {
                            goal: "Project goal",
                            users: "Intended users",
                            workflow: "Current workflow",
                            outcome: "Desired outcome",
                          }[key]
                        }
                        <textarea
                          rows={2}
                          value={state.brief[key]}
                          onChange={(event) => {
                            setState((s) => ({
                              ...s,
                              brief: { ...s.brief, [key]: event.target.value },
                            }));
                            setCopied(false);
                            setNotice("");
                          }}
                        />
                      </label>
                    ))}
                    <div className="actions">
                      <button className="primary small" onClick={copy}>
                        {copied ? <Check size={14} /> : <Copy size={14} />}{" "}
                        {copied ? "Copied" : "Copy brief"}
                      </button>
                      <a
                        className="secondary small"
                        href={`mailto:${studio.email}?subject=${encodeURIComponent("Project inquiry for Saikiran")}&body=${encodeURIComponent(briefText(state.brief))}`}
                      >
                        Email Saikiran <ArrowUpRight size={14} />
                      </a>
                    </div>
                    <p>
                      Opens a draft in your email app. Review it before sending.
                    </p>
                    <span role="status">{notice}</span>
                  </section>
                )}
              </div>
              <form
                className="chat-composer"
                onSubmit={(event) => {
                  event.preventDefault();
                  send(input);
                }}
              >
                <label className="sr-only" htmlFor="guide-input">
                  Message Rink’s
                </label>
                <input
                  id="guide-input"
                  ref={inputRef}
                  value={input}
                  maxLength={1600}
                  onChange={(event) => {
                    setInput(event.target.value);
                    setState((s) => ({ ...s, phase: "idle" }));
                  }}
                  placeholder="Tell me what you’re working on…"
                  autoComplete="off"
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  aria-label="Send message"
                >
                  <ArrowUp size={19} />
                </button>
              </form>
              <div className="chat-footer">
                Scope, prices, and dates need Saikiran’s confirmation.
                <button
                  onClick={() => {
                    setState(initialGuide);
                    setNotice("");
                  }}
                  aria-label="Start a new conversation"
                >
                  Start over
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </GuideContext.Provider>
  );
}
