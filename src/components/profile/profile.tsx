"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Camera, CheckCircle2, MailWarning } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import type { User } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, NativeSelect } from "@/components/ui/input";
import { Container, PageHeader } from "@/components/ui/section";
import { classLevels, parseError } from "@/components/auth/fields";
import { FormError } from "@/components/auth/auth-card";
import { UniversityChips } from "@/components/auth/university-chips";
import { formatDate, initials } from "@/lib/utils";

export function Profile() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <Container className="pb-10">
      <PageHeader eyebrow="Account" title="Profile" description="Your details help us tailor mocks and suggestions to the tests you're targeting." />
      <div className="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="flex flex-col gap-6">
          <AvatarCard user={user} />
          <EmailCard user={user} />
        </div>
        <div className="flex flex-col gap-6">
          <DetailsForm user={user} />
          <PasswordForm />
        </div>
      </div>
    </Container>
  );
}

function AvatarCard({ user }: { user: User }) {
  const { setUser } = useAuth();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file.");
    if (file.size > 2 * 1024 * 1024) return toast.error("Image must be 2 MB or smaller.");
    setBusy(true);
    try {
      setUser(await api.uploadAvatar(file));
      toast.success("Photo updated");
    } catch (err) {
      const p = parseError(err);
      toast.error(p.fields.avatar || p.message || "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="flex flex-col items-center text-center">
        <div className="relative">
          {user.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.avatar_url} alt="" className="size-24 rounded-full border border-line object-cover" />
          ) : (
            <div className="grid size-24 place-items-center rounded-full bg-ink font-display text-3xl text-ink-fg">{initials(user.name)}</div>
          )}
          <button
            type="button"
            onClick={() => ref.current?.click()}
            disabled={busy}
            className="absolute -bottom-1 -right-1 grid size-9 place-items-center rounded-full border border-line bg-surface shadow-soft transition hover:bg-surface-2 disabled:opacity-50"
            aria-label="Change profile photo"
          >
            <Camera className="size-4" />
          </button>
          <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={onFile} tabIndex={-1} />
        </div>
        <p className="mt-4 font-medium">{user.name}</p>
        <p className="text-sm text-muted">{user.email}</p>
        <div className="mt-3 flex items-center gap-2">
          <Badge variant={user.plan.is_pro ? "ink" : "outline"}>{user.plan.name}</Badge>
          <Badge>Joined {formatDate(user.created_at, { month: "short", year: "numeric" })}</Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function EmailCard({ user }: { user: User }) {
  const [busy, setBusy] = useState(false);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Email</CardTitle>
      </CardHeader>
      <CardContent className="pt-3">
        {user.email_verified ? (
          <p className="flex items-center gap-2 text-sm text-success"><CheckCircle2 className="size-4" /> Verified</p>
        ) : (
          <>
            <p className="flex items-start gap-2 text-sm text-warn"><MailWarning className="mt-0.5 size-4 shrink-0" /> Not verified yet. Verification is needed before paying for Pro.</p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4 w-full"
              loading={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const r = await api.resendVerification();
                  toast.success(r?.message || "Verification email sent");
                } catch (e) {
                  toast.error((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              Resend verification email
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function DetailsForm({ user }: { user: User }) {
  const { setUser } = useAuth();
  const tests = useQuery({ queryKey: ["entry-tests"], queryFn: api.entryTests });
  const [f, setF] = useState({ name: user.name, phone: user.phone ?? "", city: user.city ?? "", class_level: user.class_level ?? "" });
  const [targets, setTargets] = useState<string[]>(user.target_universities);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setFields({});
    try {
      const u = await api.updateMe({
        name: f.name.trim(),
        phone: f.phone.trim() || null,
        city: f.city.trim() || null,
        class_level: f.class_level || null,
        target_universities: targets,
      });
      setUser(u);
      toast.success("Profile saved");
    } catch (err) {
      const p = parseError(err);
      setError(p.message || null);
      setFields(p.fields);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal details</CardTitle>
        <CardDescription>Only your first name and city ever appear on public leaderboards.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
          <FormError message={error} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="p-name" error={fields.name}>
              <Input id="p-name" value={f.name} onChange={set("name")} autoComplete="name" aria-invalid={!!fields.name} />
            </Field>
            <Field label="Phone" htmlFor="p-phone" error={fields.phone}>
              <Input id="p-phone" type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" placeholder="03xx xxxxxxx" />
            </Field>
            <Field label="City" htmlFor="p-city" error={fields.city}>
              <Input id="p-city" value={f.city} onChange={set("city")} autoComplete="address-level2" />
            </Field>
            <Field label="Class" htmlFor="p-class" error={fields.class_level}>
              <NativeSelect id="p-class" value={f.class_level} onChange={set("class_level")}>
                <option value="">Select…</option>
                {[...new Set([...classLevels, ...(f.class_level ? [f.class_level] : [])])].map((c) => <option key={c}>{c}</option>)}
              </NativeSelect>
            </Field>
          </div>
          <UniversityChips label="Target tests" tests={tests.data} loading={tests.isLoading} value={targets} onChange={setTargets} error={fields.target_universities} />
          <div className="flex justify-end">
            <Button type="submit" loading={busy}>Save changes</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function PasswordForm() {
  const [f, setF] = useState({ current_password: "", password: "", password_confirmation: "" });
  const [busy, setBusy] = useState(false);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (f.password.length < 8) return setFields({ password: "Use at least 8 characters." });
    if (f.password !== f.password_confirmation) return setFields({ password_confirmation: "Passwords don't match." });
    setBusy(true);
    setFields({});
    setError(null);
    try {
      await api.changePassword(f);
      setF({ current_password: "", password: "", password_confirmation: "" });
      toast.success("Password changed");
    } catch (err) {
      const p = parseError(err);
      setError(p.message || null);
      setFields(p.fields);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Change password</CardTitle>
        <CardDescription>
          Forgot your current one? <Link href="/forgot-password" className="underline underline-offset-4">Reset it by email</Link>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-3" noValidate>
          {error && <div className="sm:col-span-3"><FormError message={error} /></div>}
          <Field label="Current password" htmlFor="cp" error={fields.current_password}>
            <Input id="cp" type="password" autoComplete="current-password" value={f.current_password} onChange={set("current_password")} aria-invalid={!!fields.current_password} />
          </Field>
          <Field label="New password" htmlFor="np" error={fields.password}>
            <Input id="np" type="password" autoComplete="new-password" value={f.password} onChange={set("password")} aria-invalid={!!fields.password} />
          </Field>
          <Field label="Confirm new" htmlFor="npc" error={fields.password_confirmation}>
            <Input id="npc" type="password" autoComplete="new-password" value={f.password_confirmation} onChange={set("password_confirmation")} aria-invalid={!!fields.password_confirmation} />
          </Field>
          <div className="flex justify-end sm:col-span-3">
            <Button type="submit" variant="secondary" loading={busy} disabled={!f.current_password || !f.password}>Update password</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
