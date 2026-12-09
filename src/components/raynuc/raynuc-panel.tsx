"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, Lock, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api/client";
import type { AiUsage } from "@/lib/api/types";
import { MathText } from "@/components/ui/math-text";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type RaynucContext = {
  questionId: number;
  attemptId?: number;
  number: number;
  label: string; // e.g. "Mathematics · Probability"
  selected: string | null;
  answered: boolean;
  wrong: boolean;
};

type Msg = { id: string; role: "user" | "assistant"; content: string; error?: "limit" | "locked" | "other"; fresh?: boolean };

/** Reveals a finished reply word by word so long explanations read like a live stream. */
function TypeOut({ text, animate, onDone }: { text: string; animate: boolean; onDone?: () => void }) {
  const words = text.split(/(\s+)/);
  const [n, setN] = useState(animate ? 0 : words.length);
  useEffect(() => {
    if (!animate) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = reduce ? words.length : 2;
    const id = window.setInterval(() => {
      setN((c) => {
        if (c >= words.length) {
          window.clearInterval(id);
          onDone?.();
          return c;
        }
        return c + step;
      });
    }, reduce ? 0 : 28);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate, text]);
  const done = n >= words.length;
  // Render math only once the text is complete so half-written $…$ never flashes raw.
  return done ? (
    <MathText text={text} />
  ) : (
    <span className="whitespace-pre-line">
      {words.slice(0, n).join("")}
      <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse bg-fg/70 align-baseline" aria-hidden />
    </span>
  );
}

export function RaynucPanel({
  context, locked, lockedReason, open, onOpenChange, explainNonce,
}: {
  context: RaynucContext | null;
  /** True during a live mock/event: Raynuc must not help until submission. */
  locked?: boolean;
  lockedReason?: string;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  /** Increment to open the panel and request "Explain with Raynuc" for the current question. */
  explainNonce?: number;
}) {
  const qc = useQueryClient();
  const usageQ = useQuery({ queryKey: ["ai-usage"], queryFn: api.aiUsage, staleTime: 60_000 });
  const [threads, setThreads] = useState<Record<number, Msg[]>>({});
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const qid = context?.questionId ?? 0;
  const msgs = threads[qid] || [];

  const push = useCallback((id: number, m: Msg) => setThreads((t) => ({ ...t, [id]: [...(t[id] || []), m] })), []);

  const updateUsage = (usage: { limit: number | null; remaining: number | null }) => {
    qc.setQueryData<AiUsage>(["ai-usage"], (old) =>
      old
        ? { ...old, today: { ...old.today, limit: usage.limit, remaining: usage.remaining, used: usage.limit !== null && usage.remaining !== null ? usage.limit - usage.remaining : old.today.used } }
        : old,
    );
  };

  const handleError = (id: number, e: unknown) => {
    if ((e as Error)?.name === "AbortError") return;
    const err = e instanceof ApiError ? e : null;
    if (err?.code === "plan_limit_reached")
      push(id, { id: crypto.randomUUID(), role: "assistant", content: "You've used today's Raynuc questions on your plan. They reset tomorrow — or upgrade to Pro for more.", error: "limit" });
    else if (err?.code === "ai_blocked_live_exam")
      push(id, { id: crypto.randomUUID(), role: "assistant", content: "Raynuc can explain this after you submit the test.", error: "locked" });
    else push(id, { id: crypto.randomUUID(), role: "assistant", content: err?.message || "Raynuc couldn't answer right now. Please try again.", error: "other" });
  };

  const explain = useCallback(async () => {
    if (!context || locked) return;
    const id = context.questionId;
    push(id, { id: crypto.randomUUID(), role: "user", content: context.wrong ? "Explain why my answer is wrong, step by step." : "Explain this question step by step." });
    setPending(true);
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    try {
      const r = await api.explain({ question_id: id, attempt_id: context.attemptId, selected_option: context.selected }, ac.signal);
      push(id, { id: crypto.randomUUID(), role: "assistant", content: r.reply, fresh: true });
      updateUsage(r.usage);
    } catch (e) {
      handleError(id, e);
    } finally {
      setPending(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context, locked, push]);

  const ask = async (text: string) => {
    const message = text.trim();
    if (!message || !context || locked || pending) return;
    const id = context.questionId;
    const history = (threads[id] || []).filter((m) => !m.error).slice(-10).map(({ role, content }) => ({ role, content }));
    push(id, { id: crypto.randomUUID(), role: "user", content: message });
    setInput("");
    setPending(true);
    const ac = new AbortController();
    abortRef.current = ac;
    try {
      const r = await api.ask({ message, question_id: id, attempt_id: context.attemptId, history }, ac.signal);
      push(id, { id: crypto.randomUUID(), role: "assistant", content: r.reply, fresh: true });
      updateUsage(r.usage);
    } catch (e) {
      handleError(id, e);
    } finally {
      setPending(false);
    }
  };

  // External "Explain with Raynuc" trigger.
  const lastNonce = useRef(explainNonce ?? 0);
  useEffect(() => {
    if (explainNonce && explainNonce !== lastNonce.current) {
      lastNonce.current = explainNonce;
      void explain();
    }
  }, [explainNonce, explain]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [msgs.length, pending]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onOpenChange(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const today = usageQ.data?.today;
  const aiOff = usageQ.data && !usageQ.data.enabled;
  const outOfQuota = today && today.limit !== null && (today.remaining ?? 0) <= 0;

  const suggestions = context?.answered
    ? [context.wrong ? "Why is my answer wrong?" : "Is there a faster method?", "Explain the concept behind this", "Give me a similar question to try"]
    : ["Give me a hint (no answer)", "Which concept does this test?", "How should I approach this?"];

  return (
    <>
      {/* Launcher */}
      <AnimatePresence>
        {!open && (
          <motion.button
            key="launcher"
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            onClick={() => onOpenChange(true)}
            className="fixed bottom-5 right-4 z-40 flex items-center gap-2 rounded-full bg-ink py-2.5 pl-3 pr-4 text-sm font-medium text-ink-fg shadow-soft transition hover:opacity-90 sm:right-6"
            aria-label="Open Raynuc AI study partner"
          >
            {locked ? <Lock className="size-4" /> : <Sparkles className="size-4" />}
            Raynuc
            {today && today.remaining !== null && !locked && (
              <span className="rounded-full bg-ink-fg/15 px-1.5 font-mono text-[11px] tabular-nums">{today.remaining}</span>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.aside
            key="panel"
            role="complementary"
            aria-label="Raynuc AI study partner"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className={cn(
              "fixed z-50 flex flex-col overflow-hidden border border-line bg-surface shadow-soft",
              "inset-x-2 bottom-2 top-[22vh] rounded-2xl",
              "sm:inset-x-auto sm:bottom-4 sm:right-4 sm:top-20 sm:w-[380px]",
            )}
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <div className="grid size-8 place-items-center rounded-full bg-ink text-ink-fg">
                <Sparkles className="size-4" />
              </div>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="text-sm font-semibold">Raynuc</p>
                <p className="truncate text-xs text-muted">
                  {locked
                    ? "Paused during the live test"
                    : today
                      ? today.limit === null
                        ? "Unlimited questions today"
                        : `${today.remaining ?? 0} of ${today.limit} questions left today`
                      : "AI study partner"}
                </p>
              </div>
              <Button variant="ghost" size="icon-sm" onClick={() => onOpenChange(false)} aria-label="Close Raynuc">
                <X />
              </Button>
            </div>

            {context && (
              <div className="border-b border-line bg-surface-2/60 px-4 py-2 text-xs text-muted">
                Looking at <span className="font-medium text-fg">Q{context.number}</span> · {context.label}
                {context.answered && (
                  <span className={cn("ml-1.5", context.wrong ? "text-danger" : "text-success")}>
                    · {context.wrong ? "answered wrong" : "answered correctly"}
                  </span>
                )}
              </div>
            )}

            <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
              {locked ? (
                <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                  <div className="mb-3 grid size-11 place-items-center rounded-full border border-line"><Lock className="size-5 text-muted" /></div>
                  <p className="font-medium">Raynuc is paused</p>
                  <p className="mt-1 text-sm text-muted">
                    {lockedReason || "To keep mocks and events fair, Raynuc can't help while the test is live. Every question opens for step-by-step explanations after you submit."}
                  </p>
                </div>
              ) : aiOff ? (
                <p className="text-sm text-muted">Raynuc is switched off right now. Please try again later.</p>
              ) : msgs.length === 0 && !pending ? (
                <div className="pt-2">
                  <p className="text-sm text-muted">
                    Ask about the question on screen — for a hint, the concept, or a step-by-step explanation{context?.answered ? "" : " (I won't give away the answer before you try)"}.
                  </p>
                  <div className="mt-4 flex flex-col gap-2">
                    {context?.wrong && (
                      <Button size="sm" className="justify-start" onClick={() => void explain()} disabled={!!outOfQuota}>
                        <Sparkles /> Explain with Raynuc
                      </Button>
                    )}
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => void ask(s)}
                        disabled={!!outOfQuota}
                        className="rounded-xl border border-line px-3 py-2 text-left text-sm text-muted transition hover:border-line-strong hover:text-fg disabled:opacity-50"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                msgs.map((m) => (
                  <div key={m.id} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                    <div
                      className={cn(
                        "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                        m.role === "user" ? "rounded-br-md bg-ink text-ink-fg" : "rounded-bl-md border border-line bg-surface-2/60",
                        m.error && "border-danger/30 bg-danger-bg text-fg",
                      )}
                    >
                      {m.role === "assistant" && !m.error ? (
                        <TypeOut
                          text={m.content}
                          animate={!!m.fresh}
                          onDone={() => setThreads((t) => ({ ...t, [qid]: (t[qid] || []).map((x) => (x.id === m.id ? { ...x, fresh: false } : x)) }))}
                        />
                      ) : (
                        <span className="whitespace-pre-line">{m.content}</span>
                      )}
                      {m.error === "limit" && (
                        <Link href="/pricing" className="mt-2 block text-xs font-medium underline underline-offset-4">See Pro limits</Link>
                      )}
                    </div>
                  </div>
                ))
              )}
              {pending && (
                <div className="flex items-center gap-1.5 px-1 text-muted" aria-label="Raynuc is thinking">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="size-1.5 rounded-full bg-current"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                </div>
              )}
            </div>

            <form
              className="border-t border-line p-3"
              onSubmit={(e) => {
                e.preventDefault();
                void ask(input);
              }}
            >
              {outOfQuota && !locked && (
                <p className="mb-2 text-xs text-muted">
                  Daily limit reached. <Link href="/pricing" className="underline underline-offset-4">Upgrade for more</Link>
                </p>
              )}
              <div className="flex items-end gap-2 rounded-xl border border-line bg-bg p-1.5 focus-within:border-line-strong">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void ask(input);
                    }
                  }}
                  rows={1}
                  maxLength={2000}
                  disabled={locked || !context || !!outOfQuota || !!aiOff}
                  placeholder={locked ? "Available after you submit" : "Ask Raynuc about this question…"}
                  aria-label="Message Raynuc"
                  className="max-h-28 min-h-9 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm placeholder:text-subtle focus:outline-none disabled:cursor-not-allowed"
                />
                <Button type="submit" size="icon-sm" disabled={!input.trim() || pending || locked} aria-label="Send">
                  <ArrowUp />
                </Button>
              </div>
              <p className="mt-2 px-1 text-[11px] text-subtle">Raynuc runs on open-weight models and can make mistakes — check with the explanation.</p>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
