"use client";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";

/** Client guard for authenticated pages (token lives in localStorage). */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (status === "guest") router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, router, pathname]);
  if (status !== "authenticated") {
    return (
      <div className="grid min-h-[50vh] place-items-center" aria-busy="true">
        <Loader2 className="size-5 animate-spin text-muted" aria-label="Loading your account" />
      </div>
    );
  }
  return <>{children}</>;
}
