"use client";

import { FlaskConical, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { DEMO, api, tokenStore } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

// Kept in sync with DEMO_ACCOUNTS in src/lib/api/demo/engine.ts (not imported, so the
// demo data bundle only loads when the demo API is actually used).
export const demoAccounts = [
  { label: "Free plan", email: "student@raynuc.demo", password: "demo1234", hint: "Daily limits apply, Pro papers locked" },
  { label: "Pro plan", email: "pro@raynuc.demo", password: "demo1234", hint: "Everything unlocked" },
];

/** Slim notice shown on every page while the site runs on demo data. */
export function DemoBar() {
  const qc = useQueryClient();
  if (!DEMO) return null;
  return (
    <div id="demo-bar" className="relative z-[55] flex h-7 items-center justify-center gap-2 overflow-hidden whitespace-nowrap border-b border-reward/30 bg-reward-soft px-4 text-center text-[12.5px] text-fg">
      <FlaskConical className="size-3.5 shrink-0 opacity-80" aria-hidden />
      <p>
        <span className="font-semibold">Demo mode.</span> <span className="text-muted"><span className="hidden sm:inline">Real question bank, sample accounts. Everything stays in this browser.</span><span className="sm:hidden">Sample data on this device.</span></span>
      </p>
      <button
        type="button"
        className="ml-1 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium underline-offset-2 opacity-90 hover:underline"
        onClick={async () => {
          const { resetDemo } = await import("@/lib/api/demo/engine");
          resetDemo();
          tokenStore.set(null);
          qc.clear();
          // Full reload so every cached view starts again from the fresh demo data.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = "/";
        }}
      >
        <RotateCcw className="size-3" aria-hidden /> Reset
      </button>
    </div>
  );
}

/** One-tap demo logins for the login page. */
export function DemoLogins({ onDone }: { onDone: () => void }) {
  const { login } = useAuth();
  const [busy, setBusy] = useState<string | null>(null);
  if (!DEMO) return null;
  return (
    <div className="mb-6 rounded-2xl bg-brand-soft/60 p-4 ring-1 ring-brand/15">
      <p className="text-sm font-semibold">Try the demo</p>
      <p className="mt-0.5 text-[13px] text-muted">Both accounts use the password <span className="font-mono text-fg">demo1234</span> and come with some sample practice history.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {demoAccounts.map((a) => (
          <button
            key={a.email}
            type="button"
            disabled={!!busy}
            onClick={async () => {
              setBusy(a.email);
              try {
                await login(a.email, a.password, true);
                onDone();
              } catch {
                toast.error("Couldn't start the demo. Try Reset in the bar above.");
                setBusy(null);
              }
            }}
            className="rounded-xl bg-surface p-3 text-left shadow-sm ring-1 ring-line transition hover:ring-brand/40 disabled:opacity-60"
          >
            <span className="block text-[13px] font-semibold">{busy === a.email ? "Signing in…" : `Log in with ${a.label}`}</span>
            <span className="mt-0.5 block text-[12px] text-muted">{a.email}</span>
            <span className="mt-0.5 block text-[12px] text-subtle">{a.hint}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Demo-only: approve your own pending payment so the Pro switch can be seen end to end. */
export function DemoApprove({ paymentId }: { paymentId: number }) {
  const qc = useQueryClient();
  const { refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  if (!DEMO) return null;
  return (
    <Button
      size="sm"
      variant="soft"
      loading={busy}
      onClick={async () => {
        setBusy(true);
        await api.demoApprovePayment(paymentId);
        await refresh();
        await qc.invalidateQueries();
        toast.success("Approved (demo). Pro is now active for 30 days.");
        setBusy(false);
      }}
    >
      Approve as admin (demo)
    </Button>
  );
}
