import type { Metadata } from "next";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { EventsList } from "@/components/events/events-list";

export const metadata: Metadata = {
  alternates: { canonical: "/events" },
  title: "Events: Prepathon and Mockathon",
  description: "Scheduled Prepathon and Mockathon papers on real entry-test patterns with a live leaderboard. Replay past papers any time.",
};

export default function EventsPage() {
  return (
    <AppPage>
      <AppTitle
        title="Events"
        description="Papers everyone sits in the same window, ranked live. Register, take it when it opens, and replay past papers whenever you like."
      />
      <EventsList />
    </AppPage>
  );
}
