"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, MailOpen } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import { AuthCard } from "./auth-card";

export function VerifyEmail() {
  const params = useSearchParams();
  const { user, status, refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  const verifiedParam = params.get("verified") === "1";

  useEffect(() => {
    if (verifiedParam && status === "authenticated") void refresh();
    // only on mount/after auth resolves
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verifiedParam, status]);

  if (verifiedParam || user?.email_verified) {
    return (
      <AuthCard title="Email verified">
        <div className="flex gap-3 rounded-2xl bg-success-bg p-4 text-sm text-success">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
          <p>Your email is confirmed. You can now upgrade to Pro and receive account emails.</p>
        </div>
        <Button asChild size="lg" className="mt-6 w-full"><Link href="/dashboard">Go to dashboard</Link></Button>
      </AuthCard>
    );
  }

  async function resend() {
    setBusy(true);
    try {
      const r = await api.resendVerification();
      toast.success(r?.message || "Verification email sent.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard
      title="Verify your email"
      description={user ? <>We sent a confirmation link to <span className="font-medium text-fg">{user.email}</span>.</> : "We sent a confirmation link to your inbox."}
      footer={<Link href="/dashboard" className="font-medium text-fg underline-offset-4 hover:underline">Skip for now</Link>}
    >
      <div className="flex gap-3 rounded-2xl bg-surface-2 p-4 text-sm text-muted">
        <MailOpen className="mt-0.5 size-5 shrink-0 text-fg" />
        <p>Open the email and click the link to confirm your address. Check your spam folder if you don&apos;t see it. Verification is required before paying for Pro.</p>
      </div>
      {status === "authenticated" ? (
        <Button variant="secondary" size="lg" className="mt-6 w-full" loading={busy} onClick={resend}>Resend verification email</Button>
      ) : status === "guest" ? (
        <Button asChild variant="secondary" size="lg" className="mt-6 w-full"><Link href="/login?next=/verify-email">Log in to resend</Link></Button>
      ) : null}
    </AuthCard>
  );
}
