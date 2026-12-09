import Link from "next/link";
import type { Metadata } from "next";
import { serverGet } from "@/lib/api/server";
import type { Faq } from "@/lib/api/types";
import { Container, PageHeader } from "@/components/ui/section";
import { Accordion } from "@/components/ui/accordion";
import { EmptyState, ErrorState } from "@/components/ui/states";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers about practice, adaptive tests, mocks, Raynuc AI, plans and payments.",
};

const categoryLabel: Record<string, string> = {
  general: "General",
  practice: "Practice & mocks",
  ai: "Raynuc AI",
  billing: "Plans & payments",
  events: "Events",
  account: "Account",
};

export default async function FaqsPage() {
  const { data, error } = await serverGet<Faq[]>("/faqs", 300);
  const groups = new Map<string, Faq[]>();
  for (const f of data ?? []) {
    const k = f.category || "general";
    groups.set(k, [...(groups.get(k) ?? []), f]);
  }
  return (
    <Container>
      <PageHeader
        eyebrow="Help"
        title="Frequently asked questions"
        description={<>Can&apos;t find your answer? <Link href="/contact" className="underline underline-offset-4">Contact us</Link>.</>}
      />
      <div className="max-w-3xl space-y-10 py-10">
        {error ? (
          <ErrorState error={error} />
        ) : groups.size === 0 ? (
          <EmptyState title="No FAQs yet" />
        ) : (
          [...groups.entries()].map(([cat, items]) => (
            <section key={cat} aria-labelledby={`faq-${cat}`}>
              <h2 id={`faq-${cat}`} className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">
                {categoryLabel[cat] ?? cat}
              </h2>
              <Accordion items={items.map((f) => ({ id: f.id, q: f.question, a: f.answer }))} />
            </section>
          ))
        )}
      </div>
    </Container>
  );
}
