"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Field, Input, NativeSelect } from "@/components/ui/input";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api/client";
import { AuthCard, FormError } from "./auth-card";
import { classLevels, parseError } from "./fields";
import { RedirectIfAuthed } from "./redirect-if-authed";
import { UniversityChips } from "./university-chips";

export function SignupForm() {
  const { register } = useAuth();
  const router = useRouter();
  const [f, setF] = useState({ name: "", email: "", password: "", password_confirmation: "", city: "", class_level: "" });
  const [targets, setTargets] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const tests = useQuery({ queryKey: ["entry-tests"], queryFn: api.entryTests });

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const local: Record<string, string> = {};
    if (f.password.length < 8) local.password = "Use at least 8 characters.";
    if (f.password !== f.password_confirmation) local.password_confirmation = "Passwords don't match.";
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
        password_confirmation: f.password_confirmation,
        city: f.city.trim() || undefined,
        class_level: f.class_level || undefined,
        target_universities: targets.length ? targets : undefined,
      });
      router.replace("/dashboard?welcome=1");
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
      description="Start practising in under a minute. No card needed."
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
          <Input className="h-12 text-[15px]" id="name" autoComplete="name" required value={f.name} onChange={set("name")} aria-invalid={!!fields.name} />
        </Field>
        <Field label="Email" htmlFor="email" error={fields.email}>
          <Input className="h-12 text-[15px]" id="email" type="email" autoComplete="email" required value={f.email} onChange={set("email")} aria-invalid={!!fields.email} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" htmlFor="password" error={fields.password} hint="At least 8 characters">
            <Input className="h-12 text-[15px]" id="password" type="password" autoComplete="new-password" required value={f.password} onChange={set("password")} aria-invalid={!!fields.password} />
          </Field>
          <Field label="Confirm password" htmlFor="password_confirmation" error={fields.password_confirmation}>
            <Input className="h-12 text-[15px]" id="password_confirmation" type="password" autoComplete="new-password" required value={f.password_confirmation} onChange={set("password_confirmation")} aria-invalid={!!fields.password_confirmation} />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="City (optional)" htmlFor="city" error={fields.city}>
            <Input className="h-12 text-[15px]" id="city" autoComplete="address-level2" value={f.city} onChange={set("city")} />
          </Field>
          <Field label="Class (optional)" htmlFor="class_level" error={fields.class_level}>
            <NativeSelect id="class_level" value={f.class_level} onChange={set("class_level")}>
              <option value="">Select…</option>
              {classLevels.map((c) => <option key={c}>{c}</option>)}
            </NativeSelect>
          </Field>
        </div>
        <UniversityChips tests={tests.data} loading={tests.isLoading} value={targets} onChange={setTargets} error={fields.target_universities} />
        <Button type="submit" size="lg" loading={busy} className="mt-1 w-full">Create account</Button>
        <p className="text-center text-xs text-subtle">
          By signing up you agree to our <Link href="/terms" className="underline underline-offset-2">Terms</Link> and{" "}
          <Link href="/privacy" className="underline underline-offset-2">Privacy policy</Link>.
        </p>
      </form>
    </AuthCard>
  );
}
