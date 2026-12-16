import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { serverGet } from "@/lib/api/server";
import type { Faq, Plan } from "@/lib/api/types";
import { Container } from "@/components/ui/section";
import { PlanCards } from "@/components/pricing/plan-cards";
import { Accordion } from "@/components/ui/accordion";
import { ErrorState } from "@/components/ui/states";

export const metadata: Metadata = {
  alternates: { canonical: "/pricing" },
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
    { label: "Grand tests (university mocks)", get: (p) => accessText(p.limits.mocks) },
    { label: "Library (notes, sheets, papers, flashcards)", get: (p) => accessText(p.limits.library) },
    { label: "Prepathon & Mockathon events", get: (p) => accessText(p.limits.events) },
    { label: "Analytics & Study next", get: () => true },
  ];

  return (
    <Container>
      <div className="mx-auto max-w-2xl pb-4 pt-14 text-center sm:pt-20">
        <p className="text-sm font-semibold text-brand">Pricing</p>
        <h1 className="display mt-2 text-[2.5rem] font-bold text-balance sm:text-[3.75rem]">Two plans. Both honest.</h1>
        <p className="mt-4 text-[1.0625rem] leading-relaxed text-muted">
          Free has daily limits and no end date. Pro unlocks everything for 30 days at a time. Pay by JazzCash, Easypaisa or bank transfer.
        </p>
      </div>
      {error || !plans ? (
        <div className="py-10"><ErrorState error={error} /></div>
      ) : (
        <>
          <PlanCards plans={plans} className="mx-auto max-w-[880px] py-12" />

          <section aria-labelledby="compare" className="mx-auto max-w-[880px]">
            <h2 id="compare" className="display text-[1.75rem] font-bold">Compare plans</h2>
            <div className="mt-5 overflow-x-auto rounded-[24px] bg-surface shadow-sm ring-1 ring-line">
              <table className="w-full min-w-[520px] text-[0.875rem]">
                <thead>
                  <tr className="text-left">
                    <th className="px-6 py-4 font-medium text-muted">What you get</th>
                    {plans.map((p) => <th key={p.id} className={`px-6 py-4 font-semibold ${p.is_free ? "" : "text-brand"}`}>{p.name}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.label} className="border-t border-line">
                      <td className="px-6 py-3.5 text-muted">{r.label}</td>
                      {plans.map((p) => {
                        const v = r.get(p);
                        return (
                          <td key={p.id} className="px-6 py-3.5 font-medium">
                            {v === true ? <Check className="size-4 text-brand" aria-label="Included" /> : v === false ? <Minus className="size-4 text-subtle" aria-label="Not included" /> : v}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mx-auto mt-20 max-w-[880px]">
            <h2 className="display text-[1.75rem] font-bold">How paying works</h2>
            <ol className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                { t: "Send the payment", d: "Pay by JazzCash, Easypaisa or bank transfer to the account shown on your billing page." },
                { t: "Upload the receipt", d: "Add the transaction ID and a screenshot or PDF of the receipt." },
                { t: "We switch on Pro", d: "Our team checks the payment and activates Pro for 30 days. Follow the status on your billing page." },
              ].map((st, i) => (
                <li key={st.t} className="rounded-[20px] bg-surface-2 p-6">
                  <span className="grid size-8 place-items-center rounded-full bg-brand text-[0.8125rem] font-bold text-brand-fg">{i + 1}</span>
                  <p className="mt-4 text-[0.9375rem] font-semibold">{st.t}</p>
                  <p className="mt-1.5 text-[0.875rem] leading-relaxed text-muted">{st.d}</p>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}

      {billingFaqs.length > 0 && (
        <section className="mx-auto mt-20 grid max-w-[880px] gap-8 lg:grid-cols-[1fr_1.6fr]">
          <h2 className="display text-[1.75rem] font-bold">Payments and plans</h2>
          <Accordion items={billingFaqs.map((f) => ({ id: f.id, q: f.question, a: f.answer }))} />
        </section>
      )}
    </Container>
  );
}
