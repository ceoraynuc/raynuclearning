import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { TopicMastery } from "@/components/topics/topic-mastery";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  alternates: { canonical: "/topics" },
  title: "Topic mastery",
  description: "Every topic in the bank with your mastery, accuracy and a one-tap practice link.",
};

export default function TopicsPage() {
  return (
    <AppPage>
      <AppTitle title="Topic mastery" description="Every topic in the bank, with how well you know it. Mastery grows with accuracy and with how many questions back it up." />
      <Suspense fallback={<Skeleton className="h-96 rounded-[20px]" />}>
        <TopicMastery />
      </Suspense>
    </AppPage>
  );
}
