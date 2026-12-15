import Link from "next/link";
import type { Metadata } from "next";
import { Brain, Lock, MessageSquare, PanelRight, ShieldCheck, Sparkles } from "lucide-react";
import { serverGet } from "@/lib/api/server";
import type { Plan } from "@/lib/api/types";
import { Container } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { MathText } from "@/components/ui/math-text";
import { RaynucMark } from "@/components/site/logo";
import { AiUsageWidget } from "./usage-widget";

export const metadata: Metadata = {
  alternates: { canonical: "/raynuc-ai" },
  title: "Raynuc AI study partner",
  description: "Raynuc explains any question step by step, sits beside you while you practise, and stays silent during live tests until you submit.",
};

const points = [
  { icon: Sparkles, t: "Explain with Raynuc", d: "Answer wrong and one tap gives you a walk-through: what the question asks, the rule it needs, and why your option doesn't fit." },
  { icon: PanelRight, t: "Beside the question", d: "Raynuc slides in next to the question you're on. It already knows the question and the options, so you just ask." },
  { icon: MessageSquare, t: "Follow-ups", d: "Ask for a simpler version, a similar example or a shortcut, in the same conversation." },
  { icon: ShieldCheck, t: "Exam-safe", d: "During a live grand test or event Raynuc can't see the answer key and won't explain. It opens up the moment you submit." },
  { icon: Brain, t: "Open-weight models", d: "Raynuc runs on open models such as Llama, Qwen or Mistral, self-hosted or through a hosted provider." },
  { icon: Lock, t: "Fair daily limits", d: "Every plan has a daily allowance of Raynuc questions so the service stays fast for everyone." },
];

export default async function RaynucAiPage() {
  const { data: plans } = await serverGet<Plan[]>("/plans", 300);
  return (
    <>
      <section className="relative overflow-hidden bg-[#0b0e14] text-white">
        <div className="pointer-events-none absolute -right-48 -top-48 size-[640px] rounded-full bg-[radial-gradient(circle,rgb(123_77_255/0.35),transparent_65%)]" aria-hidden />
        <div className="pointer-events-none absolute -bottom-64 -left-24 size-[640px] rounded-full bg-[radial-gradient(circle,rgb(34_81_255/0.3),transparent_65%)]" aria-hidden />
        <Container className="relative grid items-center gap-14 py-20 sm:py-28 lg:grid-cols-[1fr_1fr]">
          <div>
            <RaynucMark className="size-14" />
            <h1 className="display mt-8 text-[44px] font-extrabold text-balance sm:text-[64px]">Meet Raynuc, the study partner that shows its working.</h1>
            <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-white/70">
              Raynuc sits next to every practice question. Miss one and it explains the solution step by step, then keeps going until it clicks.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="xl" variant="raynuc"><Link href="/practice">Try it in practice</Link></Button>
              <Button asChild size="xl" className="bg-white/10 text-white shadow-none ring-1 ring-white/15 hover:bg-white/15"><Link href="/raynuc">Open Raynuc chat</Link></Button>
            </div>
          </div>

          <div className="rounded-[28px] bg-white/[0.06] p-5 ring-1 ring-white/10 backdrop-blur sm:p-6" aria-label="Example Raynuc explanation">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <span className="grid size-9 place-items-center rounded-full bg-raynuc"><Sparkles className="size-4" /></span>
              <div className="leading-tight">
                <p className="text-[14px] font-semibold">Raynuc</p>
                <p className="text-[12px] text-white/55">Looking at question 4, Kinematics</p>
              </div>
            </div>
            <p className="mt-4 text-[15px]"><MathText text={"A car accelerates uniformly from rest to $20\\,\\text{m/s}$ in $5\\,\\text{s}$. How far does it travel?"} /></p>
            <p className="ml-auto mt-4 w-fit rounded-2xl rounded-br-md bg-white/12 px-3.5 py-2 text-[14px]">I got 100 m. What did I miss?</p>
            <div className="mt-3 rounded-2xl rounded-bl-md bg-gradient-to-br from-[#3e9a80]/35 to-[#a6e0ce]/20 p-4 text-[14px] leading-relaxed ring-1 ring-white/10">
              <ol className="list-decimal space-y-1.5 pl-4 text-white/90">
                <li><MathText text={"The car starts at rest, so its speed rises from $0$ to $20\\,\\text{m/s}$."} /></li>
                <li><MathText text={"Distance is average speed times time: $\\frac{0+20}{2} \\times 5 = 50\\,\\text{m}$."} /></li>
                <li><MathText text={"$100\\,\\text{m}$ uses the final speed for the whole 5 s, as if it never accelerated."} /></li>
              </ol>
            </div>
          </div>
        </Container>
      </section>

      <Container>
        <section className="py-20 sm:py-28">
          <h2 className="display max-w-2xl text-[32px] font-bold text-balance sm:text-[44px]">Built for practice, careful in exams.</h2>
          <ul className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {points.map((p) => (
              <li key={p.t}>
                <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand"><p.icon className="size-5" aria-hidden /></span>
                <h3 className="mt-5 text-[17px] font-semibold tracking-[-0.01em]">{p.t}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{p.d}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid gap-10 border-t border-line py-20 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="display text-[30px] font-bold sm:text-[40px]">How many questions can I ask?</h2>
            <p className="mt-3 text-[16px] leading-relaxed text-muted">Limits reset every day. They&apos;re set per plan and shown in the sidebar and in the Raynuc panel while you practise.</p>
          </div>
          <div className="space-y-4">
            <AiUsageWidget />
            {plans && plans.length > 0 ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {plans.map((p) => (
                  <li key={p.id} className={`rounded-[24px] p-6 ${p.is_free ? "bg-surface shadow-sm ring-1 ring-line" : "bg-raynuc text-white"}`}>
                    <p className={`text-[14px] font-medium ${p.is_free ? "text-muted" : "text-white/80"}`}>{p.name}</p>
                    <p className="display mt-2 text-[48px] font-bold tabular-nums">
                      {p.limits.daily_ai_requests === null ? "Unlimited" : p.limits.daily_ai_requests}
                    </p>
                    <p className={`text-[13px] ${p.is_free ? "text-subtle" : "text-white/75"}`}>Raynuc questions a day</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Plan limits couldn&apos;t be loaded right now.</p>
            )}
            <Button asChild variant="secondary"><Link href="/pricing">Compare plans</Link></Button>
          </div>
        </section>

        <section className="rounded-[28px] bg-surface-2 p-8 sm:p-10">
          <h2 className="text-[19px] font-semibold tracking-[-0.015em]">A note on accuracy</h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
            Before it replies, Raynuc is given the question, the options, your answer, the correct answer and our written explanation, which keeps it
            grounded. It can still make mistakes. If something looks off, check the written explanation and report the question so our team can review it.
          </p>
        </section>
      </Container>
    </>
  );
}
