import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { AdaptiveStart } from "@/components/practice/adaptive-start";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  alternates: { canonical: "/adaptive" },
  title: "Adaptive test",
  description: "An adaptive MCQ test built around your weakest topics, weighted by accuracy, recency and difficulty.",
};

export default function AdaptivePage() {
  return (
    <AppPage>
      <AppTitle
        title="Adaptive test"
        description="Built from your own history. Topics you miss more often, haven't practised lately or keep getting wrong at higher difficulty get more questions."
      />
      <Suspense fallback={<Skeleton className="h-80 rounded-[20px]" />}>
        <AdaptiveStart />
      </Suspense>
    </AppPage>
  );
}
