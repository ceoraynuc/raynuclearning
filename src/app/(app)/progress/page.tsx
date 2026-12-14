import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { ProgressView } from "@/components/progress/progress-view";

export const metadata: Metadata = { title: "Progress", robots: { index: false } };

export default function ProgressPage() {
  return (
    <AppPage>
      <AppTitle title="Progress" description="How your scores are moving, where your time goes, and which subjects need the next hour." />
      <RequireAuth>
        <ProgressView />
      </RequireAuth>
    </AppPage>
  );
}
