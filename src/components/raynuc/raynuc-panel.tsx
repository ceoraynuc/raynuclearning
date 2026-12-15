"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, Lock, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api/client";
import type { AiUsage } from "@/lib/api/types";
import { RaynucOrb, TypeOut } from "./type-out";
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

export function RaynucPanel({
  context, locked, lockedReason, open, onOpenChange, explainNonce, hintNonce, launcherClassName,
}: {
  /** Extra classes for the floating launcher (e.g. lift it above a bottom dock). */
  launcherClassName?: string;
  context: RaynucContext | null;
  /** True during a live mock/event: Raynuc must not help until submission. */
  locked?: boolean;
  lockedReason?: string;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  /** Increment to open the panel and request "Explain with Raynuc" for the current question. */
  explainNonce?: number;
  /** Increment to ask Raynuc for a hint (never the answer) on the current question. */
  hintNonce?: number;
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

  // External "Get a hint" trigger.
  const askRef = useRef<(t: string) => void>(() => {});
  useEffect(() => {
    askRef.current = (t: string) => void ask(t);
  });
  const lastHint = useRef(hintNonce ?? 0);
  useEffect(() => {
    if (hintNonce && hintNonce !== lastHint.current) {
      lastHint.current = hintNonce;
      askRef.current("Give me a hint, not the answer");
    }
  }, [hintNonce]);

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
    ? [context.wrong ? "Why is my answer wrong?" : "Is there a faster way to solve this?", "Explain the idea behind this", "Give me a similar question to try"]
    : ["Give me a hint, not the answer", "Which concept is this testing?", "How should I start?"];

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
            className={cn(
              "fixed bottom-24 right-4 z-40 flex items-center gap-2 rounded-full p-1.5 text-[14px] font-semibold shadow-lift transition hover:brightness-110 sm:right-6 sm:pr-4 lg:bottom-6",
              locked ? "bg-surface text-muted ring-1 ring-line" : "bg-raynuc text-white",
              launcherClassName,
            )}
            aria-label={locked ? "Raynuc is paused during this test" : "Ask Raynuc about this question"}
          >
            {locked ? (
              <span className="grid size-9 place-items-center rounded-full bg-surface-2 sm:size-8"><Lock className="size-4" /></span>
            ) : (
              <span className="grid size-9 place-items-center rounded-full bg-white/20 sm:size-8"><Sparkles className="size-4" /></span>
            )}
            <span className="hidden sm:inline">{locked ? "Raynuc paused" : "Ask Raynuc"}</span>
            {today && today.remaining !== null && !locked && (
              <span className="hidden rounded-full bg-white/20 px-1.5 text-[11px] tabular-nums sm:inline">{today.remaining} left</span>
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
            initial={{ opacity: 0, x: 28, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 28, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 36 }}
            className={cn(
              "fixed z-50 flex flex-col overflow-hidden bg-surface shadow-lift ring-1 ring-line",
              "inset-x-2 bottom-2 top-[18vh] rounded-[24px]",
              "sm:inset-x-auto sm:bottom-4 sm:right-4 sm:top-4 sm:w-[384px]",
            )}
          >
            <div className="relative overflow-hidden px-4 pb-3.5 pt-4">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-raynuc opacity-[0.07]" aria-hidden />
              <div className="relative flex items-center gap-3">
                <RaynucOrb className="size-9" />
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="text-[15px] font-semibold tracking-[-0.01em]">Raynuc</p>
                  <p className="truncate text-[12px] text-muted">
                    {locked
                      ? "Paused until you submit"
                      : today
                        ? today.limit === null
                          ? "Unlimited questions today"
                          : `${today.remaining ?? 0} of ${today.limit} questions left today`
                        : "Your study partner"}
                  </p>
                </div>
                <Button variant="ghost" size="icon-sm" onClick={() => onOpenChange(false)} aria-label="Close Raynuc">
                  <X />
                </Button>
              </div>
              {context && (
                <div className="relative mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-surface-2 px-3 py-2 text-[12px] text-muted">
                  <span className="font-semibold text-fg">Question {context.number}</span>
                  <span className="truncate">{context.label}</span>
                  {context.answered && (
                    <span className={cn("ml-auto font-medium", context.wrong ? "text-danger" : "text-success")}>
                      {context.wrong ? "You got this wrong" : "You got this right"}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div ref={scroller} className="flex-1 space-y-4 overflow-y-auto border-t border-line px-4 py-4" aria-live="polite">
              {locked ? (
                <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                  <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-surface-2"><Lock className="size-5 text-muted" /></div>
                  <p className="text-[15px] font-semibold">Raynuc is paused for this test</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {lockedReason || "Timed papers stay fair: no hints while the clock runs. Submit, and Raynuc can walk you through every question."}
                  </p>
                </div>
              ) : aiOff ? (
                <p className="text-sm text-muted">Raynuc is switched off right now. Try again later.</p>
              ) : msgs.length === 0 && !pending ? (
                <div>
                  <p className="text-sm leading-relaxed text-muted">
                    {context?.answered
                      ? "Ask why an answer is right, how to go faster, or what to revise next."
                      : "Ask for a hint, the idea behind the question, or how to start. Raynuc won't give the answer away before you try."}
                  </p>
                  <div className="mt-4 flex flex-col gap-2">
                    {context?.wrong && (
                      <Button variant="raynuc" className="justify-start" onClick={() => void explain()} disabled={!!outOfQuota}>
                        <Sparkles /> Explain with Raynuc
                      </Button>
                    )}
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => void ask(s)}
                        disabled={!!outOfQuota}
                        className="rounded-xl bg-surface-2 px-3.5 py-2.5 text-left text-sm text-fg transition hover:bg-surface-3 disabled:opacity-50"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                msgs.map((m) => (
                  <div key={m.id} className={cn("flex gap-2.5", m.role === "user" ? "justify-end" : "justify-start")}>
                    {m.role === "assistant" && <RaynucOrb className="mt-0.5 size-6" />}
                    <div
                      className={cn(
                        "max-w-[86%] text-[14px] leading-relaxed",
                        m.role === "user" ? "rounded-2xl rounded-br-md bg-brand px-3.5 py-2.5 text-white" : "pt-0.5 text-fg",
                        m.error && "rounded-2xl bg-danger-bg px-3.5 py-2.5",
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
                        <Link href="/billing?upgrade=pro" className="mt-2 block text-[13px] font-semibold text-brand">See Pro limits</Link>
                      )}
                    </div>
                  </div>
                ))
              )}
              {pending && (
                <div className="flex items-center gap-2.5" aria-label="Raynuc is thinking">
                  <RaynucOrb className="size-6" />
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="size-1.5 rounded-full bg-ai"
                        animate={{ opacity: [0.25, 1, 0.25] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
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
                <p className="mb-2 px-1 text-[12px] text-muted">
                  You&apos;ve used today&apos;s questions. <Link href="/billing?upgrade=pro" className="font-semibold text-brand">Get more with Pro</Link>
                </p>
              )}
              <div className="flex items-end gap-2 rounded-2xl bg-surface-2 p-1.5 ring-1 ring-transparent transition focus-within:bg-surface focus-within:ring-brand/40">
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
                  placeholder={locked ? "Opens after you submit" : "Ask about this question"}
                  aria-label="Message Raynuc"
                  className="max-h-28 min-h-9 flex-1 resize-none bg-transparent px-2.5 py-2 text-sm placeholder:text-subtle focus:outline-none disabled:cursor-not-allowed"
                />
                <Button type="submit" size="icon-sm" variant="raynuc" disabled={!input.trim() || pending || locked} aria-label="Send">
                  <ArrowUp />
                </Button>
              </div>
              <p className="mt-2 px-1 text-[11px] leading-snug text-subtle">Raynuc runs on open models and can be wrong. Check it against the explanation.</p>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
