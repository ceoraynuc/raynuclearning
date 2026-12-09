import type { Metadata } from "next";
import { Suspense } from "react";
import { Container, PageHeader } from "@/components/ui/section";
import { CardGridSkeleton } from "@/components/ui/skeleton";
import { MocksList } from "@/components/mocks/mocks-list";

export const metadata: Metadata = {
  title: "University mocks",
  description: "Full-length, timed mocks that follow each entry test's pattern — NUST NET, FAST, NED, GIKI, ECAT, IBA, LUMS and more — with percentile results.",
};

export default function MocksPage() {
  return (
    <Container>
      <PageHeader
        eyebrow="Mocks"
        title="University-pattern mocks"
        description="Timed papers with the same sections, question counts and marking as the real test. Submit to see your score, section breakdown and percentile."
      />
      <Suspense fallback={<CardGridSkeleton className="mt-8" />}>
        <MocksList />
      </Suspense>
    </Container>
  );
}
