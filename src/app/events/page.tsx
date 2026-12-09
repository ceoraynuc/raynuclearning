import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui/section";
import { EventsList } from "@/components/events/events-list";

export const metadata: Metadata = {
  title: "Events — Prepathon & Mockathon",
  description: "Join scheduled Prepathon and Mockathon events: timed papers on real entry-test patterns with a live national leaderboard.",
};

export default function EventsPage() {
  return (
    <Container>
      <PageHeader
        eyebrow="Events"
        title="Prepathon & Mockathon"
        description="Scheduled, timed papers that everyone sits in the same window. Register, take the paper when it goes live, and see where you stand on the live leaderboard."
      />
      <EventsList />
    </Container>
  );
}
