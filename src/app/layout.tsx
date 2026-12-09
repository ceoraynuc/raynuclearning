import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Providers } from "@/components/providers";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import "./globals.css";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const display = Instrument_Serif({ variable: "--font-display", subsets: ["latin"], weight: "400" });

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
    images: [{ url: "/logo.png", width: 2000, height: 2000, alt: "Raynuc Learning" }],
  },
  twitter: { card: "summary" },
  icons: { icon: "/favicon.ico" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafaf9" },
    { media: "(prefers-color-scheme: dark)", color: "#09090a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable} ${display.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <Providers>
          <Header />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
