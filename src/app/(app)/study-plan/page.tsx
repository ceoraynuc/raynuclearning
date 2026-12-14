import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { StudyPlan } from "@/components/study-plan/study-plan";

export const metadata: Metadata = { title: "Study plan", robots: { index: false } };

export default function StudyPlanPage() {
  return (
    <AppPage>
      <AppTitle title="Study plan" description="Your next seven days, built from the topics you miss most. It changes as you practise." />
      <RequireAuth>
        <StudyPlan />
      </RequireAuth>
    </AppPage>
  );
}
