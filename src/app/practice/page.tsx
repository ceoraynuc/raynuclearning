import type { Metadata } from "next";
import { Suspense } from "react";
import { Container, PageHeader } from "@/components/ui/section";
import { PracticePicker } from "@/components/practice/practice-picker";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Practice MCQs by test, subject and topic",
  description: "Topic-wise MCQ practice for Pakistani entry tests with instant feedback, explanations, bookmarks and Raynuc AI.",
};

export default function PracticePage() {
  return (
    <Container>
      <PageHeader
        eyebrow="Practice"
        title="Practise the topics that matter"
        description="Pick an entry test, a subject and a topic. Every answer gets instant feedback and an explanation — and Raynuc is one tap away when you get stuck."
      />
      <Suspense fallback={<Skeleton className="mt-8 h-96 rounded-2xl" />}>
        <PracticePicker />
      </Suspense>
    </Container>
  );
}
