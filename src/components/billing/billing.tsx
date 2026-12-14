"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarClock, Check, CheckCircle2, Clock3, CreditCard, FileText, Info, MailWarning, ReceiptText, Upload, X, XCircle } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import type { LimitUsage, Payment, PaymentMethods, Plan } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { parseError } from "@/components/auth/fields";
import { FormError } from "@/components/auth/auth-card";
import { DemoApprove } from "@/components/demo/demo";
import { cn, formatDate, formatDateTime, formatPrice, methodLabel } from "@/lib/utils";

const METHODS = ["jazzcash", "easypaisa", "bank_transfer"] as const;
type Method = (typeof METHODS)[number];
const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

export function Billing() {
  const { user } = useAuth();
  const params = useSearchParams();
  const sub = useQuery({ queryKey: ["billing", "subscription"], queryFn: api.subscription });
  const plans = useQuery({ queryKey: ["plans"], queryFn: api.plans });
  const payments = useQuery({ queryKey: ["billing", "payments"], queryFn: api.payments });
  const upgradeRef = useRef<HTMLDivElement>(null);
  const wantsUpgrade = params.get("upgrade") === "pro";

  useEffect(() => {
    if (wantsUpgrade && upgradeRef.current && sub.data) upgradeRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [wantsUpgrade, sub.data]);

  if (!user) return null;
  const pro = plans.data?.find((p) => p.slug === "pro");
  const pending = payments.data?.find((p) => p.status === "pending");

  return (
    <AppPage>
      <AppTitle title="Billing" description="Your plan, today's usage and Pro payments." />

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Current plan</CardTitle>
          </CardHeader>
          <CardContent>
            {sub.isLoading ? <Skeleton className="h-32" /> : sub.isError ? (
              <ErrorState error={sub.error} onRetry={() => sub.refetch()} />
            ) : sub.data ? (
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <p className="font-display text-4xl leading-none">{sub.data.plan.name}</p>
                    <Badge variant={sub.data.plan.is_free ? "outline" : "ink"}>{sub.data.plan.is_free ? "Free" : `${formatPrice(sub.data.plan.price)} / ${sub.data.plan.duration_days} days`}</Badge>
                  </div>
                  {sub.data.subscription ? (
                    <p className="mt-3 flex items-center gap-2 text-sm text-muted">
                      <CalendarClock className="size-4" />
                      {sub.data.subscription.ends_at ? (
                        <>Active until {formatDate(sub.data.subscription.ends_at)}{sub.data.subscription.days_left !== null && <> · {sub.data.subscription.days_left} days left</>}</>
                      ) : (
                        "Active"
                      )}
                    </p>
                  ) : (
                    <p className="mt-3 text-sm text-muted">{sub.data.plan.description}</p>
                  )}
                  <ul className="mt-4 grid gap-1.5 text-sm sm:grid-cols-2">
                    {sub.data.plan.features.map((f) => (
                      <li key={f} className="flex gap-2 text-muted"><Check className="mt-0.5 size-4 shrink-0 text-fg" />{f}</li>
                    ))}
                  </ul>
                </div>
                {!user.plan.is_pro ? (
                  <Button onClick={() => upgradeRef.current?.scrollIntoView({ behavior: "smooth" })} className="shrink-0">Upgrade to Pro</Button>
                ) : (
                  <Button variant="secondary" onClick={() => upgradeRef.current?.scrollIntoView({ behavior: "smooth" })} className="shrink-0">Renew Pro</Button>
                )}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s usage</CardTitle>
            <CardDescription>Resets every day</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {sub.data ? (
              <>
                <Usage label="Practice questions" u={sub.data.usage.daily_practice_questions} />
                <Usage label="Adaptive tests" u={sub.data.usage.daily_adaptive_tests} />
                <Usage label="Raynuc AI" u={sub.data.usage.daily_ai_requests} />
                <p className="text-xs text-subtle">
                  Mocks: {sub.data.usage.mocks === "all" ? "all" : "free only"} · Library: {sub.data.usage.library === "all" ? "everything" : "free items"}
                </p>
              </>
            ) : (
              <Skeleton className="h-36" />
            )}
          </CardContent>
        </Card>
      </div>

      <div ref={upgradeRef} className="scroll-mt-24">
        {pending ? (
          <PendingNotice payment={pending} />
        ) : pro ? (
          <UpgradeFlow plan={pro} emailVerified={user.email_verified} highlight={wantsUpgrade} />
        ) : plans.isError ? (
          <ErrorState className="mt-6" error={plans.error} onRetry={() => plans.refetch()} />
        ) : plans.isLoading ? (
          <Skeleton className="mt-6 h-96 rounded-2xl" />
        ) : null}
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Payment history</CardTitle>
        </CardHeader>
        <CardContent>
          {payments.isLoading ? <Skeleton className="h-24" /> : payments.isError ? (
            <ErrorState error={payments.error} onRetry={() => payments.refetch()} />
          ) : payments.data && payments.data.length > 0 ? (
            <PaymentTable rows={payments.data} />
          ) : (
            <EmptyState icon={ReceiptText} title="No payments yet" description="Receipts you submit will appear here with their review status." />
          )}
        </CardContent>
      </Card>
    </AppPage>
  );
}

function Usage({ label, u }: { label: string; u: LimitUsage }) {
  const unlimited = u.limit === null;
  const v = unlimited ? 100 : u.limit ? (u.used / u.limit) * 100 : 0;
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm">
        <span>{label}</span>
        <span className="tabular-nums text-muted">{unlimited ? `${u.used} · unlimited` : `${u.used} / ${u.limit}`}</span>
      </div>
      <Progress value={v} tone={unlimited ? "success" : v >= 100 ? "danger" : "ink"} label={`${label} used`} />
    </div>
  );
}

function PendingNotice({ payment }: { payment: Payment }) {
  return (
    <Card className="mt-6 border-line-strong">
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="grid size-11 shrink-0 place-items-center rounded-full bg-warn-bg text-warn"><Clock3 className="size-5" /></div>
        <div className="flex-1">
          <p className="font-medium">Your payment is being reviewed</p>
          <p className="mt-1 text-sm text-muted">
            {formatPrice(payment.amount)} via {methodLabel[payment.method] ?? payment.method} · Transaction ID <span className="font-mono">{payment.reference}</span> · submitted {formatDateTime(payment.created_at)}.
            Pro is activated as soon as our team verifies it — usually within a few hours.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <Badge variant="warn">Pending review</Badge>
          <DemoApprove paymentId={payment.id} />
        </div>
      </CardContent>
    </Card>
  );
}

function UpgradeFlow({ plan, emailVerified, highlight }: { plan: Plan; emailVerified: boolean; highlight: boolean }) {
  const qc = useQueryClient();
  const methods = useQuery({ queryKey: ["payment-methods"], queryFn: api.paymentMethods });
  const [method, setMethod] = useState<Method>("jazzcash");
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState<{ code: string; amount: number } | null>(null);
  const [couponErr, setCouponErr] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileErr, setFileErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsVerify, setNeedsVerify] = useState(!emailVerified);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);

  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreview(url);
    return () => {
      URL.revokeObjectURL(url);
      setPreview(null);
    };
  }, [file]);

  const amount = applied ? applied.amount : plan.price;
  const accounts = methods.data?.manual ?? [];
  const account = accounts.find((a) => a.method === method)?.account ?? null;

  async function applyCoupon() {
    if (!coupon.trim()) return;
    setChecking(true);
    setCouponErr(null);
    try {
      const q = await api.quote(plan.slug, coupon.trim());
      setApplied({ code: q.coupon?.code ?? coupon.trim(), amount: q.amount });
    } catch (e) {
      setApplied(null);
      setCouponErr(parseError(e).message || "This coupon is not valid.");
    } finally {
      setChecking(false);
    }
  }

  function onFile(f: File | undefined) {
    setFileErr(null);
    if (!f) return setFile(null);
    if (!ACCEPT.includes(f.type)) return setFileErr("Use a JPG, PNG, WEBP or PDF file.");
    if (f.size > MAX_BYTES) return setFileErr("The file must be 5 MB or smaller.");
    setFile(f);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const local: Record<string, string> = {};
    if (!reference.trim()) local.reference = "Enter the transaction ID from your payment.";
    if (!file) local.receipt = "Attach a screenshot or PDF of the receipt.";
    if (Object.keys(local).length) return setFields(local);
    const fd = new FormData();
    fd.append("plan", plan.slug);
    fd.append("method", method);
    fd.append("reference", reference.trim());
    fd.append("receipt", file as File);
    if (applied) fd.append("coupon", applied.code);
    if (notes.trim()) fd.append("notes", notes.trim());
    setBusy(true);
    setError(null);
    setFields({});
    try {
      await api.submitPayment(fd);
      setDone(true);
      toast.success("Receipt received");
      await qc.invalidateQueries({ queryKey: ["billing"] });
    } catch (err) {
      if (err instanceof ApiError && err.code === "email_not_verified") setNeedsVerify(true);
      else if (err instanceof ApiError && err.code === "payment_pending") {
        setError(err.message);
        await qc.invalidateQueries({ queryKey: ["billing"] });
      } else {
        const p = parseError(err);
        setError(p.message || null);
        setFields(p.fields);
      }
    } finally {
      setBusy(false);
    }
  }

  async function checkout() {
    setCheckoutBusy(true);
    try {
      const r = await api.checkout(plan.slug, applied?.code);
      window.location.href = r.redirect_url;
    } catch (e) {
      toast.error((e as Error).message);
      setCheckoutBusy(false);
    }
  }

  if (done) {
    return (
      <Card className="mt-6">
        <CardContent className="flex flex-col items-center py-12 text-center">
          <div className="grid size-12 place-items-center rounded-full bg-success-bg text-success"><CheckCircle2 className="size-6" /></div>
          <p className="mt-4 text-lg font-semibold">Receipt received</p>
          <p className="mt-1 max-w-md text-sm text-muted">Pro will be activated once our team verifies the payment. You can follow the status below.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("mt-6", highlight && "border-line-strong shadow-soft")}>
      <CardHeader>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">Upgrade</p>
        <CardTitle className="text-xl">Get {plan.name} — {formatPrice(plan.price)} for {plan.duration_days} days</CardTitle>
        <CardDescription>Pay by JazzCash, Easypaisa or bank transfer, then upload your receipt. Our team verifies it and activates Pro.</CardDescription>
      </CardHeader>
      <CardContent>
        {needsVerify && (
          <div className="mb-6 flex flex-col gap-3 rounded-2xl bg-warn-bg p-4 text-sm text-warn sm:flex-row sm:items-center sm:justify-between">
            <p className="flex gap-2.5"><MailWarning className="mt-0.5 size-4 shrink-0" /> Verify your email before submitting a payment, so we can reach you about it.</p>
            <Button asChild size="sm" variant="secondary"><Link href="/verify-email">Verify email</Link></Button>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr]">
          {/* Step 1: pay */}
          <div>
            <Step n={1} title="Choose how you'll pay" />
            <div role="radiogroup" aria-label="Payment method" className="mt-4 grid grid-cols-3 gap-2">
              {METHODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={method === m}
                  onClick={() => setMethod(m)}
                  className={cn(
                    "rounded-xl border px-2 py-3 text-center text-sm font-medium transition",
                    method === m ? "border-ink bg-ink text-ink-fg" : "border-line hover:border-line-strong",
                  )}
                >
                  {methodLabel[m]}
                </button>
              ))}
            </div>
            <PayTo loading={methods.isLoading} account={account} hasAny={accounts.length > 0} method={method} amount={amount} methods={methods.data} />

            <div className="mt-6">
              <Step n={2} title="Have a coupon?" />
              <div className="mt-3 flex gap-2">
                <Input aria-label="Coupon code" placeholder="Coupon code" value={coupon} onChange={(e) => { setCoupon(e.target.value.toUpperCase()); setCouponErr(null); }} className="font-mono uppercase" />
                <Button type="button" variant="secondary" onClick={applyCoupon} loading={checking} disabled={!coupon.trim()}>Apply</Button>
              </div>
              {couponErr && <p className="mt-2 text-xs text-danger" role="alert">{couponErr}</p>}
              {applied && (
                <p className="mt-2 flex items-center gap-2 text-xs text-success">
                  <Check className="size-3.5" /> {applied.code} applied
                  <button type="button" className="text-muted underline" onClick={() => { setApplied(null); setCoupon(""); }}>remove</button>
                </p>
              )}
            </div>

            <div className="mt-6 flex items-baseline justify-between rounded-2xl bg-surface-2 p-4">
              <span className="text-sm text-muted">Amount to pay</span>
              <span className="text-right">
                {applied && applied.amount !== plan.price && <span className="mr-2 text-sm text-subtle line-through">{formatPrice(plan.price)}</span>}
                <span className="font-display text-3xl tabular-nums">{formatPrice(amount)}</span>
              </span>
            </div>
            {methods.data?.gateway.available && (
              <Button type="button" variant="secondary" className="mt-3 w-full" onClick={checkout} loading={checkoutBusy}>
                <CreditCard /> Pay online instead
              </Button>
            )}
          </div>

          {/* Step 3: receipt */}
          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <Step n={3} title="Upload your receipt" />
            <FormError message={error} />
            <Field label="Transaction ID" htmlFor="reference" error={fields.reference} hint="Shown in your JazzCash / Easypaisa SMS or bank receipt">
              <Input id="reference" value={reference} onChange={(e) => setReference(e.target.value)} className="font-mono" maxLength={80} aria-invalid={!!fields.reference} />
            </Field>
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium" id="receipt-label">Receipt</span>
              <label
                htmlFor="receipt"
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-4 py-6 text-center transition hover:border-line-strong hover:bg-surface-2",
                  fields.receipt || fileErr ? "border-danger" : "border-line",
                )}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  onFile(e.dataTransfer.files?.[0]);
                }}
              >
                {file ? (
                  preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={preview} alt="Receipt preview" className="max-h-44 rounded-lg border border-line object-contain" />
                  ) : (
                    <FileText className="size-8 text-muted" />
                  )
                ) : (
                  <Upload className="size-6 text-muted" />
                )}
                <span className="text-sm">{file ? file.name : "Drop a file or click to choose"}</span>
                <span className="text-xs text-subtle">JPG, PNG, WEBP or PDF · max 5 MB</span>
              </label>
              <input id="receipt" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" className="sr-only" aria-labelledby="receipt-label" onChange={(e) => onFile(e.target.files?.[0])} />
              {file && (
                <button type="button" onClick={() => setFile(null)} className="inline-flex items-center gap-1 self-start text-xs text-muted hover:text-fg">
                  <X className="size-3" /> Remove file
                </button>
              )}
              {(fileErr || fields.receipt) && <p className="text-xs text-danger" role="alert">{fileErr || fields.receipt}</p>}
            </div>
            <Field label="Notes (optional)" htmlFor="notes" error={fields.notes}>
              <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} className="min-h-20" placeholder="Anything we should know, e.g. the sender's name" />
            </Field>
            <Button type="submit" size="lg" loading={busy} disabled={needsVerify}>Submit for review</Button>
            <p className="text-xs text-subtle">We never ask for your PIN or password. Payments are verified by a person before Pro is activated.</p>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}

function Step({ n, title }: { n: number; title: string }) {
  return (
    <p className="flex items-center gap-2.5 text-sm font-medium">
      <span className="grid size-6 place-items-center rounded-full bg-ink font-mono text-[11px] text-ink-fg">{n}</span>
      {title}
    </p>
  );
}

function PayTo({
  loading, account, hasAny, method, amount, methods,
}: {
  loading: boolean;
  account: PaymentMethods["manual"][number]["account"];
  hasAny: boolean;
  method: Method;
  amount: number;
  methods?: PaymentMethods;
}) {
  if (loading) return <Skeleton className="mt-4 h-28" />;
  if (!methods || !hasAny) {
    return (
      <div className="mt-4 flex gap-3 rounded-2xl border border-line p-4 text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-muted" />
        <p className="text-muted">
          Payment accounts are being set up — <Link href="/contact" className="font-medium text-fg underline underline-offset-4">contact us</Link> and we&apos;ll share the account details for {methodLabel[method]}.
        </p>
      </div>
    );
  }
  if (!account) {
    return (
      <div className="mt-4 flex gap-3 rounded-2xl border border-line p-4 text-sm text-muted">
        <Info className="mt-0.5 size-4 shrink-0" />
        <p>{methodLabel[method]} isn&apos;t available right now. Please choose another method.</p>
      </div>
    );
  }
  return (
    <dl className="mt-4 divide-y divide-line rounded-2xl border border-line text-sm">
      {account.title && <Row k="Pay to" v={account.title} />}
      {account.account_name && <Row k="Account name" v={account.account_name} />}
      {account.number && <Row k="Account number" v={<span className="font-mono">{account.number}</span>} copy={account.number} />}
      <Row k="Amount" v={formatPrice(amount)} />
      {account.instructions && <p className="whitespace-pre-line px-4 py-3 text-muted">{account.instructions}</p>}
    </dl>
  );
}

function Row({ k, v, copy }: { k: string; v: React.ReactNode; copy?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <dt className="text-muted">{k}</dt>
      <dd className="flex items-center gap-2 text-right font-medium">
        {v}
        {copy && (
          <button
            type="button"
            className="rounded-md px-1.5 py-0.5 text-xs text-muted hover:bg-surface-2 hover:text-fg"
            onClick={() => {
              void navigator.clipboard?.writeText(copy);
              toast.success("Copied");
            }}
          >
            Copy
          </button>
        )}
      </dd>
    </div>
  );
}

function PaymentTable({ rows }: { rows: Payment[] }) {
  const badge = (s: Payment["status"]) =>
    s === "approved" ? <Badge variant="success"><CheckCircle2 /> Approved</Badge> : s === "rejected" ? <Badge variant="danger"><XCircle /> Rejected</Badge> : <Badge variant="warn"><Clock3 /> Pending</Badge>;
  return (
    <div className="-mx-5 overflow-x-auto sm:mx-0">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-muted">
            <th className="px-5 py-2 font-medium sm:pl-0">Date</th>
            <th className="px-3 py-2 font-medium">Plan</th>
            <th className="px-3 py-2 font-medium">Method</th>
            <th className="px-3 py-2 font-medium">Transaction ID</th>
            <th className="px-3 py-2 text-right font-medium">Amount</th>
            <th className="px-5 py-2 text-right font-medium sm:pr-0">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((p) => (
            <tr key={p.id} className="align-top">
              <td className="px-5 py-3 whitespace-nowrap sm:pl-0">{formatDate(p.created_at)}</td>
              <td className="px-3 py-3">{p.plan}</td>
              <td className="px-3 py-3">{methodLabel[p.method] ?? p.method}</td>
              <td className="px-3 py-3 font-mono text-xs">{p.reference}</td>
              <td className="px-3 py-3 text-right tabular-nums">{formatPrice(p.amount)}</td>
              <td className="px-5 py-3 text-right sm:pr-0">
                {badge(p.status)}
                {p.status === "rejected" && p.admin_note && <p className="mt-1 text-xs text-danger">{p.admin_note}</p>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
