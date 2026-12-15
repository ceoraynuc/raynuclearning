"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { api, ApiError } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";

type Errors = Partial<Record<"name" | "email" | "subject" | "message" | "form", string>>;

export function ContactForm() {
  const params = useSearchParams();
  const { user } = useAuth();
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      name: String(fd.get("name") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      subject: String(fd.get("subject") || "").trim() || undefined,
      message: String(fd.get("message") || "").trim(),
    };
    const errs: Errors = {};
    if (!body.name) errs.name = "Please enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(body.email)) errs.email = "Please enter a valid email.";
    if (body.message.length < 10) errs.message = "Please write at least a sentence (10+ characters).";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await api.contact(body);
      setSent(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        const f = err.fields;
        setErrors({ name: f.name?.[0], email: f.email?.[0], subject: f.subject?.[0], message: f.message?.[0], form: err.message });
      } else {
        setErrors({ form: err instanceof Error ? err.message : "Couldn't send your message." });
      }
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center py-14 text-center" role="status">
          <CheckCircle2 className="size-8 text-success" />
          <p className="mt-4 text-lg font-semibold">Message sent</p>
          <p className="mt-1 max-w-sm text-sm text-muted">Thanks — we&apos;ll reply to your email, usually within a day or two.</p>
          <Button variant="secondary" className="mt-6" onClick={() => setSent(false)}>Send another</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="name" error={errors.name}>
            <Input id="name" name="name" autoComplete="name" defaultValue={user?.name ?? ""} aria-invalid={!!errors.name} required />
          </Field>
          <Field label="Email" htmlFor="email" error={errors.email}>
            <Input id="email" name="email" type="email" autoComplete="email" defaultValue={user?.email ?? ""} aria-invalid={!!errors.email} required />
          </Field>
          <Field label="Subject" htmlFor="subject" error={errors.subject} className="sm:col-span-2">
            <Input id="subject" name="subject" defaultValue={params.get("subject") ?? ""} placeholder="Optional" />
          </Field>
          <Field label="Message" htmlFor="message" error={errors.message} className="sm:col-span-2">
            <Textarea id="message" name="message" rows={6} aria-invalid={!!errors.message} required />
          </Field>
          {errors.form && <p role="alert" className="text-sm text-danger sm:col-span-2">{errors.form}</p>}
          <div className="sm:col-span-2">
            <Button type="submit" loading={loading} size="lg">Send message</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
