import Link from "next/link";
import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About",
  description: "Raynuc Learning started as one student's honest look at how entry-test prep goes wrong — and became a platform that points every student at their own weak topics.",
};

const principles = [
  { t: "Honest numbers", d: "We show the real size of our question bank, the real confidence of each test pattern and the sources behind it. No inflated claims." },
  { t: "Your mistakes are the syllabus", d: "Adaptive tests and the Study next list are driven by what you get wrong, not by a fixed chapter order." },
  { t: "Real exam conditions", d: "Mocks follow each university's sections, timing and negative marking, and Raynuc stays silent until you submit." },
  { t: "Affordable by design", d: "Free covers daily practice. Pro costs Rs 399 a month and can be paid with JazzCash, Easypaisa or a bank transfer." },
];

export default function AboutPage() {
  return (
    <Container>
      <PageHeader
        eyebrow="About Raynuc"
        title="Built by a student who learned the hard way"
        description="Raynuc Learning prepares students for Pakistani university entry tests (NUST, FAST, NED, GIKI, UET, IBA, LUMS, MDCAT and more) with practice that adapts to them."
      />
      <div className="grid gap-12 py-14 lg:grid-cols-[1fr_1.3fr]">
        <h2 className="display text-[1.875rem] font-bold text-balance sm:text-[2.5rem]">Most students only find their weak topics on result day.</h2>
        <div className="space-y-5 text-[1rem] leading-relaxed text-muted">
          <p>
            Raynuc began with Rayyan&apos;s own preparation. A disappointing first attempt made one thing obvious: studying more hours wasn&apos;t
            the problem; studying the wrong things was. Rebuilding the plan around the topics he kept missing changed the results that followed.
          </p>
          <p>
            Raynuc Learning turns that approach into software. Every answer you give is logged by topic. Adaptive tests lean toward the
            topics you miss, mocks follow the real paper pattern, and Raynuc, our AI study partner, explains each mistake step by step.
          </p>
          <p>
            The question bank is written for this platform and grows every week. Seed questions are labelled as sample content while our
            team reviews and expands them.
          </p>
        </div>
      </div>
      <section className="border-t border-line py-16">
        <h2 className="display text-[1.875rem] font-bold sm:text-[2.5rem]">What we hold ourselves to</h2>
        <div className="mt-10 grid overflow-hidden rounded-[24px] bg-surface shadow-sm ring-1 ring-line sm:grid-cols-2">
          {principles.map((p, i) => (
            <div key={p.t} className={`p-7 sm:p-8 ${i % 2 ? "sm:border-l" : ""} ${i >= 2 ? "border-t" : i === 1 ? "border-t sm:border-t-0" : ""} border-line`}>
              <h3 className="text-[1.0625rem] font-semibold tracking-[-0.01em]">{p.t}</h3>
              <p className="mt-2 text-[0.9062rem] leading-relaxed text-muted">{p.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild size="lg"><Link href="/signup">Start free</Link></Button>
          <Button asChild size="lg" variant="secondary"><Link href="/team">Meet the team</Link></Button>
        </div>
      </section>
    </Container>
  );
}
