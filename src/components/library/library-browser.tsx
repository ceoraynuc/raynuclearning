"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Layers, Lock, Search } from "lucide-react";
import { api } from "@/lib/api/client";
import type { FlashcardDeck, LibraryItem } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Input, NativeSelect } from "@/components/ui/input";
import { CardGridSkeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { cn, libraryTypeLabel } from "@/lib/utils";
import { TypeIcon, libraryTypeIcon } from "./type-icon";

const TABS = [
  { key: "all", label: "All" },
  { key: "note", label: "Notes" },
  { key: "slide", label: "Slides" },
  { key: "lecture", label: "Lectures" },
  { key: "formula_sheet", label: "Formula sheets" },
  { key: "past_paper", label: "Past papers" },
  { key: "flashcards", label: "Flashcards" },
] as const;

const emptyCopy: Record<string, string> = {
  all: "No library items match these filters.",
  note: "No notes match these filters yet.",
  slide: "No slides yet — they'll appear here as our team uploads them.",
  lecture: "No lectures yet — recorded lectures are on the way.",
  formula_sheet: "No formula sheets match these filters yet.",
  past_paper: "No past papers yet. We only publish papers we're allowed to share.",
};

export function LibraryBrowser() {
  const sp = useSearchParams();
  const router = useRouter();
  const { status } = useAuth();
  const initial = TABS.some((t) => t.key === sp.get("type")) ? (sp.get("type") as string) : "all";
  const [tab, setTab] = useState<string>(initial);
  const [subject, setSubject] = useState(sp.get("subject") ?? "");
  const [access, setAccess] = useState("");
  const [q, setQ] = useState("");
  const dq = useDeferredValue(q.trim());

  const selectTab = (k: string) => {
    setTab(k);
    const p = new URLSearchParams(sp.toString());
    if (k === "all") p.delete("type");
    else p.set("type", k);
    router.replace(`/library${p.size ? `?${p}` : ""}`, { scroll: false });
  };

  const subjects = useQuery({ queryKey: ["subjects"], queryFn: api.subjects, staleTime: 10 * 60_000 });
  const ready = status !== "loading";
  const items = useQuery({
    queryKey: ["library", tab, subject, access, dq, status],
    queryFn: () => api.library({ type: tab === "all" ? undefined : tab, subject: subject || undefined, access: access || undefined, q: dq || undefined }),
    enabled: ready && tab !== "flashcards",
  });
  const decks = useQuery({ queryKey: ["decks", status], queryFn: api.decks, enabled: ready && tab === "flashcards" });

  const subjectName = subjects.data?.find((s) => s.slug === subject)?.name;
  const filteredDecks = (decks.data ?? []).filter(
    (d) =>
      (!subjectName || d.subject === subjectName) &&
      (!access || d.access === access) &&
      (!dq || `${d.title} ${d.description ?? ""}`.toLowerCase().includes(dq.toLowerCase())),
  );

  return (
    <div className="mt-8">
      <div role="tablist" aria-label="Library type" className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => selectTab(t.key)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition",
              tab === t.key ? "border-ink bg-ink text-ink-fg" : "border-line bg-surface text-muted hover:border-line-strong hover:text-fg",
            )}
          >
            {t.key !== "all" && <TypeIcon type={t.key} className="size-3.5" />}
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_200px_160px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notes, sheets, decks…" aria-label="Search the library" className="pl-10" />
        </div>
        <NativeSelect value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Filter by subject">
          <option value="">All subjects</option>
          {subjects.data?.map((s) => (
            <option key={s.slug} value={s.slug}>{s.name}</option>
          ))}
        </NativeSelect>
        <NativeSelect value={access} onChange={(e) => setAccess(e.target.value)} aria-label="Filter by access">
          <option value="">Free & Pro</option>
          <option value="free">Free only</option>
          <option value="pro">Pro only</option>
        </NativeSelect>
      </div>

      <div className="mt-6">
        {tab === "flashcards" ? (
          decks.isPending ? (
            <CardGridSkeleton count={3} />
          ) : decks.isError ? (
            <ErrorState error={decks.error} onRetry={() => decks.refetch()} />
          ) : filteredDecks.length === 0 ? (
            <EmptyState icon={Layers} title="No flashcard decks match" description="Try another subject or clear the search." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDecks.map((d) => <DeckCard key={d.slug} deck={d} />)}
            </div>
          )
        ) : items.isPending ? (
          <CardGridSkeleton />
        ) : items.isError ? (
          <ErrorState error={items.error} onRetry={() => items.refetch()} />
        ) : items.data.data.length === 0 ? (
          <EmptyState icon={libraryTypeIcon[tab] ?? libraryTypeIcon.note} title="Nothing here yet" description={emptyCopy[tab]} />
        ) : (
          <>
            <p className="mb-3 text-xs text-subtle">{items.data.meta?.total ?? items.data.data.length} items</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.data.data.map((i) => <ItemCard key={i.slug} item={i} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** A readable one-line preview: skip descriptions that are really tables or formulas. */
function previewOf(text: string | null) {
  const t = (text ?? "").trim();
  if (!t || /\|/.test(t) || /\$/.test(t) || /^-{3,}/m.test(t)) return "";
  return t.replace(/[#*_`>]+/g, "").replace(/\s+/g, " ").trim();
}

function ItemCard({ item }: { item: LibraryItem }) {
  const preview = previewOf(item.description);
  return (
    <Link
      href={`/library/${item.slug}`}
      className="group flex flex-col rounded-[20px] bg-surface p-5 shadow-sm ring-1 ring-line transition hover:shadow-soft hover:ring-line-strong"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
          <TypeIcon type={item.type} className="size-[18px]" />
        </span>
        <div className="flex flex-wrap justify-end gap-1">
          {item.is_sample && <Badge>Sample</Badge>}
          {item.access === "pro" ? <Badge variant="pro">{item.locked && <Lock />}Pro</Badge> : <Badge variant="outline">Free</Badge>}
        </div>
      </div>
      <p className="mt-4 flex flex-wrap gap-x-2 text-[0.7812rem] font-medium text-muted">
        <span>{libraryTypeLabel[item.type] ?? item.type}</span>
        {item.subject && <span className="text-subtle">{item.subject.name}</span>}
      </p>
      <h3 className="mt-1 text-[1rem] font-semibold leading-snug tracking-[-0.01em]">{item.title}</h3>
      {preview && <p className="mt-2 line-clamp-2 text-sm text-muted">{preview}</p>}
      <div className="mt-auto flex flex-wrap gap-x-3 pt-4 text-xs text-subtle">
        {item.topic && <span>{item.topic.name}</span>}
        {item.entry_test && <span>{item.entry_test.short_name}</span>}
        {item.year && <span>{item.year}</span>}
      </div>
    </Link>
  );
}

function DeckCard({ deck }: { deck: FlashcardDeck }) {
  return (
    <Link
      href={`/library/flashcards/${deck.slug}`}
      className="group relative flex flex-col rounded-2xl border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-soft"
    >
      <div aria-hidden className="absolute inset-x-5 -top-1.5 h-3 rounded-t-xl border border-b-0 border-line bg-surface-2" />
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-10 place-items-center rounded-xl border border-line bg-surface-2">
          <Layers className="size-[18px]" aria-hidden />
        </span>
        <div className="flex gap-1">
          {deck.is_sample && <Badge>Sample</Badge>}
          {deck.access === "pro" ? <Badge variant="ink">{deck.locked && <Lock />}Pro</Badge> : <Badge variant="outline">Free</Badge>}
        </div>
      </div>
      <p className="mt-4 flex flex-wrap gap-x-2 text-[0.7812rem] font-medium text-muted"><span>Flashcards</span>{deck.subject && <span className="text-subtle">{deck.subject}</span>}</p>
      <h3 className="mt-1.5 font-semibold tracking-tight">{deck.title}</h3>
      {deck.description && <p className="mt-2 line-clamp-2 text-sm text-muted">{deck.description}</p>}
      <p className="mt-auto pt-4 text-xs text-subtle">{deck.cards_count} cards</p>
    </Link>
  );
}
