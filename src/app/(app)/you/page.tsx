import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { YouHub } from "@/components/you/you-hub";

export const metadata: Metadata = { title: "You", robots: { index: false } };

export default function YouPage() {
  return (
    <AppPage>
      <AppTitle title="You" description="Your progress, history, plan and account in one place." />
      <RequireAuth>
        <YouHub />
      </RequireAuth>
    </AppPage>
  );
}
