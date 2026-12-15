import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { PlanTabs } from "@/components/planner/day-planner";
import { WeekPlanner } from "@/components/planner/week-planner";

export const metadata: Metadata = { title: "My week", robots: { index: false } };

export default function PlanWeekPage() {
  return (
    <AppPage>
      <AppTitle title="My week" description="Your whole week at a glance, with planned and done study time for each day." className="mb-5" />
      <PlanTabs />
      <RequireAuth>
        <WeekPlanner />
      </RequireAuth>
    </AppPage>
  );
}
