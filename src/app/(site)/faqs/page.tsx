import Link from "next/link";
import type { Metadata } from "next";
import { serverGet } from "@/lib/api/server";
import type { Faq } from "@/lib/api/types";
import { Container, PageHeader } from "@/components/ui/section";
import { Accordion } from "@/components/ui/accordion";
import { EmptyState, ErrorState } from "@/components/ui/states";

export const metadata: Metadata = {
  alternates: { canonical: "/faqs" },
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
        description={<>Can&apos;t find your answer? <Link href="/contact" className="font-medium text-brand hover:underline">Contact us</Link>.</>}
      />
      <div className="max-w-3xl space-y-12 pb-10">
        {error ? (
          <ErrorState error={error} />
        ) : groups.size === 0 ? (
          <EmptyState title="No FAQs yet" />
        ) : (
          [...groups.entries()].map(([cat, items]) => (
            <section key={cat} aria-labelledby={`faq-${cat}`}>
              <h2 id={`faq-${cat}`} className="mb-4 text-[1.1875rem] font-semibold tracking-[-0.015em]">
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
