import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { SprintSetup } from "@/components/sprint/sprint-setup";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  alternates: { canonical: "/sprint" },
  title: "Timed sprint",
  description: "A short timed paper from one subject or topic. No feedback until the end, scored like the real test.",
};

export default function SprintPage() {
  return (
    <AppPage>
      <AppTitle
        title="Timed sprint"
        description="A short paper against the clock from one subject. You see your score and every explanation when you submit."
      />
      <Suspense fallback={<Skeleton className="h-96 rounded-[20px]" />}>
        <SprintSetup />
      </Suspense>
    </AppPage>
  );
}
