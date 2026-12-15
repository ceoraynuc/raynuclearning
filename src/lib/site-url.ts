// The site's public address, used for canonical links, the sitemap, robots.txt and structured data.
// Set NEXT_PUBLIC_SITE_URL when the site moves to its own domain.
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  (process.env.RAILWAY_PUBLIC_DOMAIN && `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`) ||
  "https://raynuclearning.vercel.app"
).replace(/\/+$/, "");
