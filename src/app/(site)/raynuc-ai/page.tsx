import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Brain, Lock, MessageSquare, PanelRight, ShieldCheck, Sparkles } from "lucide-react";
import { serverGet } from "@/lib/api/server";
import type { Plan } from "@/lib/api/types";
import { Container, PageHeader, SectionTitle } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { AiUsageWidget } from "./usage-widget";

export const metadata: Metadata = {
  title: "Raynuc AI study partner",
  description: "Raynuc explains any question step by step, sits beside you while you practise, and stays silent during live mocks until you submit.",
};

const points = [
  { icon: Sparkles, t: "Explain with Raynuc", d: "Answer wrong and one tap gives you a step-by-step walk-through — what the question asks, the rule it needs, and why your option doesn't fit." },
  { icon: PanelRight, t: "A side panel, not a new tab", d: "Raynuc slides in beside the question you're on. It already knows the question and options, so you just ask." },
  { icon: MessageSquare, t: "Ask follow-ups", d: "Still confused? Ask for a simpler version, a similar example or the shortcut trick — in the same conversation." },
  { icon: ShieldCheck, t: "Exam-safe", d: "During a live mock or event Raynuc can't see the answer key and won't explain. It opens up the moment you submit." },
  { icon: Brain, t: "Open-weight models", d: "Raynuc runs on open models (like Llama, Qwen or Mistral) — self-hosted or through a hosted provider — not on a closed black box." },
  { icon: Lock, t: "Fair daily limits", d: "Every plan gets a daily allowance of Raynuc questions so the service stays fast and free for everyone." },
];

export default async function RaynucAiPage() {
  const { data: plans } = await serverGet<Plan[]>("/plans", 300);
  return (
    <Container>
      <PageHeader
        eyebrow="Raynuc AI"
        title={<>The study partner that <span className="font-display font-normal italic">explains, not just answers.</span></>}
        description="Raynuc sits next to every practice question. Get a worked explanation the moment you miss one — and keep asking until it clicks."
        actions={<Button asChild><Link href="/practice">Try it in practice <ArrowRight /></Link></Button>}
      />

      <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line py-0 sm:grid-cols-2 lg:grid-cols-3 mt-10">
        {points.map((p) => (
          <div key={p.t} className="bg-surface p-6 sm:p-7">
            <p.icon className="size-5" aria-hidden />
            <h2 className="mt-5 font-semibold">{p.t}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{p.d}</p>
          </div>
        ))}
      </div>

      <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <SectionTitle eyebrow="Daily allowance" title="How many questions can I ask?" description="Limits reset every day. They're set per plan and shown in the panel while you practise." />
        <div className="space-y-4">
          <AiUsageWidget />
          {plans && plans.length > 0 ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {plans.map((p) => (
                <li key={p.id} className="rounded-2xl border border-line bg-surface p-5">
                  <p className="text-sm text-muted">{p.name}</p>
                  <p className="mt-1 font-display text-4xl leading-none">
                    {p.limits.daily_ai_requests === null ? "Unlimited" : p.limits.daily_ai_requests}
                  </p>
                  <p className="mt-1 text-xs text-subtle">Raynuc questions per day</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Plan limits couldn&apos;t be loaded right now.</p>
          )}
          <Button asChild variant="secondary"><Link href="/pricing">Compare plans</Link></Button>
        </div>
      </section>

      <section className="mt-16 rounded-3xl border border-line bg-surface-2 p-7 sm:p-10">
        <h2 className="text-xl font-semibold tracking-tight">A note on accuracy</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          Raynuc is given the question, the options, your answer, the correct answer and our written explanation before it replies, which keeps
          it grounded. It can still make mistakes — if something looks off, check the written explanation and report the question so our team
          can review it.
        </p>
      </section>
    </Container>
  );
}
