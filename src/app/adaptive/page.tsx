import type { Metadata } from "next";
import { Suspense } from "react";
import { Container, PageHeader } from "@/components/ui/section";
import { AdaptiveStart } from "@/components/practice/adaptive-start";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Adaptive test",
  description: "An adaptive MCQ test built around your weakest topics — weighted by accuracy, recency and difficulty.",
};

export default function AdaptivePage() {
  return (
    <Container>
      <PageHeader
        eyebrow="Adaptive test"
        title="A test that knows where you're weak"
        description="Raynuc builds each adaptive test from your own history: topics you miss more often, haven't practised lately, or keep getting wrong at higher difficulty get more questions."
      />
      <Suspense fallback={<Skeleton className="mt-8 h-80 rounded-2xl" />}>
        <AdaptiveStart />
      </Suspense>
    </Container>
  );
}
