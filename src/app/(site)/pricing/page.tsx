import Link from "next/link";
import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { serverGet } from "@/lib/api/server";
import type { Faq, Plan } from "@/lib/api/types";
import { Container, PageHeader, SectionTitle } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion } from "@/components/ui/accordion";
import { ErrorState } from "@/components/ui/states";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Start free. Raynuc Pro is Rs 399 per month: unlimited practice and adaptive tests, every university mock, the full library and more Raynuc AI.",
};

function limitText(v: number | null, unit: string) {
  return v === null ? `Unlimited` : `${v} ${unit}`;
}
function accessText(v: string) {
  return v === "all" ? "All" : v === "free_only" ? "Free only" : v;
}

export default async function PricingPage() {
  const [{ data: plans, error }, { data: faqs }] = await Promise.all([
    serverGet<Plan[]>("/plans", 300),
    serverGet<Faq[]>("/faqs", 300),
  ]);
  const billingFaqs = (faqs ?? []).filter((f) => f.category === "billing");

  const rows: { label: string; get: (p: Plan) => string | boolean }[] = [
    { label: "Practice questions per day", get: (p) => limitText(p.limits.daily_practice_questions, "/ day") },
    { label: "Adaptive tests per day", get: (p) => limitText(p.limits.daily_adaptive_tests, "/ day") },
    { label: "Raynuc AI questions per day", get: (p) => limitText(p.limits.daily_ai_requests, "/ day") },
    { label: "University mocks", get: (p) => accessText(p.limits.mocks) },
    { label: "Library (notes, sheets, papers, flashcards)", get: (p) => accessText(p.limits.library) },
    { label: "Prepathon & Mockathon events", get: (p) => accessText(p.limits.events) },
    { label: "Analytics & Study next", get: () => true },
  ];

  return (
    <Container>
      <PageHeader
        eyebrow="Pricing"
        title={<>Simple plans. <span className="font-display font-normal italic">No surprises.</span></>}
        description="Start on Free for as long as you like. Upgrade to Pro for a month at a time — pay by JazzCash, Easypaisa or bank transfer and upload your receipt."
      />
      {error || !plans ? (
        <div className="py-10"><ErrorState error={error} /></div>
      ) : (
        <>
          <div className="mx-auto grid max-w-4xl gap-5 py-12 md:grid-cols-2">
            {plans.map((p) => (
              <div key={p.id} className={`relative flex flex-col rounded-3xl border bg-surface p-7 sm:p-8 ${p.is_free ? "border-line" : "border-ink shadow-soft"}`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">{p.name}</h2>
                  {!p.is_free && <Badge variant="ink">Most complete</Badge>}
                </div>
                {p.description && <p className="mt-2 text-sm text-muted">{p.description}</p>}
                <p className="mt-6 font-display text-6xl leading-none">
                  {formatPrice(p.price, p.currency)}
                </p>
                <p className="mt-2 text-sm text-muted">{p.is_free ? "Forever" : `per ${p.duration_days} days`}</p>
                <ul className="mt-7 flex-1 space-y-3 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0" />{f}</li>
                  ))}
                </ul>
                <Button asChild size="lg" className="mt-8" variant={p.is_free ? "secondary" : "primary"}>
                  <Link href={p.is_free ? "/signup" : `/billing?upgrade=${p.slug}`}>{p.is_free ? "Start free" : `Upgrade to ${p.name}`}</Link>
                </Button>
              </div>
            ))}
          </div>

          <section aria-labelledby="compare" className="mx-auto max-w-4xl">
            <h2 id="compare" className="text-xl font-semibold tracking-tight">Compare plans</h2>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-surface">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b border-line text-left">
                    <th className="px-5 py-3 font-medium text-muted">Feature</th>
                    {plans.map((p) => <th key={p.id} className="px-5 py-3 font-semibold">{p.name}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.label} className="border-b border-line last:border-0">
                      <td className="px-5 py-3 text-muted">{r.label}</td>
                      {plans.map((p) => {
                        const v = r.get(p);
                        return (
                          <td key={p.id} className="px-5 py-3">
                            {v === true ? <Check className="size-4" aria-label="Included" /> : v === false ? <Minus className="size-4 text-subtle" aria-label="Not included" /> : v}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mx-auto mt-16 grid max-w-4xl gap-6 rounded-2xl border border-line bg-surface-2 p-6 sm:grid-cols-3 sm:p-8">
            {[
              { n: "1", t: "Send the payment", d: "Pay Rs 399 by JazzCash, Easypaisa or bank transfer to the account shown on your billing page." },
              { n: "2", t: "Upload the receipt", d: "Add the transaction ID and a screenshot or PDF of the receipt." },
              { n: "3", t: "We verify", d: "Our team checks it and activates Pro for 30 days. You can follow the status on your billing page." },
            ].map((s) => (
              <div key={s.n}>
                <span className="grid size-7 place-items-center rounded-full bg-ink text-xs font-semibold text-ink-fg">{s.n}</span>
                <p className="mt-3 font-medium">{s.t}</p>
                <p className="mt-1 text-sm text-muted">{s.d}</p>
              </div>
            ))}
          </section>
        </>
      )}

      {billingFaqs.length > 0 && (
        <section className="mx-auto mt-16 grid max-w-4xl gap-8 lg:grid-cols-[1fr_1.6fr]">
          <SectionTitle eyebrow="Billing FAQ" title="Payments & plans" />
          <Accordion items={billingFaqs.map((f) => ({ id: f.id, q: f.question, a: f.answer }))} />
        </section>
      )}
    </Container>
  );
}
