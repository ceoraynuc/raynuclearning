import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { StudyPlan } from "@/components/study-plan/study-plan";
import { SyllabusPlan } from "@/components/study-plan/syllabus-plan";
import { PlanTabs } from "@/components/planner/day-planner";

export const metadata: Metadata = { title: "Study plan", robots: { index: false } };

export default function StudyPlanPage() {
  return (
    <AppPage>
      <AppTitle title="Study plan" description="Your full syllabus split into weeks up to your round, plus this week's focus from the topics you miss most." className="mb-5" />
      <PlanTabs />
      <RequireAuth>
        <div className="space-y-10">
          <SyllabusPlan />
          <div>
            <h2 className="mb-3 text-[0.9375rem] font-semibold">This week&apos;s focus from your weak topics</h2>
            <StudyPlan />
          </div>
        </div>
      </RequireAuth>
    </AppPage>
  );
}
