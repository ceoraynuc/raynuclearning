import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/client";

const limitCopy: Record<string, string> = {
  daily_practice_questions: "You've reached today's practice questions on the Free plan.",
  daily_adaptive_tests: "You've used today's adaptive test on the Free plan.",
  daily_ai_requests: "You've used today's Raynuc questions.",
};

/** Upgrade prompt for 429 plan_limit_reached / 402 pro_required. Returns null for other errors. */
export function LimitNotice({ error }: { error: unknown }) {
  if (!(error instanceof ApiError)) return null;
  if (error.code !== "plan_limit_reached" && error.code !== "pro_required") return null;
  const key = (error.details.limit_key as string) || "";
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-line bg-surface-2 p-5 sm:flex-row sm:items-center">
      <div className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-ink-fg"><Lock className="size-4" /></div>
      <div className="flex-1">
        <p className="font-medium">{error.code === "pro_required" ? "This is part of Pro" : limitCopy[key] || error.message}</p>
        <p className="text-sm text-muted">Limits reset daily. Pro (Rs 399/month) removes practice and adaptive limits and unlocks every mock.</p>
      </div>
      <Button asChild><Link href="/pricing">Upgrade</Link></Button>
    </div>
  );
}
