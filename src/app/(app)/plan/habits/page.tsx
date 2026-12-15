import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { PlanTabs } from "@/components/planner/day-planner";
import { HabitsPage } from "@/components/planner/habits";

export const metadata: Metadata = { title: "Habits", robots: { index: false } };

export default function PlanHabitsPage() {
  return (
    <AppPage>
      <AppTitle title="Habits" description="Small things done every day add up. Check in, keep the streak, be kind to yourself on off days." className="mb-5" />
      <PlanTabs />
      <RequireAuth>
        <HabitsPage />
      </RequireAuth>
    </AppPage>
  );
}
