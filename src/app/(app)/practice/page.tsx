import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { PracticePicker } from "@/components/practice/practice-picker";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  alternates: { canonical: "/practice" },
  title: "Practice MCQs by university, subject and topic",
  description: "Topic-wise MCQ practice for Pakistani entry tests with instant feedback, explanations, bookmarks and Raynuc AI.",
};

export default function PracticePage() {
  return (
    <AppPage>
      <AppTitle
        title="Practice"
        description="Choose a university or a subject, narrow it to a topic, and get instant feedback on every answer. Raynuc is one tap away when you're stuck."
      />
      <Suspense fallback={<Skeleton className="h-96 rounded-[20px]" />}>
        <PracticePicker />
      </Suspense>
    </AppPage>
  );
}
