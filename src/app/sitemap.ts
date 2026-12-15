import type { MetadataRoute } from "next";
import { serverGet } from "@/lib/api/server";
import type { EntryTest, EventItem, Mock } from "@/lib/api/types";

const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://raynuclearning.vercel.app").replace(/\/$/, "");

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    "", "/tests", "/practice", "/mocks", "/events", "/library", "/raynuc-ai", "/aggregate-calculator", "/download",
    "/pricing", "/about", "/team", "/faqs", "/contact", "/privacy", "/terms", "/signup", "/login",
    "/sprint", "/topics", "/formula-sheets", "/raynuc", "/study-plan", "/progress", "/history", "/merit-calculator",
  ];
  const [tests, mocks, events] = await Promise.all([
    serverGet<EntryTest[]>("/entry-tests", 3600),
    serverGet<Mock[]>("/mocks", 3600),
    serverGet<EventItem[]>("/events", 3600),
  ]);
  const now = new Date();
  return [
    ...staticPaths.map((p) => ({ url: `${site}${p}`, lastModified: now, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...(tests.data ?? []).map((t) => ({ url: `${site}/tests/${t.slug}`, lastModified: now, priority: 0.8 })),
    ...(mocks.data ?? []).map((m) => ({ url: `${site}/mocks/${m.slug}`, lastModified: now, priority: 0.6 })),
    ...(events.data ?? []).map((e) => ({ url: `${site}/events/${e.slug}`, lastModified: now, priority: 0.6 })),
  ];
}
