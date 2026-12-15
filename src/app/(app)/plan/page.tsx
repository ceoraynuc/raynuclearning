import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { DayPlanner, PlanTabs } from "@/components/planner/day-planner";

export const metadata: Metadata = { title: "My day", robots: { index: false } };

export default function PlanPage() {
  return (
    <AppPage>
      <AppTitle title="My day" description="Plan your hours, tick them off, and start practice straight from a block." className="mb-5" />
      <PlanTabs />
      <RequireAuth>
        <DayPlanner />
      </RequireAuth>
    </AppPage>
  );
}
