"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, RotateCcw, Shuffle, X } from "lucide-react";
import { api, ApiError } from "@/lib/api/client";
import type { Flashcard } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState, ProLock } from "@/components/ui/states";
import { cn } from "@/lib/utils";

export function FlashcardStudy({ slug }: { slug: string }) {
  const { status } = useAuth();
  const q = useQuery({ queryKey: ["deck", slug, status], queryFn: () => api.deck(slug), enabled: status !== "loading" });

  if (q.isPending)
    return (
      <div className="mt-10 space-y-4" aria-busy="true">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="mx-auto h-72 w-full max-w-xl rounded-3xl" />
      </div>
    );
  if (q.isError) {
    const e = q.error as ApiError;
    if (e.code === "pro_required") return <ProLock what="this flashcard deck" className="mt-10" />;
    return <ErrorState className="mt-10" title={e.status === 404 ? "Deck not found" : undefined} error={e} onRetry={e.status === 404 ? undefined : () => q.refetch()} />;
  }
  const deck = q.data;
  if (deck.locked) return <ProLock what="this flashcard deck" className="mt-10" />;

  return (
    <div className="pb-10">
      <Link href="/library?type=flashcards" className="mt-8 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Flashcards
      </Link>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-subtle">Flashcards{deck.subject && ` · ${deck.subject}`}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{deck.title}</h1>
          {deck.description && <p className="mt-2 text-muted">{deck.description}</p>}
        </div>
        {deck.is_sample && <Badge>Sample deck</Badge>}
      </div>
      {deck.cards.length === 0 ? (
        <EmptyState className="mt-8" title="This deck has no cards yet" />
      ) : (
        <Study key={deck.slug} cards={deck.cards} />
      )}
    </div>
  );
}

function Study({ cards: original }: { cards: Flashcard[] }) {
  const [order, setOrder] = useState(() => original.map((_, i) => i));
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [marks, setMarks] = useState<Record<number, "know" | "learning">>({});
  const [dir, setDir] = useState(1);

  const card = original[order[idx]];
  const know = useMemo(() => Object.values(marks).filter((m) => m === "know").length, [marks]);
  const learning = useMemo(() => Object.values(marks).filter((m) => m === "learning").length, [marks]);
  const done = Object.keys(marks).length;

  const go = useCallback(
    (d: number) => {
      setDir(d);
      setFlipped(false);
      setIdx((i) => Math.min(original.length - 1, Math.max(0, i + d)));
    },
    [original.length],
  );
  const mark = (m: "know" | "learning") => {
    setMarks((s) => ({ ...s, [card.id]: m }));
    if (idx < original.length - 1) go(1);
  };
  const shuffle = () => {
    const a = original.map((_, i) => i);
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    setOrder(a);
    setIdx(0);
    setFlipped(false);
  };
  const reset = () => {
    setMarks({});
    setIdx(0);
    setFlipped(false);
    setOrder(original.map((_, i) => i));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input,textarea,select")) return;
      if (e.key === " " || e.key === "Enter") {
        if (t.closest("button") && e.key === "Enter") return;
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  return (
    <div className="mx-auto mt-8 max-w-xl">
      <div className="flex items-center justify-between text-sm">
        <span className="tabular-nums text-muted">Card {idx + 1} of {original.length}</span>
        <span className="flex gap-3 tabular-nums">
          <span className="text-success">Know it: {know}</span>
          <span className="text-warn">Still learning: {learning}</span>
        </span>
      </div>
      <Progress value={(done / original.length) * 100} className="mt-3" label="Cards reviewed" />

      <div className="relative mt-6 h-72 [perspective:1200px] sm:h-80">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.button
            key={card.id}
            type="button"
            custom={dir}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.2 }}
            onClick={() => setFlipped((f) => !f)}
            aria-label={flipped ? "Show front of card" : "Show answer"}
            className="absolute inset-0 block w-full text-left"
          >
            <div
              className="relative size-full transition-transform duration-500 [transform-style:preserve-3d]"
              style={{ transform: flipped ? "rotateY(180deg)" : "none" }}
            >
              <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-line bg-surface p-8 text-center shadow-soft [backface-visibility:hidden]">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">Front</p>
                <p className="mt-4 font-display text-4xl tracking-tight sm:text-5xl">{card.front}</p>
                <p className="absolute bottom-5 text-xs text-subtle">Tap or press Space to flip</p>
              </div>
              <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-ink bg-ink p-8 text-center text-ink-fg [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <p className="text-lg leading-relaxed sm:text-xl">{card.back}</p>
                {card.example && <p className="mt-4 text-sm italic opacity-70">“{card.example}”</p>}
              </div>
            </div>
          </motion.button>
        </AnimatePresence>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => mark("learning")} className={cn(marks[card.id] === "learning" && "border-warn")}>
          <X /> Still learning
        </Button>
        <Button variant="secondary" onClick={() => mark("know")} className={cn(marks[card.id] === "know" && "border-success")}>
          <Check /> Know it
        </Button>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => go(-1)} disabled={idx === 0} aria-label="Previous card"><ChevronLeft /></Button>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={shuffle}><Shuffle /> Shuffle</Button>
          <Button variant="ghost" size="sm" onClick={reset}><RotateCcw /> Restart</Button>
        </div>
        <Button variant="ghost" size="icon" onClick={() => go(1)} disabled={idx === original.length - 1} aria-label="Next card"><ChevronRight /></Button>
      </div>
      <p className="mt-4 text-center text-xs text-subtle">Keyboard: Space to flip · ← → to move</p>
      {done === original.length && (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-5 text-center">
          <p className="font-medium">Deck complete — {know} known, {learning} still learning.</p>
          <Button className="mt-3" size="sm" variant="secondary" onClick={reset}><RotateCcw /> Study again</Button>
        </div>
      )}
    </div>
  );
}
