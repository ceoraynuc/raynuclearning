"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookmarkX, Bookmark as BookmarkIcon, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import type { Bookmark } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MathText } from "@/components/ui/math-text";
import { Container, PageHeader } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { cn, formatDate } from "@/lib/utils";

export function BookmarksList() {
  const q = useQuery({ queryKey: ["bookmarks"], queryFn: api.bookmarks });
  const [subject, setSubject] = useState<string>("all");
  const subjects = [...new Set((q.data ?? []).map((b) => b.question.subject.name))];
  const rows = (q.data ?? []).filter((b) => subject === "all" || b.question.subject.name === subject);

  return (
    <Container className="pb-10">
      <PageHeader
        eyebrow="Practice"
        title="Bookmarks"
        description="Questions you saved to revisit. Review the answer and explanation, then remove them once you've got them."
        actions={<Button asChild variant="secondary"><Link href="/practice">Practice more</Link></Button>}
      />
      {subjects.length > 1 && (
        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by subject">
          {["all", ...subjects].map((s) => (
            <button
              key={s}
              aria-pressed={subject === s}
              onClick={() => setSubject(s)}
              className={cn("h-8 rounded-full border px-3 text-xs font-medium transition", subject === s ? "border-ink bg-ink text-ink-fg" : "border-line text-muted hover:text-fg")}
            >
              {s === "all" ? `All (${q.data?.length ?? 0})` : s}
            </button>
          ))}
        </div>
      )}
      <div className="mt-6 flex flex-col gap-4">
        {q.isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-2xl" />)
        ) : q.isError ? (
          <ErrorState error={q.error} onRetry={() => q.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState icon={BookmarkIcon} title="No bookmarks yet" description="Tap the bookmark icon on any practice question to save it here." action={<Button asChild size="sm"><Link href="/practice">Start practising</Link></Button>} />
        ) : (
          rows.map((b) => <BookmarkCard key={b.id} b={b} />)
        )}
      </div>
    </Container>
  );
}

function BookmarkCard({ b }: { b: Bookmark }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const remove = useMutation({
    mutationFn: () => api.unbookmark(b.question.id),
    onSuccess: () => {
      qc.setQueryData<Bookmark[]>(["bookmarks"], (old) => old?.filter((x) => x.id !== b.id));
      toast.success("Bookmark removed");
    },
    onError: (e) => toast.error((e as Error).message),
  });
  const q = b.question;
  const revealed = !!q.correct_option;

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline">{q.subject.name}</Badge>
          <Badge>{q.topic.name}</Badge>
          <Badge className="capitalize">{q.difficulty}</Badge>
        </div>
        <Button variant="ghost" size="icon-sm" aria-label="Remove bookmark" loading={remove.isPending} onClick={() => remove.mutate()}>
          {!remove.isPending && <BookmarkX />}
        </Button>
      </div>
      <MathText as="div" text={q.stem} className="mt-4 text-[15px] leading-relaxed" />
      {q.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={q.image_url} alt="Question figure" className="mt-3 max-h-64 rounded-lg border border-line" />
      )}
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {q.options.map((o) => {
          const correct = open && revealed && o.key === q.correct_option;
          return (
            <li key={o.key} className={cn("flex gap-3 rounded-xl border px-3.5 py-2.5 text-sm", correct ? "border-success bg-success-bg" : "border-line")}>
              <span className={cn("font-mono text-xs leading-6", correct ? "text-success" : "text-subtle")}>{o.key}</span>
              <MathText text={o.text} />
            </li>
          );
        })}
      </ul>
      {b.note && <p className="mt-3 text-sm text-muted">Note: {b.note}</p>}
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
        <span className="text-xs text-subtle">Saved {formatDate(b.created_at)}</span>
        {revealed && (
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="inline-flex items-center gap-1 text-sm font-medium">
            {open ? "Hide answer" : "Show answer"} <ChevronDown className={cn("size-4 transition", open && "rotate-180")} />
          </button>
        )}
      </div>
      {open && revealed && (
        <div className="mt-4 rounded-xl bg-surface-2 p-4 text-sm">
          <p className="font-medium">Correct answer: {q.correct_option}</p>
          {q.explanation && <MathText as="div" text={q.explanation} className="mt-2 leading-relaxed text-muted" />}
        </div>
      )}
    </Card>
  );
}
