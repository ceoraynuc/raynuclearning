import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { HistoryList } from "@/components/history/history-list";

export const metadata: Metadata = { title: "Test history", robots: { index: false } };

export default function HistoryPage() {
  return (
    <AppPage>
      <AppTitle title="Test history" description="Every session, sprint, grand test and event you've taken. Open one to review answers and explanations." />
      <RequireAuth>
        <HistoryList />
      </RequireAuth>
    </AppPage>
  );
}
