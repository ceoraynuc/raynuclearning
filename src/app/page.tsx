import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight, BarChart3, BookOpen, Brain, CalendarClock, Calculator, Check, Crosshair, Layers, Sparkles, Timer, Trophy,
} from "lucide-react";
import { serverGet } from "@/lib/api/server";
import type { EntryTest, Faq, Plan, Question, Stats } from "@/lib/api/types";
import { MathText } from "@/components/ui/math-text";
import { Container, SectionTitle } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion } from "@/components/ui/accordion";
import { nf, formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: { absolute: "Raynuc Learning — AI-powered entry test preparation" },
  description:
    "Topic-wise MCQs, adaptive tests that target your weak topics, university-pattern mocks and Raynuc, an AI study partner — for NUST, FAST, NED, GIKI, ECAT, IBA, LUMS and more.",
};

const features = [
  { icon: Layers, title: "Topic-wise practice", text: "Pick a test, a subject and a topic. Every answer gets instant feedback and a worked explanation." },
  { icon: Crosshair, title: "Adaptive tests", text: "Each adaptive test leans toward the topics you keep missing, so revision time goes where it counts." },
  { icon: Timer, title: "University-pattern mocks", text: "Full timed mocks that follow each entry test's sections, MCQ counts and negative marking." },
  { icon: BarChart3, title: "Analytics that point somewhere", text: "Accuracy by subject and topic, score history, streaks and a “Study next” list built from your mistakes." },
  { icon: BookOpen, title: "Library", text: "Notes, formula sheets, past papers, lectures and vocabulary flashcards, organised by subject." },
  { icon: Trophy, title: "Prepathon & Mockathon", text: "Scheduled national events with a live leaderboard, so you can see where you stand before test day." },
];

const adaptiveSteps = [
  { n: "01", title: "You answer", text: "Every practice answer is logged per topic — right or wrong, how long it took, and how hard the question was." },
  { n: "02", title: "We score each topic", text: "Topics are weighted by low accuracy, by how recently you last struggled, and by difficulty you haven't cleared yet." },
  { n: "03", title: "The next test bends", text: "Your next adaptive test draws more questions from the weakest topics while keeping some review of the rest." },
  { n: "04", title: "You see what to study", text: "The dashboard turns the same signal into a “Study next” list linking notes and focused practice." },
];

export default async function Home() {
  const [stats, preview, tests, plans, faqs] = await Promise.all([
    serverGet<Stats>("/stats", 60),
    serverGet<{ sample: Question[] }>("/topics/mathematics-trigonometry/preview", 3600),
    serverGet<EntryTest[]>("/entry-tests", 300),
    serverGet<Plan[]>("/plans", 300),
    serverGet<Faq[]>("/faqs", 300),
  ]);
  const s = stats.data;
  const sample = preview.data?.sample?.[0];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden />
        <Container className="relative grid gap-12 pb-16 pt-16 sm:pb-24 sm:pt-24 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
          <Badge variant="outline" className="mb-6 bg-surface">
            <Sparkles /> Now with Raynuc, your AI study partner
          </Badge>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            Prepare for your entry test{" "}
            <span className="font-display text-[1.08em] font-normal italic">the smart way.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted text-pretty sm:text-lg">
            Practice by topic, take adaptive tests that chase your weak spots, and sit full mocks built on each university&apos;s
            real pattern — with step-by-step explanations whenever you get one wrong.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/signup">
                Start practising free <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/tests">Browse entry tests</Link>
            </Button>
          </div>

          <dl className="mt-14 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
            {[
              { label: "MCQs in the bank", value: s?.questions },
              { label: "Entry tests covered", value: s?.entry_tests },
              { label: "University mocks", value: s?.mocks },
              { label: "Topics", value: s?.topics },
            ].map((x) => (
              <div key={x.label} className="bg-surface p-4 sm:p-5">
                <dt className="text-xs text-muted">{x.label}</dt>
                <dd className="mt-1.5 font-display text-3xl leading-none tabular-nums sm:text-4xl">
                  {x.value !== undefined ? nf.format(x.value) : "—"}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-subtle">
            {s ? "Live counts from our database — the bank grows every week." : "Live counts are unavailable right now."}
          </p>
          </div>

          {sample && (
            <aside aria-label="A sample question from the bank" className="relative hidden lg:block">
              <div className="rotate-[0.6deg] rounded-3xl border border-line bg-surface p-6 shadow-soft">
                <div className="flex items-center gap-2 text-xs text-muted">
                  <span className="font-mono text-fg">Q1</span>
                  <span aria-hidden>·</span>
                  {sample.subject?.name}
                  <span aria-hidden>·</span>
                  {sample.topic?.name}
                  <Badge className="ml-auto capitalize">{sample.difficulty}</Badge>
                </div>
                <MathText as="p" text={sample.stem} className="mt-4 text-[17px] leading-relaxed" />
                <ul className="mt-5 grid gap-2">
                  {sample.options.map((o) => (
                    <li key={o.key} className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-sm">
                      <span className="grid size-6 place-items-center rounded-full border border-line-strong font-mono text-xs text-muted">{o.key}</span>
                      <MathText text={o.text} />
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-right text-xs text-subtle">A real question from the bank — answer it in Practice.</p>
              </div>
              <div className="absolute -bottom-6 -left-8 flex max-w-[16rem] items-start gap-3 rounded-2xl bg-ink p-4 text-ink-fg shadow-soft">
                <Sparkles className="mt-0.5 size-4 shrink-0" />
                <p className="text-sm leading-snug">Stuck? Ask Raynuc for a hint — answers stay hidden until you try.</p>
              </div>
            </aside>
          )}
        </Container>
      </section>

      {/* Entry tests chips */}
      <section className="border-b border-line">
        <Container className="py-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">Entry tests we prepare you for</p>
          {tests.data && tests.data.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {tests.data.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/tests/${t.slug}`}
                    className="inline-flex rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-medium transition hover:border-line-strong hover:bg-surface-2"
                  >
                    {t.short_name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted">The entry-test list couldn&apos;t be loaded. <Link className="underline" href="/tests">Try the catalog</Link>.</p>
          )}
        </Container>
      </section>

      {/* Features */}
      <section>
        <Container className="py-20 sm:py-24">
          <SectionTitle
            eyebrow="Everything in one place"
            title="One platform from first topic to test day"
            description="Built around how entry tests actually work in Pakistan: MCQ-heavy, timed, and unforgiving about weak topics."
          />
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="bg-surface p-6 sm:p-7">
                <f.icon className="size-5" aria-hidden />
                <h3 className="mt-5 font-semibold tracking-tight">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* How adaptive works */}
      <section className="border-y border-line bg-surface">
        <Container className="py-20 sm:py-24">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
            <SectionTitle
              eyebrow="How adaptive works"
              title={<>Your mistakes decide <span className="font-display font-normal italic">what comes next.</span></>}
              description="No fixed question order. Every adaptive test is picked for you from the full bank, weighted by accuracy, recency and difficulty."
            />
            <ol className="grid gap-4 sm:grid-cols-2">
              {adaptiveSteps.map((st) => (
                <li key={st.n} className="rounded-2xl border border-line bg-bg p-5">
                  <span className="font-mono text-xs text-subtle">{st.n}</span>
                  <h3 className="mt-3 font-semibold">{st.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{st.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {/* Raynuc teaser */}
      <section>
        <Container className="py-20 sm:py-24">
          <div className="grid items-center gap-10 rounded-3xl bg-ink p-8 text-ink-fg sm:p-12 lg:grid-cols-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] opacity-60">Raynuc AI</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Got it wrong? <span className="font-display font-normal italic">Ask Raynuc why.</span>
              </h2>
              <p className="mt-4 max-w-md leading-relaxed opacity-75">
                A study partner that sits beside every practice question. After a wrong answer, “Explain with Raynuc” walks you through
                the solution step by step. During live mocks and events it stays quiet until you submit.
              </p>
              <Button asChild variant="secondary" className="mt-7 border-transparent">
                <Link href="/raynuc-ai">How Raynuc works <ArrowRight /></Link>
              </Button>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-sm dark:border-black/10 dark:bg-black/5" aria-hidden>
              <div className="flex items-center gap-2 text-xs opacity-60"><Brain className="size-4" /> Raynuc · Explain</div>
              <ol className="mt-4 space-y-3 leading-relaxed">
                <li><span className="opacity-50">1.</span> Read what the question asks for and note the given values.</li>
                <li><span className="opacity-50">2.</span> Recall the rule the topic depends on and write it down.</li>
                <li><span className="opacity-50">3.</span> Substitute, simplify, and compare with each option.</li>
                <li><span className="opacity-50">4.</span> Check why the option you picked doesn&apos;t fit.</li>
              </ol>
            </div>
          </div>
        </Container>
      </section>

      {/* More tools */}
      <section className="border-t border-line">
        <Container className="grid gap-4 py-14 sm:grid-cols-2">
          <Link href="/events" className="group flex items-start gap-4 rounded-2xl border border-line bg-surface p-6 transition hover:border-line-strong">
            <CalendarClock className="mt-0.5 size-5 shrink-0" />
            <div>
              <p className="font-semibold">Prepathon &amp; Mockathon</p>
              <p className="mt-1 text-sm text-muted">
                {s && s.upcoming_events > 0 ? `${s.upcoming_events} upcoming event${s.upcoming_events > 1 ? "s" : ""} — register now.` : "Timed national events with live rankings."}
              </p>
            </div>
            <ArrowRight className="ml-auto size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-fg" />
          </Link>
          <Link href="/aggregate-calculator" className="group flex items-start gap-4 rounded-2xl border border-line bg-surface p-6 transition hover:border-line-strong">
            <Calculator className="mt-0.5 size-5 shrink-0" />
            <div>
              <p className="font-semibold">Aggregate calculator</p>
              <p className="mt-1 text-sm text-muted">Work out your merit aggregate with each university&apos;s published formula.</p>
            </div>
            <ArrowRight className="ml-auto size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-fg" />
          </Link>
        </Container>
      </section>

      {/* Plans */}
      <section className="border-t border-line bg-surface">
        <Container className="py-20 sm:py-24">
          <SectionTitle align="center" eyebrow="Plans" title="Start free. Go Pro when you're serious." />
          {plans.data && plans.data.length > 0 ? (
            <div className="mx-auto mt-12 grid max-w-3xl gap-4 md:grid-cols-2">
              {plans.data.map((p) => (
                <div key={p.id} className={`flex flex-col rounded-2xl border p-6 sm:p-7 ${p.is_free ? "border-line bg-bg" : "border-ink bg-bg shadow-soft"}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{p.name}</h3>
                    {!p.is_free && <Badge variant="ink">Recommended</Badge>}
                  </div>
                  <p className="mt-4 font-display text-5xl leading-none">
                    {formatPrice(p.price, p.currency)}
                    {!p.is_free && <span className="ml-1 font-sans text-sm text-muted">/ month</span>}
                  </p>
                  <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0" />{f}</li>
                    ))}
                  </ul>
                  <Button asChild className="mt-7" variant={p.is_free ? "secondary" : "primary"}>
                    <Link href={p.is_free ? "/signup" : "/pricing"}>{p.is_free ? "Create free account" : "See Pro"}</Link>
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-8 text-center text-sm text-muted">Plans couldn&apos;t be loaded. See the <Link href="/pricing" className="underline">pricing page</Link>.</p>
          )}
        </Container>
      </section>

      {/* FAQ */}
      {faqs.data && faqs.data.length > 0 && (
        <section className="border-t border-line">
          <Container className="grid gap-10 py-20 sm:py-24 lg:grid-cols-[1fr_1.6fr]">
            <SectionTitle eyebrow="FAQ" title="Questions, answered" description={<Link href="/faqs" className="underline underline-offset-4">See all FAQs</Link>} />
            <Accordion items={faqs.data.slice(0, 6).map((f) => ({ id: f.id, q: f.question, a: f.answer }))} />
          </Container>
        </section>
      )}

      {/* CTA */}
      <section>
        <Container className="pb-4">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-line bg-surface p-8 sm:flex-row sm:items-center sm:p-12">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Your first 10 questions take two minutes.</h2>
              <p className="mt-2 text-muted">Free account, no card needed.</p>
            </div>
            <Button asChild size="lg"><Link href="/signup">Start free <ArrowRight /></Link></Button>
          </div>
        </Container>
      </section>
    </>
  );
}
