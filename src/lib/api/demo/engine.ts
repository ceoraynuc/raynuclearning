/* eslint-disable @typescript-eslint/no-explicit-any */
// Demo mode: an in-browser stand-in for the Raynuc Learning API (ceoraynuc/backendatraynuc).
// It answers the same paths with the same response shapes, using the platform's real seeded
// content (questions, papers, patterns, library) exported into data.json. Everything a visitor
// does is stored in this browser's localStorage only. Used when no API URL is configured.

import data from "./data.json";
import { plannerRoute, seedPlannerSample, type PlannerStore } from "./planner";

const D = data as any;
const STORE_KEY = "raynuc.demo.v2"; // v2: planner + habits sample for the Pro account
const DAY = 86_400_000;

export const DEMO_ACCOUNTS = [
  { label: "Free plan", email: "student@raynuc.demo", password: "demo1234", name: "Demo Student" },
  { label: "Pro plan", email: "pro@raynuc.demo", password: "demo1234", name: "Demo Pro Student" },
];

export class DemoError extends Error {
  status: number;
  code: string;
  details: Record<string, unknown>;
  constructor(status: number, message: string, code: string, details: Record<string, unknown> = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
const fail = (status: number, message: string, code: string, details: Record<string, unknown> = {}): never => {
  throw new DemoError(status, message, code, details);
};
const invalid = (fields: Record<string, string>) =>
  fail(422, Object.values(fields)[0], "validation_failed", { fields: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, [v]])) });

// ---------------------------------------------------------------- store

type User = {
  id: number; name: string; email: string; password: string; plan: "free" | "pro"; email_verified: boolean;
  phone: string | null; city: string | null; class_level: string | null; target_universities: string[];
  created_at: string; sub_starts_at?: string; sub_ends_at?: string; test_date?: string | null; onboarded_at?: string | null; prep?: unknown;
};
type Item = {
  qid: number; section: { id: number; name: string; duration_minutes: number | null } | null;
  selected: string | null; is_correct: boolean | null; flagged: boolean; time: number; answered_at: string | null;
};
type Attempt = {
  id: number; userId: number; mode: "practice" | "adaptive" | "mock" | "event"; title: string;
  entry_test: { id: number; short_name: string; slug: string } | null; mock_slug: string | null; event_slug: string | null;
  topic_id?: number | null; started_at: string; expires_at: string | null; submitted_at: string | null; items: Item[];
  score: number | null; max_score: number | null; sections: Record<string, any> | null; percentile: number | null;
};
type Store = {
  v: 1; nextId: number; anchor: number; users: User[]; attempts: Attempt[];
  bookmarks: { id: number; userId: number; qid: number; note: string | null; created_at: string }[];
  payments: { id: number; userId: number; plan: string; amount: number; currency: string; method: string; reference: string; status: string; admin_note: string | null; created_at: string; reviewed_at: string | null }[];
  ai: Record<string, number>; // `${userId}:${date}` → requests
  regs: { userId: number; slug: string; attempt_id: number | null; score: number | null; rank: number | null; duration_seconds: number | null }[];
} & PlannerStore;

let memory: Store | null = null;
const hasWindow = () => typeof window !== "undefined";

function load(): Store {
  if (memory) return memory;
  if (hasWindow()) {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      if (raw) {
        memory = JSON.parse(raw) as Store;
        return memory;
      }
    } catch {
      /* storage unavailable */
    }
  }
  memory = seed();
  save();
  return memory;
}
function save() {
  if (!hasWindow() || !memory) return;
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(memory));
  } catch {
    /* quota / private mode: keep in memory */
  }
}
export function resetDemo() {
  memory = null;
  if (hasWindow()) {
    try {
      window.localStorage.removeItem(STORE_KEY);
    } catch {
      /* ignore */
    }
  }
}
const nid = () => load().nextId++;
const iso = (t: number) => new Date(t).toISOString();
const now = () => Date.now();
const today = (t = now()) => new Date(t).toISOString().slice(0, 10);

// Deterministic PRNG for the sample history.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
function shuffle<T>(arr: T[], r: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------------------------------------------------------------- content helpers

const Q: Map<number, any> = new Map(D.questions.map((q: any) => [q.id, q]));
const sectionsById: Map<number, any> = new Map(D.sections.map((s: any) => [s.id, s]));
const tests: any[] = D.catalog.entry_tests;
const plans: any[] = D.catalog.plans;
const planOf = (u: User | null) => plans.find((p) => p.slug === (u?.plan ?? "free")) ?? plans[0];
const isPro = (u: User | null) => !!u && u.plan === "pro";

function presentQuestion(q: any, reveal: boolean) {
  const out: any = {
    id: q.id, stem: q.stem, options: q.options, difficulty: q.difficulty, has_latex: q.has_latex, image_url: null,
    tags: q.tags, subject: q.subject, topic: q.topic,
  };
  if (reveal) {
    out.correct_option = q.correct_option;
    out.explanation = q.explanation;
  }
  return out;
}

const isExam = (a: Attempt) => a.mode === "mock" || a.mode === "event";

function summary(a: Attempt) {
  const answered = a.items.filter((i) => i.selected);
  const submitted = !!a.submitted_at;
  const correct = submitted || !isExam(a) ? answered.filter((i) => i.is_correct).length : 0;
  const wrong = submitted || !isExam(a) ? answered.filter((i) => i.is_correct === false).length : 0;
  const acc = submitted && correct + wrong > 0 ? Math.round((correct / (correct + wrong)) * 1000) / 10 : submitted ? 0 : null;
  return {
    id: a.id, mode: a.mode, status: submitted ? "submitted" : "in_progress", title: a.title, entry_test: a.entry_test,
    mock_id: null, event_id: null, started_at: a.started_at, expires_at: a.expires_at, submitted_at: a.submitted_at,
    server_time: iso(now()),
    duration_seconds: submitted ? Math.round((Date.parse(a.submitted_at!) - Date.parse(a.started_at)) / 1000) : null,
    total_questions: a.items.length, correct_count: correct, wrong_count: wrong,
    skipped_count: submitted ? a.items.length - correct - wrong : 0,
    score: a.score, max_score: a.max_score, accuracy: acc, percentile: a.percentile, sections: a.sections,
  };
}
function presentAttempt(a: Attempt) {
  const submitted = !!a.submitted_at;
  return {
    ...summary(a),
    items: a.items.map((it, idx) => {
      const reveal = submitted || (!isExam(a) && !!it.answered_at);
      return {
        position: idx + 1, section: it.section, question: presentQuestion(Q.get(it.qid), reveal),
        selected_option: it.selected, is_correct: reveal ? it.is_correct : null, flagged: it.flagged, time_spent_seconds: it.time,
      };
    }),
  };
}

function scoreAttempt(a: Attempt, at = now()) {
  const test = a.entry_test ? tests.find((t) => t.id === a.entry_test!.id) : null;
  const sections: Record<string, any> = {};
  let score = 0;
  let max = 0;
  for (const it of a.items) {
    const q = Q.get(it.qid);
    if (it.selected) it.is_correct = it.selected === q.correct_option;
    const sec = it.section ? sectionsById.get(it.section.id) : null;
    const per = isExam(a) ? (sec?.marks_per_correct ?? test?.marks_per_correct ?? 1) : 1;
    const neg = isExam(a) ? (sec?.negative_marking ?? test?.negative_marking ?? 0) : 0;
    const key = it.section?.name ?? "All";
    sections[key] ??= { correct: 0, wrong: 0, skipped: 0, score: 0, max: 0 };
    const s = sections[key];
    s.max += per;
    max += per;
    if (!it.selected) s.skipped++;
    else if (it.is_correct) {
      s.correct++;
      s.score += per;
      score += per;
    } else {
      s.wrong++;
      s.score -= neg;
      score -= neg;
    }
  }
  for (const s of Object.values(sections)) s.score = Math.round(s.score * 100) / 100;
  a.score = Math.round(score * 100) / 100;
  a.max_score = max;
  a.sections = sections;
  a.submitted_at = iso(Math.min(at, a.expires_at ? Date.parse(a.expires_at) : at));
  // Percentile among everyone in this browser who sat the same paper.
  if (isExam(a)) {
    const peers = load().attempts.filter((x) => x.submitted_at && x.mode === a.mode && x.mock_slug === a.mock_slug && x.event_slug === a.event_slug);
    const atOrBelow = peers.filter((x) => (x.score ?? 0) <= (a.score ?? 0)).length;
    a.percentile = peers.length ? Math.round((atOrBelow / peers.length) * 100) : 100;
  }
}

function expireIfNeeded(a: Attempt) {
  if (!a.submitted_at && a.expires_at && Date.parse(a.expires_at) <= now()) {
    scoreAttempt(a, Date.parse(a.expires_at));
    afterSubmit(a);
  }
}

function afterSubmit(a: Attempt) {
  if (a.mode !== "event" || !a.event_slug) return;
  const st = load();
  const reg = st.regs.find((r) => r.userId === a.userId && r.slug === a.event_slug);
  if (reg) {
    reg.score = a.score;
    reg.duration_seconds = summary(a).duration_seconds;
  }
  const ranked = st.regs.filter((r) => r.slug === a.event_slug && r.score !== null)
    .sort((x, y) => (y.score! - x.score!) || ((x.duration_seconds ?? 0) - (y.duration_seconds ?? 0)));
  ranked.forEach((r, i) => (r.rank = i + 1));
}

// ---------------------------------------------------------------- sample accounts & history

function buildAttempt(userId: number, mode: Attempt["mode"], title: string, qids: number[], startedAt: number, extra: Partial<Attempt> = {}): Attempt {
  return {
    id: 0, userId, mode, title, entry_test: null, mock_slug: null, event_slug: null, started_at: iso(startedAt), expires_at: null,
    submitted_at: null, score: null, max_score: null, sections: null, percentile: null,
    items: qids.map((qid) => ({ qid, section: null, selected: null, is_correct: null, flagged: false, time: 0, answered_at: null })),
    ...extra,
  };
}

function sampleHistory(st: Store, user: User, seed: number) {
  const r = rng(seed);
  const strength: Record<string, number> = { mathematics: 0.72, physics: 0.55, chemistry: 0.48, english: 0.8, biology: 0.6, "iq-analytical": 0.66, "computer-basics": 0.7 };
  const plan = [
    { days: 9, subject: "mathematics", n: 12 }, { days: 8, subject: "physics", n: 10 }, { days: 6, subject: "chemistry", n: 10 },
    { days: 5, subject: "english", n: 10 }, { days: 3, subject: "physics", n: 12 }, { days: 2, subject: "mathematics", n: 15 }, { days: 1, subject: "chemistry", n: 8 },
  ];
  const answer = (a: Attempt, t0: number, fraction = 1) => {
    let t = t0;
    a.items.forEach((it, idx) => {
      if (idx >= Math.round(a.items.length * fraction)) return;
      const q = Q.get(it.qid);
      const p = (strength[q.subject.slug] ?? 0.6) - (q.difficulty === "hard" ? 0.15 : q.difficulty === "easy" ? -0.1 : 0);
      const right = r() < p;
      const wrongOpts = q.options.map((o: any) => o.key).filter((k: string) => k !== q.correct_option);
      it.selected = right ? q.correct_option : wrongOpts[Math.floor(r() * wrongOpts.length)];
      it.is_correct = right;
      it.time = 25 + Math.floor(r() * 70);
      t += it.time * 1000;
      it.answered_at = iso(t);
    });
    return t;
  };
  for (const p of plan) {
    const pool = D.questions.filter((q: any) => q.subject.slug === p.subject);
    const qids = shuffle(pool, r).slice(0, p.n).map((q: any) => q.id);
    const start = now() - p.days * DAY - (2 + Math.floor(r() * 5)) * 3600_000;
    const a = buildAttempt(user.id, "practice", "Practice session", qids, start);
    a.id = st.nextId++;
    const end = answer(a, start);
    scoreAttempt(a, end);
    st.attempts.push(a);
  }
  // One full paper, submitted two days ago.
  const slug = "giki-test-full-mock-1";
  const mock = D.catalog.mock_details[slug];
  const start = now() - 2 * DAY - 5 * 3600_000;
  const m = buildAttempt(user.id, "mock", mock.title, [], start, {
    entry_test: { id: mock.entry_test.id, short_name: mock.entry_test.short_name, slug: mock.entry_test.slug }, mock_slug: slug,
    expires_at: iso(start + mock.duration_minutes * 60_000),
  });
  m.items = (D.mockQuestions[slug] as [number, number | null][]).map(([qid, sid]) => ({
    qid, section: sid ? { id: sid, name: sectionsById.get(sid)?.name, duration_minutes: sectionsById.get(sid)?.duration_minutes ?? null } : null,
    selected: null, is_correct: null, flagged: false, time: 0, answered_at: null,
  }));
  m.id = st.nextId++;
  const end = answer(m, start, 0.85);
  memory = st; // percentile lookup reads the store
  scoreAttempt(m, end);
  st.attempts.push(m);
}

function seed(): Store {
  const st: Store = { v: 1, nextId: 1000, anchor: now(), users: [], attempts: [], bookmarks: [], payments: [], ai: {}, regs: [] };
  memory = st;
  const created = iso(now() - 12 * DAY);
  const free: User = {
    id: st.nextId++, name: DEMO_ACCOUNTS[0].name, email: DEMO_ACCOUNTS[0].email, password: DEMO_ACCOUNTS[0].password, plan: "free",
    email_verified: true, phone: null, city: "Lahore", class_level: "FSc Part 2", target_universities: ["NUST NET", "FAST NU Test"], created_at: created,
  };
  const pro: User = {
    id: st.nextId++, name: DEMO_ACCOUNTS[1].name, email: DEMO_ACCOUNTS[1].email, password: DEMO_ACCOUNTS[1].password, plan: "pro",
    email_verified: true, phone: null, city: "Karachi", class_level: "FSc Part 2", target_universities: ["NED Test", "GIKI Test"], created_at: created,
    sub_starts_at: iso(now() - 3 * DAY), sub_ends_at: iso(now() + 27 * DAY),
  };
  st.users.push(free, pro);
  sampleHistory(st, free, 7);
  sampleHistory(st, pro, 11);
  pro.onboarded_at = created;
  pro.test_date = new Date(now() + 54 * DAY).toISOString().slice(0, 10);
  seedPlannerSample(st, pro.id, () => st.nextId++, rng(23));
  return st;
}

// ---------------------------------------------------------------- auth

function presentUser(u: User) {
  const st = load();
  const days = new Set(
    st.attempts.filter((a) => a.userId === u.id).flatMap((a) => a.items.filter((i) => i.answered_at).map((i) => today(Date.parse(i.answered_at!)))),
  );
  let current = 0;
  for (let t = now(); days.has(today(t)) || (current === 0 && today(t) === today()); t -= DAY) {
    if (days.has(today(t))) current++;
    else if (today(t) !== today()) break;
    if (current > 400) break;
  }
  const sorted = [...days].sort();
  let longest = 0;
  let run = 0;
  let prev = "";
  for (const d of sorted) {
    run = prev && Date.parse(d) - Date.parse(prev) === DAY ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }
  const p = planOf(u);
  return {
    id: u.id, name: u.name, email: u.email, email_verified: u.email_verified, role: "student", phone: u.phone, city: u.city,
    class_level: u.class_level, target_universities: u.target_universities, avatar_url: null,
    streak: { current, longest: Math.max(longest, current), last_active_on: sorted.at(-1) ?? null },
    plan: { slug: p.slug, name: p.name, is_pro: isPro(u) },
    subscription: isPro(u) && u.sub_ends_at ? { plan: "pro", ends_at: u.sub_ends_at } : null,
    created_at: u.created_at,
    test_date: u.test_date ?? null,
    onboarded_at: u.onboarded_at ?? null,
    prep: u.prep ?? null,
  };
}

function userFromToken(token: string | null): User | null {
  const m = token?.match(/^demo-(\d+)$/);
  if (!m) return null;
  const u = load().users.find((x) => x.id === Number(m[1])) ?? null;
  if (u && u.plan === "pro" && u.sub_ends_at && Date.parse(u.sub_ends_at) < now()) u.plan = "free";
  return u;
}
const auth = (token: string | null) => userFromToken(token) ?? fail(401, "Please log in to continue.", "unauthenticated");

// ---------------------------------------------------------------- limits

function usageOf(u: User) {
  const st = load();
  const p = planOf(u);
  const d = today();
  const practiceUsed = st.attempts
    .filter((a) => a.userId === u.id && (a.mode === "practice" || a.mode === "adaptive"))
    .reduce((n, a) => n + a.items.filter((i) => i.answered_at && today(Date.parse(i.answered_at)) === d).length, 0);
  const adaptiveUsed = st.attempts.filter((a) => a.userId === u.id && a.mode === "adaptive" && today(Date.parse(a.started_at)) === d).length;
  const aiUsed = st.ai[`${u.id}:${d}`] ?? 0;
  const lim = (limit: number | null, used: number) => ({ allowed: limit === null || used < limit, limit, used, remaining: limit === null ? null : Math.max(0, limit - used) });
  return {
    daily_practice_questions: lim(p.limits.daily_practice_questions, practiceUsed),
    daily_adaptive_tests: lim(p.limits.daily_adaptive_tests, adaptiveUsed),
    daily_ai_requests: lim(p.limits.daily_ai_requests, aiUsed),
    mocks: p.limits.mocks, library: p.limits.library, events: p.limits.events,
  };
}
function enforce(u: User, key: "daily_practice_questions" | "daily_adaptive_tests" | "daily_ai_requests") {
  const c = usageOf(u)[key];
  if (!c.allowed) fail(429, "You have reached today's limit on your plan. Upgrade to Pro for more.", "plan_limit_reached", { limit_key: key, limit: c.limit, used: c.used });
}

// ---------------------------------------------------------------- analytics

function answeredItems(u: User) {
  return load().attempts.filter((a) => a.userId === u.id).flatMap((a) =>
    a.items.filter((i) => i.selected && i.is_correct !== null && (i.answered_at || a.submitted_at)).map((i) => ({ ...i, at: i.answered_at ?? a.submitted_at! })),
  );
}
function topicStats(u: User) {
  const by = new Map<number, any>();
  for (const it of answeredItems(u)) {
    const q = Q.get(it.qid);
    if (!q.topic) continue;
    const s = by.get(q.topic.id) ?? { topic: q.topic, subject: { id: q.subject.id, name: q.subject.name }, attempted: 0, correct: 0, time: 0, last: "" };
    s.attempted++;
    if (it.is_correct) s.correct++;
    s.time += it.time;
    if (it.at > s.last) s.last = it.at;
    by.set(q.topic.id, s);
  }
  return [...by.values()].map((s) => {
    const accuracy = Math.round((s.correct / s.attempted) * 1000) / 10;
    const confidence = s.attempted / (s.attempted + 4);
    const mastery = Math.round((accuracy * confidence + 40 * (1 - confidence)) * 10) / 10;
    return {
      topic: s.topic, subject: s.subject, attempted: s.attempted, correct: s.correct, accuracy, mastery,
      avg_time_seconds: Math.round((s.time / s.attempted) * 10) / 10, last_attempted_at: s.last,
    };
  }).sort((a, b) => a.mastery - b.mastery);
}

// ---------------------------------------------------------------- events (demo schedule)

function demoEvents(u: User | null) {
  const st = load();
  const base = D.catalog.events[0];
  const detail = D.catalog.event_details[base.slug];
  const a = st.anchor;
  const make = (slug: string, title: string, type: string, starts: number, ends: number, description: string) => {
    const status = now() < starts ? "upcoming" : now() < ends ? "live" : "finished";
    const regs = st.regs.filter((r) => r.slug === slug);
    return {
      ...base, id: slug.length, slug, title, type, description, status,
      registration_opens_at: iso(a - 2 * DAY), registration_closes_at: iso(ends - 15 * 60_000),
      registration_open: now() < ends - 15 * 60_000, starts_at: iso(starts), ends_at: iso(ends),
      registrations_count: regs.length, registered: !!u && regs.some((r) => r.userId === u.id),
      questions_count: detail.questions_count,
    };
  };
  return [
    make("sample-mockathon", "Sample Mockathon (live demo)", "mockathon", a - 20 * 60_000, a + 6 * 3600_000,
      "A demo event that is live right now, so you can register, sit the paper and watch the leaderboard. Results here come only from people using this browser."),
    make("sample-prepathon", "Sample Prepathon (demo)", "prepathon", a + 2 * DAY + 4 * 3600_000, a + 2 * DAY + 7 * 3600_000,
      "A demo event scheduled two days from when you first opened the demo, to show registration and the countdown."),
    make("past-mockathon", "Past Mockathon (demo)", "mockathon", a - 6 * DAY, a - 6 * DAY + 3 * 3600_000,
      "A finished demo event. Its paper can be replayed like a normal grand test."),
  ];
}

// ---------------------------------------------------------------- router

type Req = { method: string; path: string; query: Record<string, string>; body: any; token: string | null };

export async function demoHandle(req: Req): Promise<any> {
  const st = load();
  try {
    const out = route(req, st);
    save();
    return out;
  } catch (e) {
    save();
    throw e;
  }
}

function route({ method, path, query, body, token }: Req, st: Store): any {
  const M = method.toUpperCase();
  const seg = path.replace(/^\/+|\/+$/g, "").split("/");
  const is = (m: string, pattern: string) => {
    if (m !== M) return null;
    const p = pattern.split("/");
    if (p.length !== seg.length) return null;
    const params: Record<string, string> = {};
    for (let i = 0; i < p.length; i++) {
      if (p[i].startsWith(":")) params[p[i].slice(1)] = decodeURIComponent(seg[i]);
      else if (p[i] !== seg[i]) return null;
    }
    return params;
  };
  const viewer = userFromToken(token);
  let m: Record<string, string> | null;

  // ---- auth
  if (is("POST", "auth/register")) {
    const f: Record<string, string> = {};
    if (!body?.name?.trim()) f.name = "Please enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(body?.email ?? "")) f.email = "Please enter a valid email address.";
    else if (st.users.some((u) => u.email.toLowerCase() === body.email.toLowerCase())) f.email = "This email is already registered.";
    if ((body?.password ?? "").length < 8) f.password = "Use at least 8 characters.";
    else if (body.password !== body.password_confirmation) f.password_confirmation = "Passwords don't match.";
    if (Object.keys(f).length) invalid(f);
    const u: User = {
      id: nid(), name: body.name.trim(), email: body.email.trim(), password: body.password, plan: "free", email_verified: false,
      phone: null, city: body.city || null, class_level: body.class_level || null, target_universities: body.target_universities || [], created_at: iso(now()),
    };
    st.users.push(u);
    return { user: presentUser(u), token: `demo-${u.id}`, token_type: "Bearer" };
  }
  if (is("POST", "auth/login")) {
    const u = st.users.find((x) => x.email.toLowerCase() === String(body?.email ?? "").toLowerCase() && x.password === body?.password);
    if (!u) invalid({ email: "These credentials do not match our records." });
    return { user: presentUser(u!), token: `demo-${u!.id}`, token_type: "Bearer" };
  }
  if (is("POST", "auth/logout")) return { message: "Logged out." };
  if (is("POST", "auth/forgot-password")) return { message: "If that email has an account, a reset link is on its way. (Demo mode doesn't send email.)" };
  if (is("POST", "auth/reset-password")) return fail(422, "Password reset links aren't sent in demo mode.", "demo_unavailable");
  if (is("GET", "auth/me")) return { user: presentUser(auth(token)) };
  if (is("PUT", "auth/me") || is("POST", "auth/me")) {
    const u = auth(token);
    if (!(body instanceof FormData)) {
      for (const k of ["name", "phone", "city", "class_level", "target_universities", "test_date", "prep"] as const) if (body?.[k] !== undefined) (u as any)[k] = body[k];
      if (body?.onboarded !== undefined) u.onboarded_at = body.onboarded ? iso(now()) : null;
    }
    return { user: presentUser(u) };
  }
  if (is("PUT", "auth/password")) {
    const u = auth(token);
    if (body?.current_password !== u.password) invalid({ current_password: "Your current password is incorrect." });
    if ((body?.password ?? "").length < 8) invalid({ password: "Use at least 8 characters." });
    if (body.password !== body.password_confirmation) invalid({ password_confirmation: "Passwords don't match." });
    u.password = body.password;
    return { message: "Password updated." };
  }
  if (is("POST", "auth/email/resend")) {
    const u = auth(token);
    u.email_verified = true;
    return { message: "Demo mode: your email is now marked as verified." };
  }

  // ---- catalog
  if (is("GET", "stats")) return { data: { ...D.catalog.stats, upcoming_events: demoEvents(viewer).filter((e) => e.status !== "finished").length, generated_at: iso(now()) } };
  if (is("GET", "entry-tests")) return { data: tests };
  if ((m = is("GET", "entry-tests/:slug"))) return { data: D.catalog.entry_test_details[m.slug] ?? fail(404, "Not found.", "not_found") };
  if (is("GET", "subjects")) return { data: D.catalog.subjects };
  if ((m = is("GET", "subjects/:slug"))) return { data: D.catalog.subjects.find((s: any) => s.slug === m!.slug) ?? fail(404, "Not found.", "not_found") };
  if ((m = is("GET", "topics/:slug/preview"))) {
    const subj = D.catalog.subjects.find((s: any) => s.topics.some((t: any) => t.slug === m!.slug));
    const t = subj?.topics.find((x: any) => x.slug === m!.slug) ?? fail(404, "Not found.", "not_found");
    const qs = D.questions.filter((q: any) => q.topic?.id === t.id);
    return { data: { topic: { id: t.id, name: t.name, slug: t.slug, subject: { name: subj.name, slug: subj.slug } }, questions_count: qs.length, sample: qs.slice(0, 5).map((q: any) => presentQuestion(q, false)) } };
  }

  // ---- practice & adaptive
  if (is("POST", "practice/sessions")) {
    const u = auth(token);
    const seen = new Set(st.attempts.filter((a) => a.userId === u.id).flatMap((a) => a.items.filter((i) => i.selected).map((i) => i.qid)));
    const pool = D.questions.filter((q: any) =>
      (!body?.entry_test_id || q.entry_tests.includes(body.entry_test_id)) && (!body?.subject_id || q.subject.id === body.subject_id) &&
      (!body?.topic_id || q.topic?.id === body.topic_id) && (!body?.difficulty || q.difficulty === body.difficulty) && (!body?.unseen_only || !seen.has(q.id)));
    if (!pool.length) invalid({ topic_id: "No questions match these filters yet. Try another topic or difficulty." });
    const count = Math.min(50, Math.max(1, body?.count ?? 10));
    const test = body?.entry_test_id ? tests.find((t) => t.id === body.entry_test_id) : null;
    const a = buildAttempt(u.id, "practice", "Practice session", shuffle(pool).slice(0, count).map((q: any) => q.id), now(), {
      entry_test: test ? { id: test.id, short_name: test.short_name, slug: test.slug } : null, topic_id: body?.topic_id ?? null,
    });
    a.id = nid();
    st.attempts.push(a);
    return { data: presentAttempt(a) };
  }
  if (is("POST", "adaptive/sessions")) {
    const u = auth(token);
    enforce(u, "daily_adaptive_tests");
    const count = Math.min(50, Math.max(5, body?.count ?? 20));
    const stats = new Map(topicStats(u).map((s) => [s.topic.id, s]));
    const pool = D.questions.filter((q: any) => (!body?.entry_test_id || q.entry_tests.includes(body.entry_test_id)) && (!body?.subject_ids?.length || body.subject_ids.includes(q.subject.id)));
    if (!pool.length) invalid({ subject_ids: "No questions match these subjects yet." });
    // Weight each question by its topic's weakness: low accuracy, long since practised, harder questions as mastery grows.
    const weighted = pool.map((q: any) => {
      const s = q.topic ? stats.get(q.topic.id) : null;
      const weakness = s ? 1 - s.accuracy / 100 : 0.6;
      const days = s?.last_attempted_at ? (now() - Date.parse(s.last_attempted_at)) / DAY : 14;
      const diff = q.difficulty === "hard" ? (s && s.mastery > 60 ? 0.4 : 0) : q.difficulty === "easy" ? (s && s.mastery > 60 ? -0.2 : 0.2) : 0.1;
      return { q, w: Math.max(0.05, weakness * 2 + Math.min(1, days / 14) + diff) * Math.random() };
    }).sort((x: any, y: any) => y.w - x.w);
    const a = buildAttempt(u.id, "adaptive", "Adaptive test", weighted.slice(0, count).map((x: any) => x.q.id), now());
    a.id = nid();
    st.attempts.push(a);
    return { data: presentAttempt(a) };
  }

  // ---- mocks
  if (is("GET", "mocks")) {
    const list = D.catalog.mocks.filter((x: any) => !query.entry_test || x.entry_test?.slug === query.entry_test);
    return { data: list.map((x: any) => ({ ...x, locked: x.is_pro && !isPro(viewer) })) };
  }
  if ((m = is("GET", "mocks/:slug"))) {
    const d = D.catalog.mock_details[m.slug] ?? fail(404, "Not found.", "not_found");
    const done = st.attempts.filter((a) => a.mock_slug === m!.slug && a.mode === "mock" && a.submitted_at);
    const mine = viewer ? done.filter((a) => a.userId === viewer.id).sort((x, y) => (y.score ?? 0) - (x.score ?? 0))[0] : null;
    return { data: { ...d, locked: d.is_pro && !isPro(viewer), attempts_count: done.length, my_best: mine ? summary(mine) : null } };
  }
  if ((m = is("POST", "mocks/:slug/start"))) {
    const u = auth(token);
    const d = D.catalog.mock_details[m.slug] ?? fail(404, "Not found.", "not_found");
    if (d.is_pro && !isPro(u)) fail(402, "This grand test is part of Pro.", "pro_required");
    const open = st.attempts.find((a) => a.userId === u.id && a.mock_slug === m!.slug && a.mode === "mock" && !a.submitted_at);
    if (open) {
      expireIfNeeded(open);
      if (!open.submitted_at) return { data: presentAttempt(open) };
    }
    const a = startPaper(u, m.slug, "mock", d.title, d.duration_minutes);
    return { data: presentAttempt(a) };
  }

  // ---- attempts
  if (is("GET", "attempts")) {
    const u = auth(token);
    const list = st.attempts.filter((a) => a.userId === u.id && (!query.mode || a.mode === query.mode)).sort((x, y) => y.started_at.localeCompare(x.started_at));
    list.forEach(expireIfNeeded);
    const page = Math.max(1, Number(query.page) || 1);
    const per = 15;
    return { data: list.slice((page - 1) * per, page * per).map(summary), meta: { current_page: page, last_page: Math.max(1, Math.ceil(list.length / per)), total: list.length } };
  }
  if ((m = is("GET", "attempts/:id"))) {
    const u = auth(token);
    const a = st.attempts.find((x) => x.id === Number(m!.id) && x.userId === u.id) ?? fail(404, "Not found.", "not_found");
    expireIfNeeded(a);
    return { data: presentAttempt(a) };
  }
  if ((m = is("POST", "attempts/:id/answers"))) {
    const u = auth(token);
    const a = st.attempts.find((x) => x.id === Number(m!.id) && x.userId === u.id) ?? fail(404, "Not found.", "not_found");
    expireIfNeeded(a);
    if (a.submitted_at) fail(422, "This attempt has already been submitted.", a.expires_at && Date.parse(a.expires_at) <= now() ? "time_up" : "already_submitted");
    const it = a.items.find((i) => i.qid === body?.question_id) ?? fail(422, "That question isn't part of this attempt.", "invalid_question");
    const q = Q.get(it.qid);
    const sel = body?.selected_option ?? null;
    if (sel !== null && !q.options.some((o: any) => o.key === sel)) fail(422, "That option doesn't exist.", "invalid_option");
    if (isExam(a)) {
      it.selected = sel;
      if (body?.flagged !== undefined) it.flagged = !!body.flagged;
      it.time += Math.max(0, Number(body?.time_spent_seconds) || 0);
      return { data: { question_id: it.qid, selected_option: it.selected, flagged: it.flagged, feedback: null } };
    }
    if (it.answered_at) fail(422, "You've already answered this question.", "already_answered");
    if (sel === null) return { data: { question_id: it.qid, selected_option: null, flagged: !!body?.flagged, feedback: null } };
    enforce(u, "daily_practice_questions");
    it.selected = sel;
    it.is_correct = sel === q.correct_option;
    it.time = Math.max(0, Number(body?.time_spent_seconds) || 0);
    it.answered_at = iso(now());
    return { data: { question_id: it.qid, selected_option: sel, flagged: it.flagged, feedback: { is_correct: it.is_correct, correct_option: q.correct_option, explanation: q.explanation } } };
  }
  if ((m = is("POST", "attempts/:id/submit"))) {
    const u = auth(token);
    const a = st.attempts.find((x) => x.id === Number(m!.id) && x.userId === u.id) ?? fail(404, "Not found.", "not_found");
    expireIfNeeded(a);
    if (!a.submitted_at) {
      scoreAttempt(a);
      afterSubmit(a);
    }
    return { data: presentAttempt(a) };
  }

  // ---- bookmarks & reports
  if (is("GET", "bookmarks")) {
    const u = auth(token);
    return { data: st.bookmarks.filter((b) => b.userId === u.id).sort((x, y) => y.created_at.localeCompare(x.created_at)).map((b) => ({ id: b.id, note: b.note, created_at: b.created_at, question: presentQuestion(Q.get(b.qid), true) })) };
  }
  if (is("POST", "bookmarks")) {
    const u = auth(token);
    if (!Q.has(body?.question_id)) invalid({ question_id: "Unknown question." });
    const ex = st.bookmarks.find((b) => b.userId === u.id && b.qid === body.question_id);
    if (ex) ex.note = body.note ?? null;
    else st.bookmarks.push({ id: nid(), userId: u.id, qid: body.question_id, note: body.note ?? null, created_at: iso(now()) });
    return { data: { question_id: body.question_id } };
  }
  if ((m = is("DELETE", "bookmarks/:qid"))) {
    const u = auth(token);
    st.bookmarks = st.bookmarks.filter((b) => !(b.userId === u.id && b.qid === Number(m!.qid)));
    return undefined;
  }
  if (is("POST", "error-reports")) {
    auth(token);
    return { data: { received: true } };
  }

  // ---- events
  if (is("GET", "events")) {
    const list = demoEvents(viewer).filter((e) => (!query.type || e.type === query.type) && (!query.status || e.status === query.status));
    return { data: list };
  }
  if ((m = is("GET", "events/:slug"))) {
    const e = demoEvents(viewer).find((x) => x.slug === m!.slug) ?? fail(404, "Not found.", "not_found");
    const reg = viewer ? st.regs.find((r) => r.userId === viewer.id && r.slug === e.slug) : null;
    if (reg?.attempt_id) {
      const at = st.attempts.find((a) => a.id === reg.attempt_id);
      if (at) expireIfNeeded(at);
    }
    return {
      data: {
        ...e, my_registration: reg ? { attempt_id: reg.attempt_id, score: reg.score, rank: reg.rank } : null,
        replay_mock: e.status === "finished" ? { slug: "mockathon-sample-paper", title: "Mockathon sample paper", duration_minutes: e.duration_minutes } : null,
      },
    };
  }
  if ((m = is("GET", "events/:slug/leaderboard"))) {
    const e = demoEvents(viewer).find((x) => x.slug === m!.slug) ?? fail(404, "Not found.", "not_found");
    const rows = st.regs.filter((r) => r.slug === e.slug && r.rank !== null).sort((x, y) => x.rank! - y.rank!);
    return {
      data: {
        event: { id: e.id, title: e.title, status: e.status }, participants_finished: rows.length,
        rows: rows.map((r) => {
          const u = st.users.find((x) => x.id === r.userId)!;
          return { rank: r.rank, name: u.name.split(" ")[0], city: u.city, score: r.score, duration_seconds: r.duration_seconds, is_me: viewer?.id === u.id };
        }),
      },
    };
  }
  if ((m = is("POST", "events/:slug/register"))) {
    const u = auth(token);
    const e = demoEvents(u).find((x) => x.slug === m!.slug) ?? fail(404, "Not found.", "not_found");
    if (!e.registration_open) fail(422, "Registration for this event has closed.", "registration_closed");
    if (!st.regs.some((r) => r.userId === u.id && r.slug === e.slug)) st.regs.push({ userId: u.id, slug: e.slug, attempt_id: null, score: null, rank: null, duration_seconds: null });
    return { data: { event_id: e.id, registered: true } };
  }
  if ((m = is("POST", "events/:slug/start"))) {
    const u = auth(token);
    const e = demoEvents(u).find((x) => x.slug === m!.slug) ?? fail(404, "Not found.", "not_found");
    if (e.status !== "live") fail(422, e.status === "upcoming" ? "This event hasn't started yet." : "This event has ended.", "event_not_live");
    let reg = st.regs.find((r) => r.userId === u.id && r.slug === e.slug);
    if (!reg) {
      reg = { userId: u.id, slug: e.slug, attempt_id: null, score: null, rank: null, duration_seconds: null };
      st.regs.push(reg);
    }
    if (reg.attempt_id) {
      const a = st.attempts.find((x) => x.id === reg!.attempt_id)!;
      expireIfNeeded(a);
      if (a.submitted_at) fail(422, "You've already submitted this event.", "already_submitted");
      return { data: presentAttempt(a) };
    }
    const a = startPaper(u, "mockathon-sample-paper", "event", e.title, e.duration_minutes, Date.parse(e.ends_at));
    a.event_slug = e.slug;
    reg.attempt_id = a.id;
    return { data: presentAttempt(a) };
  }

  // ---- analytics
  if (is("GET", "analytics/overview")) {
    const u = auth(token);
    const items = answeredItems(u);
    const correct = items.filter((i) => i.is_correct).length;
    const mine = st.attempts.filter((a) => a.userId === u.id && a.submitted_at);
    const pu = presentUser(u);
    return {
      data: {
        questions_answered: items.length, correct, accuracy: items.length ? Math.round((correct / items.length) * 1000) / 10 : 0,
        avg_time_per_question_seconds: items.length ? Math.round((items.reduce((n, i) => n + i.time, 0) / items.length) * 10) / 10 : 0,
        mocks_taken: mine.filter((a) => isExam(a)).length, adaptive_tests_taken: mine.filter((a) => a.mode === "adaptive").length,
        streak: { current: pu.streak.current, longest: pu.streak.longest },
        weak_topics: topicStats(u).filter((t) => t.attempted >= 2).slice(0, 5), limits: usageOf(u),
      },
    };
  }
  if (is("GET", "analytics/subjects")) {
    const u = auth(token);
    const by = new Map<number, any>();
    for (const it of answeredItems(u)) {
      const q = Q.get(it.qid);
      const s = by.get(q.subject.id) ?? { subject: q.subject, attempted: 0, correct: 0, time: 0 };
      s.attempted++;
      if (it.is_correct) s.correct++;
      s.time += it.time;
      by.set(q.subject.id, s);
    }
    return { data: [...by.values()].map((s) => ({ subject: s.subject, attempted: s.attempted, correct: s.correct, accuracy: Math.round((s.correct / s.attempted) * 1000) / 10, avg_time_seconds: Math.round((s.time / s.attempted) * 10) / 10 })) };
  }
  if (is("GET", "analytics/topics")) {
    const u = auth(token);
    return { data: topicStats(u).filter((t) => !query.subject_id || t.subject.id === Number(query.subject_id)) };
  }
  if (is("GET", "analytics/history")) {
    const u = auth(token);
    const exams = st.attempts.filter((a) => a.userId === u.id && a.submitted_at && a.mode !== "practice").sort((x, y) => x.submitted_at!.localeCompare(y.submitted_at!))
      .map((a) => ({ attempt_id: a.id, mode: a.mode, title: a.title, date: a.submitted_at, score: a.score, max_score: a.max_score, percent: a.max_score ? Math.round(((a.score ?? 0) / a.max_score) * 1000) / 10 : 0, percentile: a.percentile }));
    const days = new Map<string, any>();
    for (const it of answeredItems(u)) {
      const d = today(Date.parse(it.at));
      const x = days.get(d) ?? { date: d, answered: 0, correct: 0, time: 0 };
      x.answered++;
      if (it.is_correct) x.correct++;
      x.time += it.time;
      days.set(d, x);
    }
    const daily = [...days.values()].sort((x, y) => x.date.localeCompare(y.date)).slice(-30)
      .map((x) => ({ date: x.date, answered: x.answered, correct: x.correct, accuracy: Math.round((x.correct / x.answered) * 1000) / 10, avg_time_seconds: Math.round((x.time / x.answered) * 10) / 10 }));
    return { data: { exams, daily } };
  }
  if (is("GET", "analytics/study-next")) {
    const u = auth(token);
    const stats = topicStats(u);
    const weak = stats.filter((t) => t.attempted >= 2 && t.accuracy < 70).slice(0, 6);
    const resourcesFor = (topicId: number) => D.catalog.library.filter((l: any) => l.topic?.id === topicId).map((l: any) => ({ type: l.type, title: l.title, slug: l.slug, locked: l.access === "pro" && !isPro(u) }));
    let items;
    let reason = "weak_topics";
    if (weak.length) {
      items = weak.map((t) => ({ topic: t.topic, subject: t.subject, accuracy: t.accuracy, attempted: t.attempted, why: `${Math.round(t.accuracy)}% accuracy over ${t.attempted} questions`, resources: resourcesFor(t.topic.id), practice: { topic_id: t.topic.id, count: 10 } }));
    } else {
      reason = "not_enough_data";
      const seenTopics = new Set(stats.map((t) => t.topic.id));
      items = shuffle(D.catalog.subjects.flatMap((s: any) => s.topics.filter((t: any) => t.questions_count > 0 && !seenTopics.has(t.id)).map((t: any) => ({ t, s })))).slice(0, 6)
        .map(({ t, s }: any) => ({ topic: { id: t.id, name: t.name, slug: t.slug }, subject: { id: s.id, name: s.name, slug: s.slug }, accuracy: null, attempted: 0, why: "Not practised yet", resources: resourcesFor(t.id), practice: { topic_id: t.id, count: 10 } }));
    }
    return { data: { reason, items } };
  }

  // ---- library
  if (is("GET", "library")) {
    const q = (query.q ?? "").toLowerCase();
    const list = D.catalog.library.filter((l: any) =>
      (!query.type || l.type === query.type) && (!query.access || l.access === query.access) && (!query.subject || l.subject?.slug === query.subject) &&
      (!query.topic_id || l.topic?.id === Number(query.topic_id)) && (!query.entry_test || l.entry_test?.slug === query.entry_test) &&
      (!q || `${l.title} ${l.description ?? ""}`.toLowerCase().includes(q)));
    return { data: list.map((l: any) => ({ ...l, locked: l.access === "pro" && !isPro(viewer) })), meta: { current_page: 1, last_page: 1, total: list.length, types: D.catalog.library_types } };
  }
  if ((m = is("GET", "library/:slug/file"))) return fail(404, "This item has no file.", "not_found");
  if ((m = is("GET", "library/:slug"))) {
    const l = D.catalog.library_details[m.slug] ?? fail(404, "Not found.", "not_found");
    const locked = l.access === "pro" && !isPro(viewer);
    const b = D.libraryBodies[m.slug] ?? {};
    return { data: { ...l, locked, body: locked ? null : b.body ?? l.body ?? null, video_url: locked ? null : b.video_url ?? null } };
  }
  if (is("GET", "flashcard-decks")) return { data: D.catalog.decks.map((d: any) => ({ ...d, locked: d.access === "pro" && !isPro(viewer) })) };
  if ((m = is("GET", "flashcard-decks/:slug"))) {
    const d = D.catalog.decks.find((x: any) => x.slug === m!.slug) ?? fail(404, "Not found.", "not_found");
    if (d.access === "pro" && !isPro(viewer)) fail(402, "This deck is part of Pro.", "pro_required");
    return { data: { ...d, locked: false, cards: D.deckCards[m.slug] ?? [] } };
  }

  // ---- Raynuc AI (demo: no model; replies are built from the bank's own explanations and labelled)
  if (is("GET", "ai/usage")) {
    const u = auth(token);
    return { data: { enabled: true, driver: "demo", today: usageOf(u).daily_ai_requests } };
  }
  if (is("POST", "ai/explain") || is("POST", "ai/ask")) {
    const u = auth(token);
    const explain = seg[1] === "explain";
    const a = body?.attempt_id ? st.attempts.find((x) => x.id === body.attempt_id && x.userId === u.id) : null;
    if (a) expireIfNeeded(a);
    const live = !!a && isExam(a) && !a.submitted_at;
    if (live && explain) fail(423, "Raynuc can explain this after you submit the test.", "ai_blocked_live_exam");
    enforce(u, "daily_ai_requests");
    const key = `${u.id}:${today()}`;
    st.ai[key] = (st.ai[key] ?? 0) + 1;
    const usage = usageOf(u).daily_ai_requests;
    const q = body?.question_id ? Q.get(body.question_id) : null;
    const it = a && q ? a.items.find((i) => i.qid === q.id) : null;
    const answered = !!it && (!!it.answered_at || !!a?.submitted_at);
    // Admin-written explanation: answered from the bank, no model call, but it still uses one of today's Raynuc credits.
    if (explain && !live && q && String(q.explanation ?? "").trim()) {
      const reply = storedReply(q, body?.selected_option ?? it?.selected ?? null);
      return { data: { reply, driver: "stored", model: "none", usage: { limit: usage.limit, remaining: usage.remaining } } };
    }
    const reply = live
      ? "I can't help with questions from a live test. Submit your paper and I'll walk you through every question step by step."
      : demoReply(String(body?.message ?? ""), q, explain || answered, body?.selected_option ?? it?.selected ?? null);
    return { data: { reply, driver: "demo", model: "none", usage: { limit: usage.limit, remaining: usage.remaining }, ...(explain ? {} : { exam_mode: live }) } };
  }

  // ---- billing
  if (is("GET", "plans")) return { data: plans };
  if (is("GET", "payment-methods")) return { data: { manual: [], gateway: { available: false, name: "safepay" } } };
  if (is("GET", "billing/subscription")) {
    const u = auth(token);
    return {
      data: {
        plan: planOf(u),
        subscription: isPro(u) && u.sub_ends_at ? { id: 1, status: "active", starts_at: u.sub_starts_at ?? u.created_at, ends_at: u.sub_ends_at, days_left: Math.max(0, Math.ceil((Date.parse(u.sub_ends_at) - now()) / DAY)) } : null,
        usage: usageOf(u),
      },
    };
  }
  if (is("POST", "billing/quote")) {
    auth(token);
    const p = plans.find((x) => x.slug === body?.plan) ?? fail(404, "Not found.", "not_found");
    if (body?.coupon) fail(422, "This coupon isn't valid.", "invalid_coupon");
    return { data: { plan: p.slug, price: p.price, amount: p.price, currency: p.currency, coupon: null } };
  }
  if (is("GET", "billing/payments")) {
    const u = auth(token);
    return { data: st.payments.filter((p) => p.userId === u.id).sort((x, y) => y.created_at.localeCompare(x.created_at)).map((p) => { const { userId, ...rest } = p; void userId; return rest; }) };
  }
  if (is("POST", "billing/payments")) {
    const u = auth(token);
    if (!u.email_verified) fail(403, "Please verify your email before submitting a payment.", "email_not_verified");
    if (st.payments.some((p) => p.userId === u.id && p.status === "pending")) fail(422, "You already have a payment waiting for review.", "payment_pending");
    const f = body as FormData;
    const method = String(f?.get?.("method") ?? "");
    const reference = String(f?.get?.("reference") ?? "").trim();
    const fields: Record<string, string> = {};
    if (!["jazzcash", "easypaisa", "bank_transfer"].includes(method)) fields.method = "Choose how you paid.";
    if (!reference) fields.reference = "Enter the transaction ID.";
    if (!f?.get?.("receipt")) fields.receipt = "Upload your receipt.";
    if (Object.keys(fields).length) invalid(fields);
    if (f.get("coupon")) fail(422, "This coupon isn't valid.", "invalid_coupon");
    const p = { id: nid(), userId: u.id, plan: "Pro", amount: 399, currency: "PKR", method, reference, status: "pending", admin_note: null, created_at: iso(now()), reviewed_at: null };
    st.payments.push(p);
    return { data: { id: p.id, status: p.status, amount: p.amount } };
  }
  if ((m = is("POST", "demo/payments/:id/approve"))) {
    const u = auth(token);
    const p = st.payments.find((x) => x.id === Number(m!.id) && x.userId === u.id) ?? fail(404, "Not found.", "not_found");
    p.status = "approved";
    p.reviewed_at = iso(now());
    const from = u.plan === "pro" && u.sub_ends_at && Date.parse(u.sub_ends_at) > now() ? Date.parse(u.sub_ends_at) : now();
    u.plan = "pro";
    u.sub_starts_at = u.sub_starts_at && u.plan === "pro" ? u.sub_starts_at : iso(now());
    u.sub_ends_at = iso(from + 30 * DAY);
    return { data: { id: p.id, status: p.status } };
  }
  if (is("POST", "billing/checkout")) return fail(503, "Online checkout is not available yet. Please pay manually and upload your receipt.", "gateway_unavailable");

  // ---- day planner + habits (src/lib/api/demo/planner.ts)
  if (seg[0] === "planner" || seg[0] === "habits") {
    const out = plannerRoute({
      is, query, body, st, userId: () => auth(token).id, nid, subjects: D.catalog.subjects, fail, invalid,
    });
    if (out !== undefined) return out;
  }

  // ---- site
  if (is("GET", "faqs")) return { data: D.catalog.faqs };
  if (is("GET", "announcements")) return { data: D.catalog.announcements };
  if (is("GET", "settings")) return { data: D.catalog.settings };
  if (is("POST", "contact")) {
    const f: Record<string, string> = {};
    if (!body?.name?.trim()) f.name = "Please enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(body?.email ?? "")) f.email = "Please enter a valid email address.";
    if (!body?.message?.trim()) f.message = "Please write a message.";
    if (Object.keys(f).length) invalid(f);
    return { data: { received: true } };
  }
  if (is("GET", "aggregate-formulas")) return { data: D.catalog.formulas };
  if (is("POST", "aggregate/calculate")) {
    const f = D.catalog.formulas.find((x: any) => x.slug === body?.formula) ?? fail(404, "Not found.", "not_found");
    const fields: Record<string, string> = {};
    const breakdown = f.components.map((c: any) => {
      const v = body?.values?.[c.key];
      const total = Number(v?.total ?? c.max_marks);
      const obtained = Number(v?.obtained);
      if (!(total > 0) || !(obtained >= 0) || obtained > total) fields[`values.${c.key}`] = `Check the ${c.label} marks.`;
      return { key: c.key, label: c.label, weight: c.weight, contribution: total > 0 ? Math.round((obtained / total) * c.weight * 100) / 100 : 0 };
    });
    if (Object.keys(fields).length) invalid(fields);
    return { data: { aggregate: Math.round(breakdown.reduce((n: number, b: any) => n + b.contribution, 0) * 100) / 100, breakdown, formula: f.slug } };
  }

  return fail(404, `Demo mode doesn't support ${M} /${seg.join("/")}.`, "not_found");
}

function startPaper(u: User, mockSlug: string, mode: "mock" | "event", title: string, minutes: number, hardEnd?: number): Attempt {
  const st = load();
  const d = D.catalog.mock_details[mockSlug];
  const start = now();
  const end = Math.min(start + minutes * 60_000, hardEnd ?? Infinity);
  const a = buildAttempt(u.id, mode, title, [], start, {
    entry_test: d?.entry_test ? { id: d.entry_test.id, short_name: d.entry_test.short_name, slug: d.entry_test.slug } : null,
    mock_slug: mockSlug, expires_at: iso(end),
  });
  a.items = (D.mockQuestions[mockSlug] as [number, number | null][]).map(([qid, sid]) => ({
    qid, section: sid ? { id: sid, name: sectionsById.get(sid)?.name, duration_minutes: sectionsById.get(sid)?.duration_minutes ?? null } : null,
    selected: null, is_correct: null, flagged: false, time: 0, answered_at: null,
  }));
  a.id = nid();
  st.attempts.push(a);
  return a;
}

function storedReply(q: any, selected: string | null) {
  const intro = selected && selected !== q.correct_option ? `You chose ${selected}; the correct answer is ${q.correct_option}.` : `The correct answer is ${q.correct_option}.`;
  return `${intro}\n\n${String(q.explanation).trim()}`;
}

function demoReply(message: string, q: any, mayReveal: boolean, selected: string | null) {
  const label = "Demo mode: Raynuc isn't connected to an AI model in this preview, so this reply is built from the question bank's own worked solution.";
  if (!q) {
    return `${label}\n\nIn the full app I answer questions like "${message.slice(0, 120)}" with an open-weight model. Open any practice question and tap "Explain with Raynuc" to see a step-by-step explanation.`;
  }
  const topic = [q.subject?.name, q.topic?.name].filter(Boolean).join(", ");
  if (!mayReveal) {
    const tags = (q.tags ?? []).slice(0, 3).join(", ");
    return `${label}\n\nHere's a hint without the answer: this is a ${q.difficulty} question on ${topic}.${tags ? ` Think about ${tags}.` : ""} Work it out on paper, pick an option, and I'll explain the full solution after you answer.`;
  }
  const steps = String(q.explanation ?? "")
    .split(/(?<=[.!?])\s+(?=[A-Z$(])/)
    .map((s) => s.trim())
    .filter(Boolean);
  const intro = selected && selected !== q.correct_option ? `You chose ${selected}; the correct answer is ${q.correct_option}.` : `The correct answer is ${q.correct_option}.`;
  const body = steps.length ? steps.map((s, i) => `${i + 1}. ${s}`).join("\n") : "1. Check the definition the question is testing, then eliminate options that contradict it.";
  return `${label}\n\n${intro}\n${body}\n\nTopic: ${topic}.`;
}
