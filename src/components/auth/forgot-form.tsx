"use client";
import Link from "next/link";
import { useState } from "react";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { api } from "@/lib/api/client";
import { AuthCard, FormError } from "./auth-card";
import { parseError } from "./fields";

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErr, setFieldErr] = useState<string | undefined>();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setFieldErr(undefined);
    try {
      await api.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      const p = parseError(err);
      setError(p.message || null);
      setFieldErr(p.fields.email);
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <AuthCard title="Check your inbox" footer={<Link href="/login" className="font-semibold text-brand hover:underline">Back to log in</Link>}>
        <div className="flex gap-3 rounded-2xl bg-surface-2 p-4 text-sm text-muted">
          <MailCheck className="mt-0.5 size-5 shrink-0 text-fg" />
          <p>If an account exists for <span className="font-medium text-fg">{email}</span>, we&apos;ve sent a link to reset your password. It may take a minute to arrive.</p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Reset your password"
      description="Enter your account email and we'll send you a reset link."
      footer={<Link href="/login" className="font-semibold text-brand hover:underline">Back to log in</Link>}
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <FormError message={error} />
        <Field label="Email" htmlFor="email" error={fieldErr}>
          <Input className="h-12 text-[0.9375rem]" id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!fieldErr} />
        </Field>
        <Button type="submit" size="lg" loading={busy} className="w-full">Send reset link</Button>
      </form>
    </AuthCard>
  );
}
