"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { api } from "@/lib/api/client";
import { AuthCard, FormError } from "./auth-card";
import { parseError } from "./fields";

export function ResetForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") || "";
  const [email, setEmail] = useState(params.get("email") || "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  if (!token) {
    return (
      <AuthCard title="Link incomplete" description="This reset link is missing its token. Request a new one.">
        <Button asChild className="w-full"><Link href="/forgot-password">Request a new link</Link></Button>
      </AuthCard>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setFields({ password: "Use at least 8 characters." });
    if (password !== confirm) return setFields({ password_confirmation: "Passwords don't match." });
    setBusy(true);
    setError(null);
    setFields({});
    try {
      await api.resetPassword({ token, email: email.trim(), password, password_confirmation: confirm });
      router.replace("/login?reset=1");
    } catch (err) {
      const p = parseError(err);
      setError(p.message || p.fields.token || null);
      setFields(p.fields);
      setBusy(false);
    }
  }

  return (
    <AuthCard title="Choose a new password" footer={<Link href="/login" className="font-semibold text-brand hover:underline">Back to log in</Link>}>
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <FormError message={error} />
        <Field label="Email" htmlFor="email" error={fields.email}>
          <Input className="h-12 text-[0.9375rem]" id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!fields.email} />
        </Field>
        <Field label="New password" htmlFor="password" error={fields.password} hint="At least 8 characters">
          <Input className="h-12 text-[0.9375rem]" id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!fields.password} />
        </Field>
        <Field label="Confirm new password" htmlFor="password_confirmation" error={fields.password_confirmation}>
          <Input className="h-12 text-[0.9375rem]" id="password_confirmation" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-invalid={!!fields.password_confirmation} />
        </Field>
        <Button type="submit" size="lg" loading={busy} className="w-full">Update password</Button>
      </form>
    </AuthCard>
  );
}
