import type { MetadataRoute } from "next";

const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://raynuclearning.vercel.app").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard", "/profile", "/billing", "/bookmarks", "/exam/", "/results/", "/practice/session/"],
      },
    ],
    sitemap: `${site}/sitemap.xml`,
  };
}
