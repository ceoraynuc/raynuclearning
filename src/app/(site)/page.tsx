import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { serverGet } from "@/lib/api/server";
import type { AggregateFormula, EntryTest, EntryTestDetail, EventItem, Faq, Plan, Question, Stats, Subject } from "@/lib/api/types";
import { Container, SectionTitle } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Accordion } from "@/components/ui/accordion";
import { MathText } from "@/components/ui/math-text";
import { RaynucMark } from "@/components/site/logo";
import { PlanCards } from "@/components/pricing/plan-cards";
import { nf } from "@/lib/utils";
import { HeroVisual } from "./_home/hero-visual";
import { UniversityLogo } from "@/components/site/university-logo";
import { Bento } from "./_home/bento";
import { Screens } from "./_home/screens";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: { absolute: "Raynuc Learning — AI-powered entry test preparation" },
  description:
    "Topic-wise MCQs, adaptive tests that target your weak topics, grand tests on each university's pattern, timed sprints and Raynuc, an AI study partner — for NUST, FAST, NED, GIKI, ECAT, IBA, LUMS and more.",
};

const adaptiveSteps = [
  { title: "You answer", text: "Every answer is logged against its topic: right or wrong, how long it took, and how hard the question was." },
  { title: "Each topic gets a score", text: "Low accuracy, a long gap since you last practised, and difficulty you haven't cleared all push a topic up the list." },
  { title: "Your next test bends", text: "The next adaptive test draws more questions from those topics, while keeping a little review of the rest." },
  { title: "You see what to study", text: "Your dashboard turns the same signal into a study-next list of notes and focused practice." },
];

export default async function Home() {
  const [stats, preview, tests, plans, faqs, events, nust, formulas, subjects] = await Promise.all([
    serverGet<Stats>("/stats", 60),
    serverGet<{ sample: Question[] }>("/topics/mathematics-trigonometry/preview", 3600),
    serverGet<EntryTest[]>("/entry-tests", 300),
    serverGet<Plan[]>("/plans", 300),
    serverGet<Faq[]>("/faqs", 300),
    serverGet<EventItem[]>("/events?status=upcoming", 120),
    serverGet<EntryTestDetail>("/entry-tests/nust-net", 600),
    serverGet<AggregateFormula[]>("/aggregate-formulas", 600),
    serverGet<Subject[]>("/subjects", 600),
  ]);
  const s = stats.data;
  const question = preview.data?.sample?.find((q) => q.id === 190) ?? preview.data?.sample?.[0] ?? null;
  const nextEvent = events.data?.[0] ?? null;
  const nustFormula = formulas.data?.find((f) => f.slug.startsWith("nust")) ?? formulas.data?.[0] ?? null;
  const pro = plans.data?.find((p) => !p.is_free);
  const free = plans.data?.find((p) => p.is_free);

  return (
    <>
      {/* Hero: always exactly one screen tall, so the whole pitch is visible without scrolling. */}
      <section className="relative flex min-h-[calc(100svh-var(--demo-h)-3.5rem-var(--tabbar-h))] flex-col lg:min-h-[calc(100svh-var(--demo-h)-4rem)]">
        <Container className="grid flex-1 items-center gap-10 py-6 sm:py-10 lg:grid-cols-[1fr_1fr] lg:gap-12 lg:py-8">
          <div className="max-w-[560px]">
            {nextEvent && (
              <Link href={`/events/${nextEvent.slug}`} className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-3 text-[0.8125rem] font-medium transition-colors hover:border-line-strong">
                <span className="rounded-full bg-brand px-2 py-0.5 text-[0.6875rem] font-semibold text-brand-fg">{nextEvent.type === "mockathon" ? "Mockathon" : "Prepathon"}</span>
                Registration is open
                <ArrowRight className="size-3.5 text-muted" />
              </Link>
            )}
            <h1 className="display text-[clamp(2.125rem,min(8.4vw,6.4vh),4.25rem)] font-extrabold leading-[1.04] text-balance">
              Walk into your entry test already knowing the paper.
            </h1>
            <p className="mt-4 max-w-[34rem] text-[clamp(1rem,2.1vh,1.1875rem)] leading-relaxed text-muted text-pretty sm:mt-5">
              Practise every topic, sit full papers on each university&apos;s real pattern, and let Raynuc explain every question you get wrong.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <Button asChild size="xl" className="sm:px-8"><Link href="/signup">Start free</Link></Button>
              <Button asChild size="xl" variant="secondary" className="sm:px-8"><Link href="/tests"><span className="sm:hidden">Find your test</span><span className="hidden sm:inline">Find your entry test</span></Link></Button>
            </div>
            {free && pro && (
              <p className="mt-4 text-[0.8125rem] text-subtle">Free plan with daily practice. Pro is Rs {nf.format(pro.price)} a month when you want everything.</p>
            )}
          </div>
          <div className="hidden lg:block [@media(max-height:820px)]:origin-right [@media(max-height:820px)]:scale-[0.88]">
            <HeroVisual question={question} event={nextEvent} questionCount={s?.questions ?? null} />
          </div>
        </Container>
        {tests.data && tests.data.length > 0 && (
          <Container className="pb-5 sm:pb-8">
            <p className="text-[0.75rem] font-medium text-subtle">Prepare for</p>
            <ul className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto">
              {tests.data.slice(0, 8).map((t) => (
                <li key={t.id} className="shrink-0">
                  <Link href={`/tests/${t.slug}`} className="flex items-center gap-2 whitespace-nowrap rounded-xl border border-line bg-surface py-1.5 pl-1.5 pr-3 text-[0.8125rem] font-semibold transition-colors hover:border-line-strong">
                    <UniversityLogo test={t} size="xs" />
                    {t.short_name}
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        )}
      </section>

      {/* Live counts */}
      <section aria-label="What's in Raynuc today">
        <Container>
          <div className="grid grid-cols-2 overflow-hidden rounded-[28px] border border-line bg-surface md:grid-cols-4">
            {[
              { v: s?.questions, l: "questions in the bank" },
              { v: s?.entry_tests, l: "entry tests covered" },
              { v: s?.mocks, l: "grand tests on real patterns" },
              { v: s?.topics, l: "topics across 7 subjects" },
            ].map((x, i) => (
              <div key={x.l} className={`px-6 py-7 sm:px-8 ${i % 2 === 1 ? "border-l border-line" : ""} ${i >= 2 ? "border-t border-line md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""}`}>
                <p className="display text-[2.5rem] font-bold tabular-nums sm:text-[3rem]">{x.v !== undefined ? nf.format(x.v) : "—"}</p>
                <p className="mt-1 text-[0.875rem] text-muted">{x.l}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 px-1 text-[0.75rem] text-subtle">{s ? "Counted live from the question bank, which grows every week." : "Live counts are unavailable right now."}</p>
        </Container>
      </section>

      {/* Entry tests */}
      {tests.data && tests.data.length > 0 && (
        <section aria-labelledby="tests-title" className="pt-14 sm:pt-24">
          <Container className="flex items-end justify-between gap-4">
            <h2 id="tests-title" className="text-[0.9375rem] font-semibold">Built for the tests you&apos;re sitting</h2>
            <Link href="/tests" className="text-[0.875rem] font-medium text-brand hover:underline">All entry tests</Link>
          </Container>
          <div className="group relative mt-5 overflow-hidden">
            <div className="flex w-max animate-[marquee_48s_linear_infinite] gap-3 py-1 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
              {[...tests.data, ...tests.data].map((t, i) => (
                <Link
                  key={`${t.id}-${i}`}
                  href={`/tests/${t.slug}`}
                  aria-hidden={i >= tests.data!.length ? true : undefined}
                  tabIndex={i >= tests.data!.length ? -1 : undefined}
                  className="flex shrink-0 items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 transition-colors hover:border-line-strong"
                >
                  <UniversityLogo test={t} size="md" />
                  <span>
                    <span className="block text-[1rem] font-semibold tracking-[-0.01em]">{t.short_name}</span>
                    <span className="block max-w-[220px] truncate text-[0.75rem] text-muted">{t.university.split(",")[0]}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
          <style>{`@keyframes marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }`}</style>
        </section>
      )}

      {/* Features */}
      <section className="py-16 sm:py-32">
        <Container>
          <SectionTitle
            title="Everything between today and test day."
            description="Practice, full papers, timed sprints, events, formulas and a merit calculator, all in one place and all built around your own mistakes."
          />
          <div className="mt-8 sm:mt-12">
            <Bento nust={nust.data} subjects={subjects.data} formula={nustFormula} event={nextEvent} />
          </div>
        </Container>
      </section>

      {/* Real screens */}
      <section className="border-t border-line bg-surface py-16 sm:py-32" aria-labelledby="screens-title">
        <Container>
          <div className="mb-14 max-w-2xl">
            <h2 id="screens-title" className="display text-[2.125rem] font-bold sm:text-[2.75rem]">See what a study day looks like</h2>
            <p className="mt-3 text-[1.0625rem] text-muted">Plan it, practise it, and watch the streak grow. These are real screens, not mock-ups.</p>
          </div>
          <Screens />
        </Container>
      </section>

      {/* How adaptive works */}
      <section className="border-y border-line bg-surface py-16 sm:py-28">
        <Container>
          <SectionTitle title="How an adaptive test chooses your questions" description="There's no fixed order. Each test is picked for you from the whole bank, and it changes as you improve." />
          <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
            <div className="absolute left-0 right-0 top-[15px] hidden h-px bg-line md:block" aria-hidden />
            {adaptiveSteps.map((st, i) => (
              <li key={st.title} className="relative">
                <span className="relative grid size-[30px] place-items-center rounded-full bg-brand text-[0.8125rem] font-bold text-brand-fg ring-[6px] ring-surface">{i + 1}</span>
                <h3 className="mt-5 text-[1.0625rem] font-semibold tracking-[-0.01em]">{st.title}</h3>
                <p className="mt-2 text-[0.9062rem] leading-relaxed text-muted">{st.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Raynuc */}
      <section className="py-16 sm:py-32">
        <Container>
          <div className="relative overflow-hidden rounded-[36px] bg-panel px-6 py-14 text-white sm:px-14 sm:py-20">
            <div className="relative grid items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
              <div>
                <div className="flex items-center gap-3">
                  <RaynucMark className="size-11" />
                  <span className="text-[0.9375rem] font-semibold text-white/80">Raynuc, your study partner</span>
                </div>
                <h2 className="display mt-7 text-[2.25rem] font-bold text-balance sm:text-[3.25rem]">Every wrong answer becomes a lesson.</h2>
                <p className="mt-5 max-w-md text-[1rem] leading-relaxed text-white/70">
                  Raynuc sits beside every practice question. It knows which question you&apos;re on and what you picked, and walks you through the solution one step at a time.
                </p>
                <ul className="mt-8 space-y-3 text-[0.9062rem] text-white/80">
                  <li className="flex gap-3"><Sparkles className="mt-0.5 size-4 shrink-0 text-[#a98bff]" /> Explain with Raynuc, right after a wrong answer</li>
                  <li className="flex gap-3"><Lock className="mt-0.5 size-4 shrink-0 text-[#a98bff]" /> Paused during live grand tests and events until you submit</li>
                  {free?.limits.daily_ai_requests != null && pro?.limits.daily_ai_requests != null && (
                    <li className="flex gap-3"><Sparkles className="mt-0.5 size-4 shrink-0 text-[#a98bff]" /> {free.limits.daily_ai_requests} questions a day on Free, {pro.limits.daily_ai_requests} on Pro</li>
                  )}
                </ul>
                <Button asChild size="lg" className="mt-10 bg-white text-[#0b0e14] shadow-none hover:bg-white/90">
                  <Link href="/raynuc-ai">How Raynuc works</Link>
                </Button>
              </div>

              <div className="rounded-[28px] bg-white/[0.06] p-5 ring-1 ring-white/10 backdrop-blur sm:p-6" aria-label="Example Raynuc conversation">
                <p className="text-[0.8125rem] text-white/55">Question 7, Differentiation</p>
                <p className="mt-2 text-[1rem] font-medium"><MathText text={"If $y = x^2 \\sin x$, what is $\\dfrac{dy}{dx}$?"} /></p>
                <div className="mt-4 flex items-center gap-2 rounded-2xl bg-[#ff6369]/15 px-3.5 py-2.5 text-[0.875rem] text-[#ffb3b6] ring-1 ring-[#ff6369]/40">
                  You chose <MathText text="$2x\cos x$" />
                </div>
                <p className="ml-auto mt-5 w-fit rounded-2xl rounded-br-md bg-white/12 px-3.5 py-2 text-[0.875rem]">Why is that wrong?</p>
                <div className="mt-3 rounded-2xl rounded-bl-md bg-white/10 p-4 text-[0.875rem] leading-relaxed ring-1 ring-white/10">
                  <p className="mb-2 flex items-center gap-2 text-[0.75rem] font-semibold text-white/80"><Sparkles className="size-3.5" /> Raynuc</p>
                  <ol className="list-decimal space-y-1.5 pl-4 text-white/90">
                    <li>This is a product of two functions, so use the product rule.</li>
                    <li><MathText text={"Take $u = x^2$ and $v = \\sin x$, so $u' = 2x$ and $v' = \\cos x$."} /></li>
                    <li><MathText text={"Then $\\dfrac{dy}{dx} = u'v + uv' = 2x\\sin x + x^2\\cos x$."} /></li>
                    <li><MathText text={"Your answer multiplied the two derivatives, $u'v'$, which isn't the rule."} /></li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Plans */}
      <section className="pb-16 sm:pb-32">
        <Container>
          <SectionTitle align="center" title="Start free. Go Pro when it counts." description="Pay a month at a time. No contracts and no card." />
          {plans.data && plans.data.length > 0 ? (
            <PlanCards plans={plans.data} className="mx-auto mt-12 max-w-[880px]" />
          ) : (
            <p className="mt-8 text-center text-sm text-muted">Plans couldn&apos;t be loaded right now. See the <Link href="/pricing" className="text-brand underline">pricing page</Link>.</p>
          )}
        </Container>
      </section>

      {/* FAQ */}
      {faqs.data && faqs.data.length > 0 && (
        <section className="border-t border-line bg-surface py-16 sm:py-28">
          <Container className="grid gap-10 lg:grid-cols-[1fr_1.5fr]">
            <div>
              <h2 className="display text-[2rem] font-bold sm:text-[2.5rem]">Questions students ask</h2>
              <p className="mt-3 text-muted">Can&apos;t find yours? <Link href="/faqs" className="font-medium text-brand hover:underline">See all FAQs</Link> or <Link href="/contact" className="font-medium text-brand hover:underline">contact us</Link>.</p>
            </div>
            <Accordion items={faqs.data.slice(0, 6).map((f) => ({ id: f.id, q: f.question, a: f.answer }))} />
          </Container>
        </section>
      )}

      {/* Closing CTA */}
      <section className="pt-16 sm:pt-28">
        <Container>
          <div className="relative overflow-hidden rounded-[36px] bg-panel px-8 py-14 text-white sm:px-14 sm:py-20">
            <div className="pointer-events-none absolute -right-24 -top-24 size-[380px] rounded-full border-[28px] border-white/10" aria-hidden />
            <div className="pointer-events-none absolute -right-6 top-24 size-16 rounded-full bg-white/15" aria-hidden />
            <h2 className="display relative max-w-xl text-[2.25rem] font-bold text-balance sm:text-[3.25rem]">Start your first topic tonight.</h2>
            <p className="relative mt-4 max-w-md text-[1.0625rem] text-white/80">A free account takes a minute. Your first ten questions take about five more.</p>
            <Button asChild size="xl" className="relative mt-9 bg-white text-brand shadow-none hover:bg-white/90">
              <Link href="/signup">Create free account</Link>
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
