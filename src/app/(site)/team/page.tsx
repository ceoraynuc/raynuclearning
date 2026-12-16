import Link from "next/link";
import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { Container, PageHeader } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  alternates: { canonical: "/team" },
  title: "Team",
  description: "The people behind Raynuc Learning — and how to contribute questions, notes or code.",
};

export default function TeamPage() {
  return (
    <Container>
      <PageHeader eyebrow="Team" title="A small team, on purpose." description="Raynuc is founder-led. We'd rather say that plainly than fill this page with names." />
      <div className="grid gap-6 py-12 md:grid-cols-[1fr_1.4fr]">
        <article className="rounded-[28px] bg-surface p-8 shadow-sm ring-1 ring-line">
          <div className="grid size-20 place-items-center rounded-full bg-brand text-[1.75rem] font-bold text-brand-fg" aria-hidden>R</div>
          <h2 className="display mt-6 text-[1.75rem] font-bold">Rayyan</h2>
          <p className="text-[0.875rem] text-muted">Founder, FAST-NUCES student</p>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Went through the NUST, FAST and IBA admission cycle himself and built Raynuc around what actually moved his scores: finding weak
            topics early and drilling them under exam conditions.
          </p>
          <Button asChild variant="secondary" size="sm" className="mt-5">
            <a href="mailto:devrayyan1@gmail.com"><Mail /> devrayyan1@gmail.com</a>
          </Button>
        </article>
        <article className="rounded-[28px] bg-surface-2 p-8">
          <p className="text-sm font-semibold text-brand">Contributors welcome</p>
          <h2 className="display mt-2 text-[1.75rem] font-bold">Help build the question bank</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            We&apos;re looking for students and teachers who want to write original MCQs with clear explanations, review existing questions,
            or prepare notes and formula sheets. Every contribution is reviewed before it goes live, and contributors are credited.
          </p>
          <ul className="mt-5 list-disc space-y-2 pl-5 text-[0.9062rem] marker:text-brand">
            <li>Subject contributors for Physics, Chemistry, Maths, Biology, English and IQ</li>
            <li>Question reviewers who report and fix errors</li>
            <li>Campus ambassadors for Prepathon and Mockathon events</li>
          </ul>
          <Button asChild className="mt-6"><Link href="/contact?subject=Contributing">Get in touch</Link></Button>
        </article>
      </div>
    </Container>
  );
}
