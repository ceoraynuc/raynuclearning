import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { StudyPlan } from "@/components/study-plan/study-plan";
import { PlanTabs } from "@/components/planner/day-planner";

export const metadata: Metadata = { title: "Study plan", robots: { index: false } };

export default function StudyPlanPage() {
  return (
    <AppPage>
      <AppTitle title="Suggested plan" description="Seven days of topics Raynuc suggests, built from the ones you miss most. It changes as you practise." className="mb-5" />
      <PlanTabs />
      <RequireAuth>
        <StudyPlan />
      </RequireAuth>
    </AppPage>
  );
}
