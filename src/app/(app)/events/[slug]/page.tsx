import type { Metadata } from "next";
import { AppPage } from "@/components/app/app-shell";
import { EventDetail } from "@/components/events/event-detail";
import { serverGet } from "@/lib/api/server";
import type { EventItem } from "@/lib/api/types";

export async function generateMetadata(props: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const { data } = await serverGet<EventItem>(`/events/${slug}`, 60);
  if (!data) return { title: "Event" };
  return { title: data.title, alternates: { canonical: `/events/${slug}` }, description: data.description ?? `${data.type} event on Raynuc Learning.` };
}

export default async function EventPage(props: PageProps<"/events/[slug]">) {
  const { slug } = await props.params;
  return (
    <AppPage>
      <EventDetail slug={slug} />
    </AppPage>
  );
}
