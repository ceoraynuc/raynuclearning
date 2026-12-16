"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth";
import { AuthCard, FormError } from "./auth-card";
import { parseError } from "./fields";
import { RedirectIfAuthed } from "./redirect-if-authed";
import { PasswordInput } from "./password-input";

export function SignupForm() {
  const { register } = useAuth();
  const router = useRouter();
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const local: Record<string, string> = {};
    if (f.password.length < 8) local.password = "Use at least 8 characters.";
    if (Object.keys(local).length) {
      setFields(local);
      return;
    }
    setBusy(true);
    setError(null);
    setFields({});
    try {
      await register({
        name: f.name.trim(),
        email: f.email.trim(),
        password: f.password,
        password_confirmation: f.password,
      });
      // University, field, subjects and round are picked right after, in the quick setup.
      router.replace("/welcome");
    } catch (err) {
      const p = parseError(err);
      setError(p.message || null);
      setFields(p.fields);
      setBusy(false);
    }
  }

  return (
    <AuthCard
      title="Create your free account"
      description="Three fields, then pick your university. No card needed."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand hover:underline">Log in</Link>
        </>
      }
    >
      <RedirectIfAuthed />
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <FormError message={error} />
        <Field label="Full name" htmlFor="name" error={fields.name}>
          <Input id="name" autoComplete="name" required value={f.name} onChange={set("name")} aria-invalid={!!fields.name} />
        </Field>
        <Field label="Email" htmlFor="email" error={fields.email}>
          <Input id="email" type="email" autoComplete="email" required value={f.email} onChange={set("email")} aria-invalid={!!fields.email} />
        </Field>
        <Field label="Password" htmlFor="password" error={fields.password} hint="At least 8 characters">
          <PasswordInput id="password" autoComplete="new-password" value={f.password} onChange={set("password")} invalid={!!fields.password} />
        </Field>
        <Button type="submit" size="lg" loading={busy} className="mt-1 w-full">Create account</Button>
        <p className="text-center text-xs text-subtle">
          By signing up you agree to our <Link href="/terms" className="underline underline-offset-2">Terms</Link> and{" "}
          <Link href="/privacy" className="underline underline-offset-2">Privacy policy</Link>.
        </p>
      </form>
    </AuthCard>
  );
}
