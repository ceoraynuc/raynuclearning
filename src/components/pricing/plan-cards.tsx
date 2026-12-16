import Link from "next/link";
import { Check } from "lucide-react";
import type { Plan } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, nf } from "@/lib/utils";

/** Free + Pro plan cards, straight from /plans. */
export function PlanCards({ plans, className }: { plans: Plan[]; className?: string }) {
  return (
    <div className={cn("grid gap-4 md:grid-cols-2", className)}>
      {plans.map((p) => {
        const pro = !p.is_free;
        return (
          <div
            key={p.id}
            className={cn(
              "relative flex flex-col rounded-[28px] p-7 sm:p-9",
              pro ? "bg-surface shadow-lift ring-2 ring-brand" : "bg-surface shadow-sm ring-1 ring-line",
            )}
          >
            <div className="flex items-center gap-2">
              <h3 className="text-[1.0625rem] font-semibold tracking-[-0.01em]">{p.name}</h3>
              {pro && <Badge variant="pro">Everything unlocked</Badge>}
            </div>
            {p.description && <p className="mt-1.5 text-[0.875rem] text-muted">{p.description}</p>}
            <p className="mt-7 flex items-baseline gap-2">
              {p.is_free ? (
                <span className="display text-[3.5rem] font-bold">Free</span>
              ) : (
                <>
                  <span className="text-[1.0625rem] font-semibold text-muted">Rs</span>
                  <span className="display text-[3.5rem] font-bold tabular-nums">{nf.format(p.price)}</span>
                  <span className="text-[0.875rem] text-muted">per {p.duration_days} days</span>
                </>
              )}
            </p>
            <p className="mt-1 text-[0.8125rem] text-subtle">{p.is_free ? "No card, no time limit." : "Pay by JazzCash, Easypaisa or bank transfer."}</p>
            <ul className="mt-7 flex-1 space-y-3 text-[0.875rem]">
              {p.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <span className={cn("mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full", pro ? "bg-brand text-brand-fg" : "bg-surface-2 text-fg")}>
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <Button asChild size="lg" className="mt-9 w-full" variant={pro ? "primary" : "secondary"}>
              <Link href={pro ? `/billing?upgrade=${p.slug}` : "/signup"}>{pro ? `Get ${p.name}` : "Start free"}</Link>
            </Button>
          </div>
        );
      })}
    </div>
  );
}
