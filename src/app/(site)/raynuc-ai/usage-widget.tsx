"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

export function AiUsageWidget() {
  const { status, user } = useAuth();
  const q = useQuery({ queryKey: ["ai-usage"], queryFn: api.aiUsage, enabled: status === "authenticated" });
  if (status === "loading") return <Skeleton className="h-24 rounded-[24px]" />;
  if (status === "guest") {
    return (
      <div className="rounded-[24px] bg-surface p-6 text-[0.875rem] text-muted shadow-sm ring-1 ring-line">
        <Link href="/signup" className="font-semibold text-brand hover:underline">Create a free account</Link> to start asking Raynuc.
      </div>
    );
  }
  if (q.isPending) return <Skeleton className="h-24 rounded-[24px]" />;
  if (q.isError || !q.data) return null;
  const t = q.data.today;
  return (
    <div className="rounded-[24px] bg-surface p-6 shadow-sm ring-2 ring-brand">
      <p className="flex items-center gap-2 text-sm font-medium"><Sparkles className="size-4 text-ai" /> Today on your {user?.plan.name} plan</p>
      {!q.data.enabled ? (
        <p className="mt-2 text-sm text-muted">Raynuc is temporarily switched off by the admin.</p>
      ) : t.limit === null ? (
        <p className="mt-2 text-sm text-muted">Unlimited questions today ({t.used} used).</p>
      ) : (
        <>
          <p className="display mt-3 text-[2.25rem] font-bold tabular-nums">
            {t.remaining} <span className="font-sans text-[0.875rem] font-medium tracking-normal text-muted">of {t.limit} left</span>
          </p>
          <Progress className="mt-3" value={(t.used / Math.max(1, t.limit)) * 100} label="Raynuc questions used today" />
        </>
      )}
    </div>
  );
}
