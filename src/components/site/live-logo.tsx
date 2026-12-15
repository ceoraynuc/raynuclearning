"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";

/**
 * The live Raynuc logo: a small cursive "r" drawn like pen ink in a round sage badge.
 * It keeps moving gently, and every tap scribbles it out and draws a new form
 * (planet, pen, notebook and more). The drawing engine lives in /public/raynuc-logo.js,
 * the same file the mobile and desktop apps use, so the logo is identical everywhere.
 */

type RaynucLogoAttrs = {
  size?: string | number;
  shape?: "circle" | "square";
  theme?: "tile" | "ink" | "night" | "white";
  variant?: string | number;
  autoplay?: string | number;
  static?: boolean | "";
};

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "raynuc-logo": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & RaynucLogoAttrs;
    }
  }
}

let loading: Promise<void> | null = null;

/** Loads the logo engine once per page. */
export function loadRaynucLogo(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (customElements.get("raynuc-logo")) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "/raynuc-logo.js";
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        loading = null;
        reject(new Error("Raynuc logo failed to load"));
      };
      document.head.appendChild(s);
    });
  }
  return loading;
}

export function LiveLogo({
  className,
  variant,
  autoplay,
  still,
  shape = "circle",
  label = "Raynuc Learning",
}: {
  className?: string;
  variant?: string | number;
  autoplay?: number;
  still?: boolean;
  shape?: "circle" | "square";
  label?: string;
}) {
  useEffect(() => {
    loadRaynucLogo().catch(() => {});
  }, []);

  return (
    <raynuc-logo
      size="auto"
      shape={shape}
      variant={variant}
      autoplay={autoplay}
      static={still ? "" : undefined}
      role="img"
      aria-label={label}
      className={cn("raynuc-live-logo block size-8 shrink-0", className)}
      suppressHydrationWarning
    />
  );
}
