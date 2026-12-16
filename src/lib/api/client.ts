// One typed client for the Raynuc Learning API.
// Auth: Laravel Sanctum Bearer tokens (cookie auth does not work across
// *.vercel.app and a separate API domain — see backend PROGRESS.md).

import type {
  AggregateFormula, AggregateResult, AiReply, AiUsage, Announcement, AnswerResult, Attempt, Bookmark,
  EntryTest, EntryTestDetail, EventItem, Faq, Flashcard, FlashcardDeck, History, Leaderboard, LibraryItem,
  LoggedIn, Mock, MockDetail, Overview, Paginated, Payment, PaymentMethods, Plan, Quote, Settings, Stats,
  StudyNext, Subject, SubjectStat, Subscription, TopicStat, User, ApiErrorBody, Question,
  BlockStatus, Habit, HabitInput, HabitStatus, PlannerBlock, PlannerBlockInput, PlannerOccurrence, PlannerStats,
} from "./types";

/** The live Raynuc backend on Wasmer. Production builds use it unless NEXT_PUBLIC_API_URL says otherwise. */
export const LIVE_API_URL = "https://backendatraynuc.wasmer.app/api/v1";

const IS_PRODUCTION_BUILD = process.env.NODE_ENV === "production";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || (IS_PRODUCTION_BUILD ? LIVE_API_URL : "http://localhost:8000/api/v1")
).replace(/\/$/, "");

/**
 * Demo mode runs the whole site against an in-browser copy of the API (src/lib/api/demo) built from
 * the platform's seeded content. It is on only when NEXT_PUBLIC_API_MODE=demo, or in local development
 * when no API URL is set. Production builds (Vercel) talk to the real API by default.
 */
export const DEMO =
  process.env.NEXT_PUBLIC_API_MODE === "demo" ||
  (process.env.NEXT_PUBLIC_API_MODE !== "live" && !process.env.NEXT_PUBLIC_API_URL && !IS_PRODUCTION_BUILD);

const TOKEN_KEY = "raynuc.token";

export const tokenStore = {
  get(): string | null {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token: string | null) {
    if (typeof window === "undefined") return;
    try {
      if (token) window.localStorage.setItem(TOKEN_KEY, token);
      else window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* storage unavailable (private mode) — session-only auth */
    }
  },
};

export class ApiError extends Error {
  status: number;
  code: string;
  details: Record<string, unknown>;
  constructor(status: number, body: ApiErrorBody | null, fallback: string) {
    super(body?.message || fallback);
    this.status = status;
    this.code = body?.error?.code || (status === 0 ? "network_error" : `http_${status}`);
    this.details = body?.error?.details || {};
  }
  /** Field errors from a 422 validation_failed response. */
  get fields(): Record<string, string[]> {
    return (this.details.fields as Record<string, string[]>) || {};
  }
}

type Opts = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  signal?: AbortSignal;
  token?: string | null;
};

async function demoRequest<T>(path: string, opts: Opts): Promise<T> {
  const { demoHandle, DemoError } = await import("./demo/engine");
  const token = opts.token !== undefined ? opts.token : tokenStore.get();
  const query: Record<string, string> = {};
  for (const [k, v] of Object.entries(opts.query || {})) if (v !== undefined && v !== null && v !== "") query[k] = String(v);
  // A short pause so loading states behave as they would over the network.
  await new Promise((r) => setTimeout(r, 120));
  try {
    return (await demoHandle({ method: opts.method || "GET", path, query, body: opts.body, token })) as T;
  } catch (e) {
    if (e instanceof DemoError) {
      if (e.status === 401 && token) {
        tokenStore.set(null);
        if (typeof window !== "undefined") window.dispatchEvent(new Event("raynuc:unauthenticated"));
      }
      throw new ApiError(e.status, { message: e.message, error: { code: e.code, details: e.details } }, e.message);
    }
    throw e;
  }
}

export async function request<T>(path: string, opts: Opts = {}): Promise<T> {
  if (DEMO) return demoRequest<T>(path, opts);
  const url = new URL(API_URL + path);
  for (const [k, v] of Object.entries(opts.query || {})) {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
  }
  const headers: Record<string, string> = { Accept: "application/json" };
  const token = opts.token !== undefined ? opts.token : tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  let body: BodyInit | undefined;
  if (opts.body instanceof FormData) body = opts.body;
  else if (opts.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opts.body);
  }

  let res: Response;
  try {
    res = await fetch(url, { method: opts.method || "GET", headers, body, signal: opts.signal, cache: "no-store" });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ApiError(0, null, "Can't reach the Raynuc servers. Check your connection and try again.");
  }
  if (res.status === 204) return undefined as T;
  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    /* non-JSON */
  }
  if (!res.ok) {
    if (res.status === 401 && token) {
      tokenStore.set(null);
      if (typeof window !== "undefined") window.dispatchEvent(new Event("raynuc:unauthenticated"));
    }
    throw new ApiError(res.status, json as ApiErrorBody, `Request failed (${res.status})`);
  }
  return json as T;
}

type D<T> = { data: T };
const unwrap = <T>(p: Promise<D<T>>) => p.then((r) => r.data);

export const api = {
  // Auth
  register: (b: {
    name: string; email: string; password: string; password_confirmation: string;
    city?: string; class_level?: string; target_universities?: string[];
  }) => request<LoggedIn>("/auth/register", { method: "POST", body: { ...b, device_name: "web" } }),
  login: (b: { email: string; password: string; remember?: boolean }) =>
    request<LoggedIn>("/auth/login", { method: "POST", body: { ...b, device_name: "web" } }),
  logout: () => request<unknown>("/auth/logout", { method: "POST" }),
  me: () => request<{ user: User }>("/auth/me").then((r) => r.user),
  updateMe: (b: Partial<Pick<User, "name" | "phone" | "city" | "class_level" | "target_universities" | "test_date" | "prep">> & { onboarded?: boolean }) =>
    request<{ user: User }>("/auth/me", { method: "PUT", body: b }).then((r) => r.user),
  uploadAvatar: (file: File) => {
    const f = new FormData();
    f.append("avatar", file);
    return request<{ user: User }>("/auth/me", { method: "POST", body: f }).then((r) => r.user);
  },
  changePassword: (b: { current_password: string; password: string; password_confirmation: string }) =>
    request<unknown>("/auth/password", { method: "PUT", body: b }),
  forgotPassword: (email: string) => request<{ message: string }>("/auth/forgot-password", { method: "POST", body: { email } }),
  resetPassword: (b: { token: string; email: string; password: string; password_confirmation: string }) =>
    request<{ message: string }>("/auth/reset-password", { method: "POST", body: b }),
  resendVerification: () => request<{ message: string }>("/auth/email/resend", { method: "POST" }),

  // Catalog
  stats: () => unwrap(request<D<Stats>>("/stats")),
  entryTests: () => unwrap(request<D<EntryTest[]>>("/entry-tests")),
  entryTest: (slug: string) => unwrap(request<D<EntryTestDetail>>(`/entry-tests/${slug}`)),
  subjects: () => unwrap(request<D<Subject[]>>("/subjects")),
  subject: (slug: string) => unwrap(request<D<Subject>>(`/subjects/${slug}`)),
  topicPreview: (slug: string) =>
    unwrap(request<D<{ topic: { id: number; name: string; slug: string }; questions_count: number; sample: Question[] }>>(`/topics/${slug}/preview`)),

  // Practice & attempts
  startPractice: (b: { entry_test_id?: number; subject_id?: number; topic_id?: number; difficulty?: string; count?: number; unseen_only?: boolean }) =>
    unwrap(request<D<Attempt>>("/practice/sessions", { method: "POST", body: b })),
  startAdaptive: (b: { entry_test_id?: number; subject_ids?: number[]; count?: number }) =>
    unwrap(request<D<Attempt>>("/adaptive/sessions", { method: "POST", body: b })),
  mocks: (entry_test?: string) => unwrap(request<D<Mock[]>>("/mocks", { query: { entry_test } })),
  mock: (slug: string) => unwrap(request<D<MockDetail>>(`/mocks/${slug}`)),
  startMock: (slug: string) => unwrap(request<D<Attempt>>(`/mocks/${slug}/start`, { method: "POST" })),
  attempts: (q: { mode?: string; page?: number } = {}) => request<Paginated<Attempt>>("/attempts", { query: q }),
  attempt: (id: number | string) => unwrap(request<D<Attempt>>(`/attempts/${id}`)),
  answer: (id: number, b: { question_id: number; selected_option: string | null; time_spent_seconds?: number; flagged?: boolean }) =>
    unwrap(request<D<AnswerResult>>(`/attempts/${id}/answers`, { method: "POST", body: b })),
  submit: (id: number) => unwrap(request<D<Attempt>>(`/attempts/${id}/submit`, { method: "POST" })),
  bookmarks: () => unwrap(request<D<Bookmark[]>>("/bookmarks")),
  bookmark: (question_id: number, note?: string) => request<unknown>("/bookmarks", { method: "POST", body: { question_id, note } }),
  unbookmark: (question_id: number) => request<unknown>(`/bookmarks/${question_id}`, { method: "DELETE" }),
  reportError: (b: { question_id: number; reason: string; message?: string }) =>
    request<unknown>("/error-reports", { method: "POST", body: b }),

  // Events
  events: (q: { type?: string; status?: string } = {}) => unwrap(request<D<EventItem[]>>("/events", { query: q })),
  event: (slug: string) => unwrap(request<D<EventItem>>(`/events/${slug}`)),
  leaderboard: (slug: string) => unwrap(request<D<Leaderboard>>(`/events/${slug}/leaderboard`)),
  registerEvent: (slug: string) => unwrap(request<D<{ registered: boolean }>>(`/events/${slug}/register`, { method: "POST" })),
  startEvent: (slug: string) => unwrap(request<D<Attempt>>(`/events/${slug}/start`, { method: "POST" })),

  // Analytics
  overview: () => unwrap(request<D<Overview>>("/analytics/overview")),
  subjectStats: () => unwrap(request<D<SubjectStat[]>>("/analytics/subjects")),
  topicStats: (subject_id?: number) => unwrap(request<D<TopicStat[]>>("/analytics/topics", { query: { subject_id } })),
  history: () => unwrap(request<D<History>>("/analytics/history")),
  studyNext: () => unwrap(request<D<StudyNext>>("/analytics/study-next")),

  // Library
  library: (q: { type?: string; access?: string; subject?: string; entry_test?: string; q?: string; page?: number } = {}) =>
    request<Paginated<LibraryItem> & { meta: { types: Record<string, string> } }>("/library", { query: q }),
  libraryItem: (slug: string) => unwrap(request<D<LibraryItem>>(`/library/${slug}`)),
  libraryFileUrl: (slug: string) => `${API_URL}/library/${slug}/file`,
  decks: () => unwrap(request<D<FlashcardDeck[]>>("/flashcard-decks")),
  deck: (slug: string) => unwrap(request<D<FlashcardDeck & { cards: Flashcard[] }>>(`/flashcard-decks/${slug}`)),

  // Raynuc AI
  explain: (b: { question_id: number; attempt_id?: number; selected_option?: string | null }, signal?: AbortSignal) =>
    unwrap(request<D<AiReply>>("/ai/explain", { method: "POST", body: b, signal })),
  ask: (
    b: { message: string; question_id?: number; attempt_id?: number; history?: { role: "user" | "assistant"; content: string }[] },
    signal?: AbortSignal,
  ) => unwrap(request<D<AiReply>>("/ai/ask", { method: "POST", body: b, signal })),
  aiUsage: () => unwrap(request<D<AiUsage>>("/ai/usage")),

  // Billing
  plans: () => unwrap(request<D<Plan[]>>("/plans")),
  paymentMethods: () => unwrap(request<D<PaymentMethods>>("/payment-methods")),
  subscription: () => unwrap(request<D<Subscription>>("/billing/subscription")),
  quote: (plan: string, coupon?: string) => unwrap(request<D<Quote>>("/billing/quote", { method: "POST", body: { plan, coupon } })),
  payments: () => unwrap(request<D<Payment[]>>("/billing/payments")),
  submitPayment: (f: FormData) => unwrap(request<D<{ id: number; status: string; amount: number }>>("/billing/payments", { method: "POST", body: f })),
  /** Demo mode only: approve your own pending payment to see Pro switch on. */
  demoApprovePayment: (id: number) => request<unknown>(`/demo/payments/${id}/approve`, { method: "POST" }),
  checkout: (plan: string, coupon?: string) =>
    unwrap(request<D<{ redirect_url: string; reference: string; payment_id: number }>>("/billing/checkout", { method: "POST", body: { plan, coupon } })),

  // Day planner (dates are the student's local YYYY-MM-DD)
  plannerBlocks: (from: string, to: string) => unwrap(request<D<PlannerOccurrence[]>>("/planner/blocks", { query: { from, to } })),
  createBlock: (b: PlannerBlockInput) => unwrap(request<D<PlannerBlock>>("/planner/blocks", { method: "POST", body: b })),
  updateBlock: (id: number, b: Partial<PlannerBlockInput>) => unwrap(request<D<PlannerBlock>>(`/planner/blocks/${id}`, { method: "PUT", body: b })),
  /** With `date` on a repeating block only that day is removed; otherwise the whole block. */
  deleteBlock: (id: number, date?: string) => request<void>(`/planner/blocks/${id}`, { method: "DELETE", query: { date } }),
  setBlockStatus: (id: number, date: string, status: BlockStatus) =>
    unwrap(request<D<{ block_id: number; date: string; status: BlockStatus }>>(`/planner/blocks/${id}/status`, { method: "POST", body: { date, status } })),
  copyDay: (from_date: string, to_date: string) =>
    unwrap(request<D<{ copied: number }>>("/planner/copy", { method: "POST", body: { from_date, to_date } })),
  plannerStats: (from: string, to: string) => unwrap(request<D<PlannerStats>>("/planner/stats", { query: { from, to } })),

  // Habits (`today` = the client's local date, used for streaks)
  habits: (today: string, status: HabitStatus | "all" = "active") => unwrap(request<D<Habit[]>>("/habits", { query: { today, status } })),
  createHabit: (b: HabitInput, today: string) => unwrap(request<D<Habit>>("/habits", { method: "POST", body: { ...b, today } })),
  updateHabit: (id: number, b: Partial<HabitInput>, today: string) => unwrap(request<D<Habit>>(`/habits/${id}`, { method: "PUT", body: { ...b, today } })),
  deleteHabit: (id: number) => request<void>(`/habits/${id}`, { method: "DELETE" }),
  checkIn: (id: number, b: { date?: string; count?: number; set?: boolean }, today: string) =>
    unwrap(request<D<Habit>>(`/habits/${id}/checkins`, { method: "POST", body: { ...b, today } })),
  undoCheckIn: (id: number, date: string, today: string) =>
    unwrap(request<D<Habit>>(`/habits/${id}/checkins/${date}`, { method: "DELETE", query: { today } })),

  // Site
  faqs: () => unwrap(request<D<Faq[]>>("/faqs")),
  announcements: () => unwrap(request<D<Announcement[]>>("/announcements")),
  settings: () => unwrap(request<D<Settings>>("/settings")),
  contact: (b: { name: string; email: string; subject?: string; message: string }) =>
    request<unknown>("/contact", { method: "POST", body: b }),
  aggregateFormulas: () => unwrap(request<D<AggregateFormula[]>>("/aggregate-formulas")),
  calculateAggregate: (formula: string, values: Record<string, { obtained: number; total: number }>) =>
    unwrap(request<D<AggregateResult>>("/aggregate/calculate", { method: "POST", body: { formula, values } })),
};
