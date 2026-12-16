"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowUp, Loader2, MessageSquarePlus, PanelLeft, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api/client";
import type { AiUsage } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RaynucOrb, TypeOut } from "./type-out";
import { raynucReaction, reactionLabel, ReactionBadge, ReactionPicker, TypingDots } from "./reactions";

/** Wall-clock time for chat ordering (event handlers only). */
const timestamp = () => Date.now();

/** reaction: Raynuc's reaction on a student message, or the student's on a Raynuc reply. */
type Msg = { role: "user" | "assistant"; content: string; error?: "limit" | "other"; fresh?: boolean; reaction?: string };
type Chat = { id: string; title: string; updatedAt: number; messages: Msg[] };

const STORE = "raynuc.chats";

const suggestions = [
  { subject: "Maths", text: "When should I use integration by parts instead of substitution?" },
  { subject: "Physics", text: "Explain why the current in a series circuit is the same everywhere." },
  { subject: "Chemistry", text: "Give me a quick way to balance redox equations." },
  { subject: "English", text: "How do I spot the relationship in word analogy questions?" },
  { subject: "IQ", text: "What patterns should I check first in number series questions?" },
  { subject: "Biology", text: "Help me remember the stages of mitosis in order." },
];

function loadChats(): Chat[] {
  try {
    const raw = localStorage.getItem(STORE);
    return raw ? (JSON.parse(raw) as Chat[]) : [];
  } catch {
    return [];
  }
}
function saveChats(chats: Chat[]) {
  try {
    // Keep the 30 most recent conversations; drop the typing flag.
    localStorage.setItem(STORE, JSON.stringify(chats.slice(0, 30).map((c) => ({ ...c, messages: c.messages.map(({ fresh, ...m }) => (void fresh, m)) }))));
  } catch {
    /* storage unavailable: chats last for this visit only */
  }
}
const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Math.random()).slice(2));

function greeting(name: string) {
  const h = new Date().getHours();
  const first = name.split(" ")[0];
  if (h >= 22 || h < 5) return `Late one, ${first}. What are you stuck on?`;
  if (h < 12) return `Morning, ${first}. What are you stuck on?`;
  return `What are you stuck on, ${first}?`;
}

function ChatInner() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const usageQ = useQuery({ queryKey: ["ai-usage"], queryFn: api.aiUsage, staleTime: 60_000 });
  const [chats, setChats] = useState<Chat[]>(() => loadChats());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const active = chats.find((c) => c.id === activeId) || null;
  const sorted = useMemo(() => [...chats].sort((a, b) => b.updatedAt - a.updatedAt), [chats]);
  const today = usageQ.data?.today;
  const outOfQuota = !!today && today.limit !== null && (today.remaining ?? 0) <= 0;
  const aiOff = usageQ.data && !usageQ.data.enabled;

  useEffect(() => saveChats(chats), [chats]);
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [active?.messages.length, pending]);

  const patchChat = (id: string, fn: (c: Chat) => Chat) => setChats((cs) => cs.map((c) => (c.id === id ? fn(c) : c)));

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || pending || outOfQuota) return;
    let id = activeId;
    let history: { role: "user" | "assistant"; content: string }[] = [];
    if (!active) {
      id = newId();
      const chat: Chat = { id, title: message.slice(0, 60), updatedAt: timestamp(), messages: [{ role: "user", content: message }] };
      setChats((cs) => [chat, ...cs]);
      setActiveId(id);
    } else {
      history = active.messages.filter((m) => !m.error).slice(-10).map(({ role, content }) => ({ role, content }));
      patchChat(active.id, (c) => ({ ...c, updatedAt: timestamp(), messages: [...c.messages, { role: "user", content: message }] }));
    }
    setInput("");
    setPending(true);
    // Raynuc notices the message straight away, like a friend reading it.
    const sentAt = active ? active.messages.length : 0;
    const react = (emoji: string) => patchChat(id!, (c) => ({ ...c, messages: c.messages.map((m, j) => (j === sentAt && m.role === "user" ? { ...m, reaction: emoji } : m)) }));
    const first = raynucReaction(message);
    const noticed = window.setTimeout(() => react(first === "like" ? "look" : first), 450);
    try {
      const r = await api.ask({ message, history });
      window.clearTimeout(noticed);
      react(first);
      patchChat(id!, (c) => ({ ...c, updatedAt: timestamp(), messages: [...c.messages, { role: "assistant", content: r.reply, fresh: true }] }));
      qc.setQueryData<AiUsage>(["ai-usage"], (old) =>
        old ? { ...old, today: { ...old.today, limit: r.usage.limit, remaining: r.usage.remaining, used: r.usage.limit !== null && r.usage.remaining !== null ? r.usage.limit - r.usage.remaining : old.today.used } } : old,
      );
    } catch (e) {
      window.clearTimeout(noticed);
      const err = e instanceof ApiError ? e : null;
      const msg: Msg =
        err?.code === "plan_limit_reached"
          ? { role: "assistant", content: "You've used today's Raynuc questions. They reset at midnight, or Pro gives you more.", error: "limit" }
          : { role: "assistant", content: err?.message || "Raynuc couldn't answer just now. Try again in a moment.", error: "other" };
      patchChat(id!, (c) => ({ ...c, messages: [...c.messages, msg] }));
    } finally {
      setPending(false);
      inputRef.current?.focus();
    }
  };

  const startNew = () => {
    setActiveId(null);
    setListOpen(false);
    setInput("");
    inputRef.current?.focus();
  };
  const remove = (id: string) => {
    setChats((cs) => cs.filter((c) => c.id !== id));
    if (activeId === id) setActiveId(null);
  };

  const list = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-3 pb-2 pt-3">
        <p className="text-[0.9375rem] font-semibold">Chats</p>
        <Button variant="ghost" size="icon-sm" onClick={startNew} aria-label="New chat"><MessageSquarePlus /></Button>
      </div>
      <div className="flex-1 space-y-0.5 overflow-y-auto px-2">
        {sorted.length === 0 ? (
          <p className="px-2 py-3 text-[0.8125rem] text-muted">Your conversations will appear here.</p>
        ) : (
          sorted.map((c) => (
            <div key={c.id} className={cn("group flex items-center rounded-[10px] transition", c.id === activeId ? "bg-surface border border-line" : "hover:bg-surface-2")}>
              <button onClick={() => { setActiveId(c.id); setListOpen(false); }} className="min-w-0 flex-1 truncate px-2.5 py-2 text-left text-[0.8438rem]">
                {c.title}
              </button>
              <button onClick={() => remove(c.id)} aria-label={`Delete chat: ${c.title}`} className="mr-1 grid size-7 shrink-0 place-items-center rounded-lg text-subtle opacity-0 transition hover:bg-surface-3 hover:text-danger focus:opacity-100 group-hover:opacity-100">
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
      <p className="border-t border-line px-3 py-3 text-[0.75rem] leading-snug text-subtle">Chats are saved on this device only.</p>
    </div>
  );

  return (
    <div className="flex h-[calc(100dvh-var(--demo-h)-var(--app-header-h)-var(--tabbar-h))] lg:h-[calc(100dvh-var(--demo-h))]">
      {/* Conversation list */}
      <aside className="hidden w-64 shrink-0 border-r border-line bg-sidebar md:block">{list}</aside>
      {listOpen && (
        <div className="fixed inset-0 z-[60] md:hidden" role="dialog" aria-label="Chats">
          <div className="absolute inset-0 bg-black/40" onClick={() => setListOpen(false)} />
          <motion.div initial={{ x: "-100%" }} animate={{ x: 0 }} className="absolute inset-y-0 left-0 w-[80vw] max-w-[300px] bg-sidebar shadow-lift">
            <button onClick={() => setListOpen(false)} className="absolute right-2 top-2.5 grid size-8 place-items-center rounded-lg text-muted" aria-label="Close chats"><X className="size-4" /></button>
            {list}
          </motion.div>
        </div>
      )}

      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-3 sm:px-5">
          <Button variant="ghost" size="icon-sm" className="md:hidden" onClick={() => setListOpen(true)} aria-label="Show chats"><PanelLeft /></Button>
          <p className="min-w-0 flex-1 truncate text-[0.9375rem] font-semibold">{active ? active.title : "New chat"}</p>
          {today && (
            <p className="text-[0.75rem] tabular-nums text-muted">
              {today.limit === null ? "Unlimited today" : `${today.remaining ?? 0} of ${today.limit} left today`}
            </p>
          )}
          {active && <Button variant="secondary" size="sm" onClick={startNew}><MessageSquarePlus /> New</Button>}
        </div>

        <div ref={scroller} className="flex-1 overflow-y-auto" aria-live="polite">
          {!active ? (
            <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center px-5 py-10">
              <RaynucOrb className="size-14" />
              <h1 className="display mt-6 text-[2rem] font-bold leading-tight sm:text-[2.5rem]">{greeting(user?.name || "there")}</h1>
              <p className="mt-3 max-w-lg text-[0.9375rem] leading-relaxed text-muted">
                Ask about a topic, a formula or an MCQ you can&apos;t crack. Raynuc explains step by step. To ask about a specific question, use the Raynuc button while you practise.
              </p>
              <div className="mt-8 grid gap-2 sm:grid-cols-2">
                {suggestions.map((s) => (
                  <button
                    key={s.text}
                    onClick={() => void send(s.text)}
                    disabled={outOfQuota || pending}
                    className="flex flex-col items-start gap-1.5 rounded-xl border border-line bg-surface px-4 py-3.5 text-left transition-colors hover:border-line-strong hover:bg-surface-2 disabled:opacity-50"
                  >
                    <span className="rounded-md bg-brand-soft px-1.5 py-0.5 text-[0.6875rem] font-semibold text-brand">{s.subject}</span>
                    <span className="text-[0.875rem] leading-snug">{s.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-2xl space-y-6 px-5 py-8">
              {active.messages.map((m, i) => (
                <div key={i} className={cn("flex gap-3", m.role === "user" ? "justify-end" : "justify-start")}>
                  {m.role === "assistant" && <RaynucOrb className="mt-0.5 size-7" />}
                  <div
                    className={cn(
                      "relative max-w-[85%] text-[0.9375rem] leading-relaxed",
                      m.role === "user" ? "rounded-[20px] rounded-br-md bg-brand px-4 py-2.5 text-brand-fg" : "pt-0.5",
                      m.error && "rounded-2xl bg-danger-bg px-4 py-3",
                    )}
                  >
                    {m.role === "user" && <ReactionBadge emoji={m.reaction} side="left" label={`Raynuc reacted: ${reactionLabel(m.reaction)}`} />}
                    {m.role === "assistant" && !m.error ? (
                      <TypeOut text={m.content} animate={!!m.fresh} onDone={() => patchChat(active.id, (c) => ({ ...c, messages: c.messages.map((x, j) => (j === i ? { ...x, fresh: false } : x)) }))} />
                    ) : (
                      <span className="whitespace-pre-line">{m.content}</span>
                    )}
                    {m.error === "limit" && <Link href="/billing?upgrade=pro" className="mt-2 block text-[0.8125rem] font-semibold text-brand">See Pro</Link>}
                    {m.role === "assistant" && !m.error && !m.fresh && (
                      <ReactionPicker
                        value={m.reaction}
                        onChange={(emoji) => patchChat(active.id, (c) => ({ ...c, messages: c.messages.map((x, j) => (j === i ? { ...x, reaction: emoji } : x)) }))}
                      />
                    )}
                  </div>
                </div>
              ))}
              {pending && (
                <div className="flex items-end gap-3">
                  <RaynucOrb className="size-7" />
                  <TypingDots />
                </div>
              )}
            </div>
          )}
        </div>

        <form
          className="shrink-0 px-3 pb-2 sm:px-5 sm:pb-5"
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
        >
          <div className="mx-auto max-w-2xl">
            {outOfQuota && (
              <p className="mb-2 px-1 text-[0.8125rem] text-muted">
                You&apos;ve used today&apos;s questions. <Link href="/billing?upgrade=pro" className="font-semibold text-brand">Get more with Pro</Link>
              </p>
            )}
            {aiOff && <p className="mb-2 px-1 text-[0.8125rem] text-muted">Raynuc is switched off right now. Try again later.</p>}
            <div className="rounded-2xl border border-line-strong bg-surface transition-colors focus-within:border-brand">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void send(input);
                  }
                }}
                rows={1}
                maxLength={2000}
                disabled={outOfQuota || !!aiOff}
                placeholder="Ask Raynuc about a topic, formula or MCQ"
                aria-label="Message Raynuc"
                className="block max-h-40 min-h-12 w-full resize-none bg-transparent px-4 pt-3.5 pb-1 text-[0.9375rem] leading-relaxed placeholder:text-subtle focus:outline-none disabled:cursor-not-allowed"
              />
              <div className="flex items-center justify-between gap-2 px-2.5 pb-2.5">
                <span className="pl-1.5 text-[0.75rem] text-subtle">
                  <span className="hidden sm:inline">Enter to send, Shift + Enter for a new line</span>
                </span>
                <button
                  type="submit"
                  disabled={!input.trim() || pending || outOfQuota}
                  aria-label="Send"
                  className="grid size-9 place-items-center rounded-full bg-brand text-brand-fg transition-colors hover:bg-brand-hover disabled:bg-surface-3 disabled:text-subtle"
                >
                  <ArrowUp className="size-[1.1rem]" strokeWidth={2.4} />
                </button>
              </div>
            </div>
            <p className="mt-1.5 text-center text-[0.6875rem] text-subtle">Raynuc runs on open models and can be wrong. Check important steps against your notes.</p>
          </div>
        </form>
      </section>
    </div>
  );
}

export function RaynucChatPage() {
  const { status } = useAuth();
  if (status === "loading") {
    return <div className="grid min-h-[60vh] place-items-center"><Loader2 className="size-5 animate-spin text-muted" aria-label="Loading" /></div>;
  }
  if (status !== "authenticated") {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-6 text-center">
        <RaynucOrb className="size-14" />
        <h1 className="display mt-6 text-[2rem] font-bold">Meet Raynuc</h1>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
          Your study partner explains topics, formulas and MCQs step by step. Create a free account to start asking.
        </p>
        <div className="mt-6 flex gap-2">
          <Button asChild size="lg"><Link href="/signup">Start free</Link></Button>
          <Button asChild size="lg" variant="secondary"><Link href="/login?next=/raynuc">Log in</Link></Button>
        </div>
      </div>
    );
  }
  return <ChatInner />;
}
