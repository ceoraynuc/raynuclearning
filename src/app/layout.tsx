import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { DemoBar } from "@/components/demo/demo";
import "./globals.css";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], axes: ["opsz", "wdth"] });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://raynuclearning.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Raynuc Learning — AI-powered entry test preparation",
    template: "%s · Raynuc Learning",
  },
  description:
    "Prepare for NUST NET, FAST, NED, GIKI, ECAT, IBA, LUMS and more with topic-wise MCQs, adaptive tests that target your weak topics, university-pattern mocks and Raynuc, your AI study partner.",
  applicationName: "Raynuc Learning",
  openGraph: {
    type: "website",
    siteName: "Raynuc Learning",
    url: siteUrl,
    images: [{ url: "/raynuc-mark.png", width: 1024, height: 1024, alt: "Raynuc Learning" }],
  },
  twitter: { card: "summary" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0c10" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable} ${display.variable}`}>
      <body className="min-h-dvh">
        <Providers>
          <DemoBar />
          {children}
        </Providers>
      </body>
    </html>
  );
}
