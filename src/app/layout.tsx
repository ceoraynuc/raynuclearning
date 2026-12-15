import type { Metadata, Viewport } from "next";
import { Figtree, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { DemoBar } from "@/components/demo/demo";
import "./globals.css";

// Figtree: friendly, rounded and very readable at small sizes; one family for UI and display.
const sans = Figtree({ variable: "--font-geist-sans", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  (process.env.RAILWAY_PUBLIC_DOMAIN && `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`) ||
  "https://raynuclearning.vercel.app"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Raynuc Learning — AI-powered entry test preparation",
    template: "%s · Raynuc Learning",
  },
  description:
    "Prepare for NUST NET, FAST, NED, GIKI, ECAT, IBA, LUMS and more with topic-wise MCQs, adaptive tests that target your weak topics, university-pattern mocks and Raynuc, your AI study partner.",
  applicationName: "Raynuc Learning",
  keywords: [
    "Raynuc Learning", "entry test preparation", "NUST NET", "FAST", "NED", "GIKI", "ECAT", "IBA", "LUMS",
    "MCQs", "mock tests", "adaptive tests", "AI tutor", "Pakistan",
  ],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  openGraph: {
    type: "website",
    siteName: "Raynuc Learning",
    locale: "en_PK",
    url: "/",
    title: "Raynuc Learning — AI-powered entry test preparation",
    description: "Topic-wise MCQs, adaptive tests, university-pattern mocks and Raynuc, your AI study partner.",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Raynuc Learning home page with a practice question" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Raynuc Learning — AI-powered entry test preparation",
    description: "Topic-wise MCQs, adaptive tests, university-pattern mocks and an AI study partner.",
    images: ["/og.jpg"],
  },
};

// Structured data: tells Google the site's name and logo (shown next to the result).
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      "@id": `${siteUrl}/#org`,
      name: "Raynuc Learning",
      url: `${siteUrl}/`,
      logo: `${siteUrl}/raynuc-mark.png`,
      description: "Entry test preparation for Pakistani universities with MCQs, mocks and an AI study partner.",
      founder: { "@type": "Person", name: "Rayyan Ahmed", url: "https://therayyan.vercel.app" },
      address: { "@type": "PostalAddress", addressCountry: "PK" },
    },
    { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: `${siteUrl}/`, name: "Raynuc Learning", publisher: { "@id": `${siteUrl}/#org` } },
  ],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f4ef" },
    { media: "(prefers-color-scheme: dark)", color: "#111614" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <body className="min-h-dvh">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <Providers>
          <DemoBar />
          {children}
        </Providers>
      </body>
    </html>
  );
}
