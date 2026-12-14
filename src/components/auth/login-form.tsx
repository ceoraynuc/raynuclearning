"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth";
import { AuthCard, FormError } from "./auth-card";
import { parseError } from "./fields";
import { RedirectIfAuthed, safeNext } from "./redirect-if-authed";
import { DemoLogins } from "@/components/demo/demo";

export function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const reset = params.get("reset") === "1";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setFields({});
    try {
      await login(email.trim(), password, remember);
      router.replace(safeNext(params.get("next")));
    } catch (err) {
      const p = parseError(err);
      setError(p.message || null);
      setFields(p.fields);
      setBusy(false);
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      description="Log in to continue your preparation."
      footer={
        <>
          New to Raynuc?{" "}
          <Link href="/signup" className="font-semibold text-brand hover:underline">Create a free account</Link>
        </>
      }
    >
      <RedirectIfAuthed />
      <DemoLogins onDone={() => router.replace(safeNext(params.get("next")))} />
      {reset && <p className="mb-4 rounded-xl bg-success-bg px-3.5 py-2.5 text-sm text-success">Password updated. Log in with your new password.</p>}
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <FormError message={error} />
        <Field label="Email" htmlFor="email" error={fields.email}>
          <Input className="h-12 text-[15px]" id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!fields.email} />
        </Field>
        <Field label="Password" htmlFor="password" error={fields.password}>
          <Input className="h-12 text-[15px]" id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!fields.password} />
        </Field>
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-muted">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 accent-[var(--brand)]" />
            Remember me
          </label>
          <Link href="/forgot-password" className="text-muted underline-offset-4 hover:text-fg hover:underline">Forgot password?</Link>
        </div>
        <Button type="submit" size="lg" loading={busy} className="mt-1 w-full">Log in</Button>
      </form>
    </AuthCard>
  );
}
