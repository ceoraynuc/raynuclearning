import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { Container, PageHeader } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Team",
  description: "The people behind Raynuc Learning — and how to contribute questions, notes or code.",
};

export default function TeamPage() {
  return (
    <Container>
      <PageHeader eyebrow="Team" title="A small team, on purpose." description="Raynuc is founder-led. We'd rather say that plainly than fill this page with names." />
      <div className="grid gap-6 py-12 md:grid-cols-[1fr_1.4fr]">
        <article className="rounded-3xl border border-line bg-surface p-7">
          <div className="relative size-20 overflow-hidden rounded-full border border-line bg-white">
            <Image src="/logo.png" alt="" fill sizes="80px" className="object-contain p-1" />
          </div>
          <h2 className="mt-5 text-xl font-semibold">Rayyan</h2>
          <p className="text-sm text-muted">Founder · FAST-NUCES student</p>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Went through the NUST, FAST and IBA admission cycle himself and built Raynuc around what actually moved his scores: finding weak
            topics early and drilling them under exam conditions.
          </p>
          <Button asChild variant="secondary" size="sm" className="mt-5">
            <a href="mailto:devrayyan1@gmail.com"><Mail /> devrayyan1@gmail.com</a>
          </Button>
        </article>
        <article className="rounded-3xl border border-dashed border-line-strong p-7">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">Contributors welcome</p>
          <h2 className="mt-3 text-xl font-semibold">Help build the question bank</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            We&apos;re looking for students and teachers who want to write original MCQs with clear explanations, review existing questions,
            or prepare notes and formula sheets. Every contribution is reviewed before it goes live, and contributors are credited.
          </p>
          <ul className="mt-5 space-y-2 text-sm">
            <li>— Subject contributors (Physics, Chemistry, Maths, Biology, English, IQ)</li>
            <li>— Question reviewers who report and fix errors</li>
            <li>— Campus ambassadors for Prepathon and Mockathon events</li>
          </ul>
          <Button asChild className="mt-6"><Link href="/contact?subject=Contributing">Get in touch</Link></Button>
        </article>
      </div>
    </Container>
  );
}
