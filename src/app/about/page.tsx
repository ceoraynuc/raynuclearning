import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Container, PageHeader, SectionTitle } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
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
        title={<>Built by a student who <span className="font-display font-normal italic">learned the hard way.</span></>}
        description="Raynuc Learning prepares students for Pakistani university entry tests — NUST, FAST, NED, GIKI, UET, IBA, LUMS, MDCAT and more — with practice that adapts to them."
      />
      <div className="grid gap-12 py-14 lg:grid-cols-[1fr_1.3fr]">
        <SectionTitle eyebrow="Why it exists" title="Most students only find their weak topics on result day." />
        <div className="space-y-5 text-[15px] leading-relaxed text-muted">
          <p>
            Raynuc began with Rayyan&apos;s own preparation. A disappointing first attempt made one thing obvious: studying more hours wasn&apos;t
            the problem — studying the wrong things was. Rebuilding the plan around the topics he kept missing changed the results that followed.
          </p>
          <p>
            Raynuc Learning turns that approach into software. Every answer you give is logged by topic. Adaptive tests lean toward the
            topics you miss, mocks follow the real paper pattern, and Raynuc — our AI study partner — explains each mistake step by step.
          </p>
          <p>
            The question bank is written for this platform and grows every week. Seed questions are labelled as sample content while our
            team reviews and expands them.
          </p>
        </div>
      </div>
      <section className="border-t border-line py-14">
        <SectionTitle eyebrow="Principles" title="What we hold ourselves to" />
        <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
          {principles.map((p) => (
            <div key={p.t} className="bg-surface p-6 sm:p-7">
              <h3 className="font-semibold">{p.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild><Link href="/signup">Start free <ArrowRight /></Link></Button>
          <Button asChild variant="secondary"><Link href="/team">Meet the team</Link></Button>
        </div>
      </section>
    </Container>
  );
}
