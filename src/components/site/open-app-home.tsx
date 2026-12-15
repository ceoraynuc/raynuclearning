"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Inside the Raynuc apps (Android, iPhone/iPad, Windows) and the home-screen web app,
 * the home page is the student's Today screen, not the marketing page. A visitor in a
 * normal browser still sees the public home page.
 */
export function isInstalledApp() {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent;
  return (
    /RaynucApp/.test(ua) || // set by the app builds
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && (navigator as Navigator & { standalone?: boolean }).standalone === true) ||
    /; wv\)/.test(ua) || // Android WebView (the Android app)
    (/(iPhone|iPad|iPod)/.test(ua) && !/Safari\//.test(ua)) || // iOS WKWebView (the iPhone/iPad app)
    /Electron\//.test(ua) // the Windows app
  );
}

export function OpenAppHome() {
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (pathname === "/" && isInstalledApp()) router.replace("/dashboard");
  }, [pathname, router]);
  return null;
}
