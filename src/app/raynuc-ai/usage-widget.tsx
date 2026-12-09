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
  if (status === "loading") return <Skeleton className="h-24 rounded-2xl" />;
  if (status === "guest") {
    return (
      <div className="rounded-2xl border border-line bg-surface p-5 text-sm text-muted">
        <Link href="/signup" className="font-medium text-fg underline underline-offset-4">Create a free account</Link> to start asking Raynuc.
      </div>
    );
  }
  if (q.isPending) return <Skeleton className="h-24 rounded-2xl" />;
  if (q.isError || !q.data) return null;
  const t = q.data.today;
  return (
    <div className="rounded-2xl border border-ink bg-surface p-5">
      <p className="flex items-center gap-2 text-sm font-medium"><Sparkles className="size-4" /> Today on your {user?.plan.name} plan</p>
      {!q.data.enabled ? (
        <p className="mt-2 text-sm text-muted">Raynuc is temporarily switched off by the admin.</p>
      ) : t.limit === null ? (
        <p className="mt-2 text-sm text-muted">Unlimited questions today ({t.used} used).</p>
      ) : (
        <>
          <p className="mt-2 font-display text-3xl leading-none tabular-nums">
            {t.remaining} <span className="font-sans text-sm text-muted">of {t.limit} left</span>
          </p>
          <Progress className="mt-3" value={(t.used / Math.max(1, t.limit)) * 100} label="Raynuc questions used today" />
        </>
      )}
    </div>
  );
}
