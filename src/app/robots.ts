import type { MetadataRoute } from "next";

import { siteUrl as site } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard", "/profile", "/billing", "/bookmarks", "/exam/", "/results/", "/practice/session/", "/sprint/", "/plan", "/you", "/welcome", "/progress", "/history", "/study-plan", "/topics", "/raynuc"],
      },
    ],
    sitemap: `${site}/sitemap.xml`,
  };
}
