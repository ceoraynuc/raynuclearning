/* eslint-disable @typescript-eslint/no-explicit-any */
// Demo mode: day planner + habits, a port of the Laravel PlannerService / HabitStats / controllers
// (ceoraynuc/backendatraynuc). Same paths, validation messages and response shapes. Stored per demo
// user in this browser's demo store.

export type DemoBlock = {
  id: number; userId: number; title: string; type: string; start_date: string; start_time: string; end_time: string;
  subject_id: number | null; topic_id: number | null; description: string | null; color: string | null;
  repeat: "none" | "daily" | "weekdays" | "custom"; repeat_days: number[]; repeat_until: string | null;
  reminder_minutes: number | null; skip_dates: string[]; created_at: string;
};
export type DemoHabit = {
  id: number; userId: number; name: string; icon: string | null; color: string | null; frequency: "daily" | "days" | "weekly";
  days: number[]; times_per_week: number | null; target_count: number; unit: string | null; time_of_day: string | null;
  status: "active" | "paused" | "archived"; created_at: string; checkins: Record<string, number>;
};
export type PlannerStore = {
  blocks?: DemoBlock[];
  blockStatus?: Record<string, "done" | "skipped">; // `${blockId}|${date}`
  habits?: DemoHabit[];
};

const TYPES = ["study", "practice", "test", "revision", "break", "class", "prayer", "other"];
const REPEATS = ["none", "daily", "weekdays", "custom"];
const COLORS = ["blue", "green", "orange", "pink", "purple", "teal", "yellow", "gray"];
const STATUSES = ["planned", "done", "skipped"];
const FREQ = ["daily", "days", "weekly"];
const HSTATUS = ["active", "paused", "archived"];
const MAX_RANGE_DAYS = 62;

type Is = (m: string, pattern: string) => Record<string, string> | null;
type Ctx = {
  is: Is; query: Record<string, string>; body: any; st: PlannerStore; userId: () => number; nid: () => number;
  subjects: any[]; fail: (status: number, message: string, code: string) => never; invalid: (f: Record<string, string>) => never;
};

// ---------------------------------------------------------------- dates (local "Y-m-d", UTC arithmetic)

const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v + "T00:00:00Z"));
const isTime = (v: unknown): v is string => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const toUtc = (d: string) => Date.parse(d + "T00:00:00Z");
const fromUtc = (t: number) => new Date(t).toISOString().slice(0, 10);
export const addDays = (d: string, n: number) => fromUtc(toUtc(d) + n * 86_400_000);
const dow = (d: string) => new Date(toUtc(d)).getUTCDay();
const mondayOf = (d: string) => addDays(d, -((dow(d) + 6) % 7));
const diffDays = (a: string, b: string) => Math.round((toUtc(b) - toUtc(a)) / 86_400_000);
function dates(from: string, to: string) {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}
const minutes = (b: { start_time: string; end_time: string }) => {
  const [sh, sm] = b.start_time.split(":").map(Number);
  const [eh, em] = b.end_time.split(":").map(Number);
  return Math.max(0, eh * 60 + em - (sh * 60 + sm));
};
const localToday = () => {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
};

// ---------------------------------------------------------------- planner

function occursOn(b: DemoBlock, date: string) {
  if (date < b.start_date) return false;
  if (b.repeat === "none") return date === b.start_date;
  if (b.repeat_until && date > b.repeat_until) return false;
  if (b.skip_dates.includes(date)) return false;
  const w = dow(date);
  if (b.repeat === "daily") return true;
  if (b.repeat === "weekdays") return w >= 1 && w <= 5;
  if (b.repeat === "custom") return b.repeat_days.includes(w);
  return false;
}

function presentBlock(b: DemoBlock, subjects: any[]) {
  const subject = subjects.find((s) => s.id === b.subject_id);
  const topic = subjects.flatMap((s) => s.topics ?? []).find((t: any) => t.id === b.topic_id);
  return {
    id: b.id, title: b.title, type: b.type, start_date: b.start_date, start_time: b.start_time, end_time: b.end_time,
    subject: subject ? { id: subject.id, name: subject.name } : null,
    topic: topic ? { id: topic.id, name: topic.name } : null,
    description: b.description, color: b.color, repeat: b.repeat,
    repeat_days: b.repeat === "custom" ? [...b.repeat_days] : [], repeat_until: b.repeat_until,
    reminder_minutes: b.reminder_minutes, created_at: b.created_at,
  };
}

function occurrences(c: Ctx, from: string, to: string) {
  const uid = c.userId();
  const blocks = (c.st.blocks ?? []).filter((b) => b.userId === uid);
  const out: any[] = [];
  for (const date of dates(from, to)) {
    for (const b of blocks) {
      if (occursOn(b, date)) {
        out.push({ ...presentBlock(b, c.subjects), date, status: c.st.blockStatus?.[`${b.id}|${date}`] ?? "planned", minutes: minutes(b) });
      }
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.start_time.localeCompare(b.start_time) || a.end_time.localeCompare(b.end_time) || a.id - b.id);
}

function range(c: Ctx): [string, string] {
  const { from: qf, to: qt } = c.query;
  if (qf && !isDate(qf)) c.invalid({ from: "The from field must match the format Y-m-d." });
  if (qt && !isDate(qt)) c.invalid({ to: "The to field must match the format Y-m-d." });
  const from = qf || (qt ? addDays(qt, -6) : mondayOf(localToday()));
  const to = qt || addDays(from, 6);
  if (to < from) c.invalid({ to: 'The "to" date must be on or after the "from" date.' });
  if (diffDays(from, to) > MAX_RANGE_DAYS) c.invalid({ to: `The date range can be at most ${MAX_RANGE_DAYS} days.` });
  return [from, to];
}

function validateBlock(c: Ctx, body: any, existing: DemoBlock | null) {
  const f: Record<string, string> = {};
  const has = (k: string) => body && Object.prototype.hasOwnProperty.call(body, k);
  const req = (k: string) => !existing || has(k);
  if (req("title") && (typeof body?.title !== "string" || !body.title.trim() || body.title.length > 120)) f.title = "Give the block a title (up to 120 characters).";
  if (req("type") && !TYPES.includes(body?.type)) f.type = "Pick a block type.";
  if (req("start_date") && !isDate(body?.start_date)) f.start_date = "Pick a date.";
  if (req("start_time") && !isTime(body?.start_time)) f.start_time = "Pick a start time.";
  if (req("end_time") && !isTime(body?.end_time)) f.end_time = "Pick an end time.";
  if (has("color") && body.color !== null && !COLORS.includes(body.color)) f.color = "Pick one of the colours.";
  if (has("repeat") && !REPEATS.includes(body.repeat)) f.repeat = "Pick how it repeats.";
  if (has("repeat_until") && body.repeat_until !== null && !isDate(body.repeat_until)) f.repeat_until = "Pick an end date.";
  if (has("description") && body.description !== null && String(body.description).length > 2000) f.description = "Keep the notes under 2000 characters.";
  if (has("reminder_minutes") && body.reminder_minutes !== null && !(Number.isInteger(body.reminder_minutes) && body.reminder_minutes >= 0 && body.reminder_minutes <= 240))
    f.reminder_minutes = "Reminders can be 0 to 240 minutes before.";
  if (has("repeat_days") && body.repeat_days !== null && !(Array.isArray(body.repeat_days) && body.repeat_days.every((d: any) => Number.isInteger(d) && d >= 0 && d <= 6)))
    f.repeat_days = "Pick days of the week.";
  const allTopics = c.subjects.flatMap((s) => (s.topics ?? []).map((t: any) => ({ ...t, subject_id: s.id })));
  if (has("subject_id") && body.subject_id !== null && !c.subjects.some((s) => s.id === body.subject_id)) f.subject_id = "The selected subject is invalid.";
  if (has("topic_id") && body.topic_id !== null && !allTopics.some((t) => t.id === body.topic_id)) f.topic_id = "The selected topic is invalid.";
  if (Object.keys(f).length) c.invalid(f);

  const get = (k: keyof DemoBlock, d: any = null) => (has(k) ? body[k] : existing ? existing[k] : d);
  const m = {
    start_date: get("start_date"), start_time: get("start_time"), end_time: get("end_time"),
    subject_id: get("subject_id"), topic_id: get("topic_id"), repeat: get("repeat", "none") ?? "none",
    repeat_days: (get("repeat_days", []) ?? []) as number[], repeat_until: get("repeat_until"),
  };
  if (m.end_time <= m.start_time) c.invalid({ end_time: "The end time must be after the start time." });
  if (m.repeat === "custom" && m.repeat_days.length === 0) c.invalid({ repeat_days: "Pick at least one day for a custom repeat." });
  if (m.repeat !== "none" && m.repeat_until && m.repeat_until < m.start_date) c.invalid({ repeat_until: "The repeat end date must be on or after the start date." });
  if (m.topic_id != null && m.subject_id != null && allTopics.find((t) => t.id === m.topic_id)?.subject_id !== m.subject_id)
    c.invalid({ topic_id: "The topic does not belong to the selected subject." });

  const data: Partial<DemoBlock> = {};
  for (const k of ["title", "type", "start_date", "start_time", "end_time", "subject_id", "topic_id", "description", "color", "repeat", "repeat_until", "reminder_minutes"] as const) {
    if (has(k)) (data as any)[k] = k === "title" ? String(body[k]).trim() : body[k] ?? null;
  }
  if (has("repeat") && data.repeat == null) data.repeat = "none";
  if (has("topic_id") && data.topic_id != null && m.subject_id == null) data.subject_id = allTopics.find((t) => t.id === data.topic_id)?.subject_id ?? null;
  if (has("repeat") || has("repeat_days")) data.repeat_days = m.repeat === "custom" ? [...new Set(m.repeat_days.map(Number))].sort() : [];
  if (m.repeat === "none" && (has("repeat") || has("repeat_until"))) data.repeat_until = null;
  return data;
}

// ---------------------------------------------------------------- habits

function dayStreaks(counting: Set<string>, today: string, days: number[] | null): [number, number] {
  if (counting.size === 0 || (days && days.length === 0)) return [0, 0];
  const scheduled = (d: string) => days === null || days.includes(dow(d));
  const earliest = [...counting].sort()[0];
  let current = 0;
  let d = today;
  if (!counting.has(d)) d = addDays(d, -1);
  for (; d >= earliest; d = addDays(d, -1)) {
    if (!scheduled(d)) continue;
    if (!counting.has(d)) break;
    current++;
  }
  let best = 0;
  let run = 0;
  for (let x = earliest; x <= today; x = addDays(x, 1)) {
    if (!scheduled(x)) continue;
    run = counting.has(x) ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return [current, best];
}

function weeklyStreaks(counting: Set<string>, today: string, perWeek: number): [number, number] {
  const weeks: Record<string, number> = {};
  for (const d of counting) weeks[mondayOf(d)] = (weeks[mondayOf(d)] ?? 0) + 1;
  const met = new Set(Object.keys(weeks).filter((k) => weeks[k] >= perWeek));
  if (met.size === 0) return [0, 0];
  let w = mondayOf(today);
  if (!met.has(w)) w = addDays(w, -7);
  let current = 0;
  while (met.has(w)) {
    current++;
    w = addDays(w, -7);
  }
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const mon of [...met].sort()) {
    run = prev && addDays(prev, 7) === mon ? run + 1 : 1;
    best = Math.max(best, run);
    prev = mon;
  }
  return [current, best];
}

export function presentHabit(h: DemoHabit, today: string) {
  const target = Math.max(1, h.target_count);
  const counting = new Set(Object.entries(h.checkins).filter(([d, n]) => n >= target && d <= today).map(([d]) => d));
  const monday = mondayOf(today);
  let weekDone = 0;
  for (let i = 0; i < 7; i++) weekDone += counting.has(addDays(monday, i)) ? 1 : 0;
  const per = Math.max(1, h.times_per_week ?? 1);
  const [current, best] =
    h.frequency === "weekly" ? weeklyStreaks(counting, today, per) : h.frequency === "days" ? dayStreaks(counting, today, h.days) : dayStreaks(counting, today, null);
  const todayDone = counting.has(today);
  const due =
    h.status === "active" &&
    (h.frequency === "days" ? h.days.includes(dow(today)) : h.frequency === "weekly" ? todayDone || weekDone < per : true);
  const since = addDays(today, -119);
  return {
    id: h.id, name: h.name, icon: h.icon, color: h.color, frequency: h.frequency,
    days: h.frequency === "days" ? [...h.days] : [], times_per_week: h.frequency === "weekly" ? h.times_per_week : null,
    target_count: h.target_count, unit: h.unit, time_of_day: h.time_of_day, status: h.status, created_at: h.created_at,
    stats: {
      current_streak: current, best_streak: Math.max(best, current), streak_unit: h.frequency === "weekly" ? "week" : "day",
      total_days: counting.size, today_count: h.checkins[today] ?? 0, today_done: todayDone, due_today: due, week_done: weekDone,
    },
    recent: Object.entries(h.checkins)
      .filter(([d, n]) => n > 0 && d >= since && d <= today)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count })),
  };
}

function validateHabit(c: Ctx, body: any, existing: DemoHabit | null) {
  const f: Record<string, string> = {};
  const has = (k: string) => body && Object.prototype.hasOwnProperty.call(body, k);
  if ((!existing || has("name")) && (typeof body?.name !== "string" || !body.name.trim() || body.name.length > 80)) f.name = "Give the habit a name (up to 80 characters).";
  if ((!existing || has("frequency")) && !FREQ.includes(body?.frequency)) f.frequency = "Pick how often.";
  if (has("color") && body.color !== null && !COLORS.includes(body.color)) f.color = "Pick one of the colours.";
  if (has("times_per_week") && body.times_per_week !== null && !(Number.isInteger(body.times_per_week) && body.times_per_week >= 1 && body.times_per_week <= 7))
    f.times_per_week = "Between 1 and 7 times a week.";
  if (has("target_count") && !(Number.isInteger(body.target_count) && body.target_count >= 1 && body.target_count <= 10000)) f.target_count = "Target must be 1 or more.";
  if (has("time_of_day") && body.time_of_day !== null && !isTime(body.time_of_day)) f.time_of_day = "Pick a time.";
  if (has("status") && !HSTATUS.includes(body.status)) f.status = "Unknown status.";
  if (has("days") && body.days !== null && !(Array.isArray(body.days) && body.days.every((d: any) => Number.isInteger(d) && d >= 0 && d <= 6))) f.days = "Pick days of the week.";
  if (Object.keys(f).length) c.invalid(f);
  const get = (k: keyof DemoHabit, d: any = null) => (has(k) ? body[k] : existing ? existing[k] : d);
  const freq = get("frequency", "daily") ?? "daily";
  const days = (get("days", []) ?? []) as number[];
  const tpw = get("times_per_week");
  if (freq === "days" && days.length === 0) c.invalid({ days: "Pick at least one day." });
  if (freq === "weekly" && tpw == null) c.invalid({ times_per_week: "Say how many times per week." });
  const data: Partial<DemoHabit> = {};
  for (const k of ["name", "icon", "color", "frequency", "target_count", "unit", "time_of_day", "status"] as const) {
    if (has(k)) (data as any)[k] = k === "name" ? String(body[k]).trim() : body[k] ?? null;
  }
  if (has("frequency") || has("days")) data.days = freq === "days" ? [...new Set(days.map(Number))].sort() : [];
  if (has("frequency") || has("times_per_week")) data.times_per_week = freq === "weekly" ? Number(tpw) : null;
  return data;
}

function habitToday(c: Ctx): string {
  const t = c.query.today ?? c.body?.today;
  return isDate(t) ? t : localToday();
}

// ---------------------------------------------------------------- routes

/** Returns `undefined` when the path isn't a planner/habit route. */
export function plannerRoute(c: Ctx): any {
  const { is, st, body } = c;
  let m: Record<string, string> | null;
  st.blocks ??= [];
  st.blockStatus ??= {};
  st.habits ??= [];
  const own = (id: string) => st.blocks!.find((b) => b.id === Number(id) && b.userId === c.userId()) ?? c.fail(404, "Not found.", "not_found");
  const ownHabit = (id: string) => st.habits!.find((h) => h.id === Number(id) && h.userId === c.userId()) ?? c.fail(404, "Not found.", "not_found");

  if (is("GET", "planner/blocks")) {
    const [from, to] = range(c);
    return { data: occurrences(c, from, to) };
  }
  if (is("POST", "planner/blocks")) {
    const uid = c.userId();
    const data = validateBlock(c, body, null);
    const b: DemoBlock = {
      id: c.nid(), userId: uid, title: "", type: "study", start_date: "", start_time: "", end_time: "",
      subject_id: null, topic_id: null, description: null, color: null, repeat: "none", repeat_days: [], repeat_until: null,
      reminder_minutes: null, skip_dates: [], created_at: new Date().toISOString(), ...data,
    } as DemoBlock;
    st.blocks.push(b);
    return { data: presentBlock(b, c.subjects) };
  }
  if ((m = is("PUT", "planner/blocks/:id"))) {
    const b = own(m.id);
    Object.assign(b, validateBlock(c, body, b));
    return { data: presentBlock(b, c.subjects) };
  }
  if ((m = is("DELETE", "planner/blocks/:id"))) {
    const b = own(m.id);
    const date = c.query.date;
    if (date && !isDate(date)) c.invalid({ date: "The date field must match the format Y-m-d." });
    if (date && b.repeat !== "none") {
      if (!b.skip_dates.includes(date)) b.skip_dates = [...b.skip_dates, date].sort();
      delete st.blockStatus[`${b.id}|${date}`];
    } else {
      st.blocks = st.blocks.filter((x) => x !== b);
      for (const k of Object.keys(st.blockStatus)) if (k.startsWith(`${b.id}|`)) delete st.blockStatus[k];
    }
    return null;
  }
  if ((m = is("POST", "planner/blocks/:id/status"))) {
    const b = own(m.id);
    if (!isDate(body?.date)) c.invalid({ date: "Pick a date." });
    if (!STATUSES.includes(body?.status)) c.invalid({ status: "Unknown status." });
    if (!occursOn(b, body.date)) c.invalid({ date: "This block does not happen on that date." });
    const key = `${b.id}|${body.date}`;
    if (body.status === "planned") delete st.blockStatus[key];
    else st.blockStatus[key] = body.status;
    return { data: { block_id: b.id, date: body.date, status: body.status } };
  }
  if (is("POST", "planner/copy")) {
    if (!isDate(body?.from_date)) c.invalid({ from_date: "Pick the day to copy from." });
    if (!isDate(body?.to_date)) c.invalid({ to_date: "Pick the day to copy to." });
    if (body.from_date === body.to_date) c.invalid({ to_date: "The to date and from date must be different." });
    const uid = c.userId();
    const src = st.blocks.filter((b) => b.userId === uid && b.repeat === "none" && b.start_date === body.from_date);
    for (const b of src) st.blocks.push({ ...b, id: c.nid(), start_date: body.to_date, repeat_until: null, skip_dates: [], created_at: new Date().toISOString() });
    return { data: { copied: src.length } };
  }
  if (is("GET", "planner/stats")) {
    const [from, to] = range(c);
    const days: Record<string, any> = {};
    for (const d of dates(from, to)) days[d] = { date: d, planned_minutes: 0, done_minutes: 0, blocks: 0, done_blocks: 0 };
    for (const o of occurrences(c, from, to)) {
      const d = days[o.date];
      const done = o.status === "done";
      d.blocks++;
      d.done_blocks += done ? 1 : 0;
      if (o.type !== "break") {
        d.planned_minutes += o.minutes;
        d.done_minutes += done ? o.minutes : 0;
      }
    }
    const list = Object.values(days);
    const sum = (k: string) => list.reduce((n, d: any) => n + d[k], 0);
    return { data: { planned_minutes: sum("planned_minutes"), done_minutes: sum("done_minutes"), blocks: sum("blocks"), done_blocks: sum("done_blocks"), days: list } };
  }

  // ---- habits
  if (is("GET", "habits")) {
    const uid = c.userId();
    const status = c.query.status || "active";
    if (![...HSTATUS, "all"].includes(status)) c.invalid({ status: "Unknown status." });
    const today = habitToday(c);
    return { data: st.habits.filter((h) => h.userId === uid && (status === "all" || h.status === status)).sort((a, b) => a.id - b.id).map((h) => presentHabit(h, today)) };
  }
  if (is("POST", "habits")) {
    const uid = c.userId();
    const data = validateHabit(c, body, null);
    const h: DemoHabit = {
      id: c.nid(), userId: uid, name: "", icon: null, color: null, frequency: "daily", days: [], times_per_week: null, target_count: 1,
      unit: null, time_of_day: null, status: "active", created_at: new Date().toISOString(), checkins: {}, ...data,
    } as DemoHabit;
    st.habits.push(h);
    return { data: presentHabit(h, habitToday(c)) };
  }
  if ((m = is("PUT", "habits/:id"))) {
    const h = ownHabit(m.id);
    Object.assign(h, validateHabit(c, body, h));
    return { data: presentHabit(h, habitToday(c)) };
  }
  if ((m = is("DELETE", "habits/:id"))) {
    const h = ownHabit(m.id);
    st.habits = st.habits.filter((x) => x !== h);
    return null;
  }
  if ((m = is("POST", "habits/:id/checkins"))) {
    const h = ownHabit(m.id);
    if (body?.date != null && !isDate(body.date)) c.invalid({ date: "The date field must match the format Y-m-d." });
    if (body?.set && !Number.isInteger(body?.count)) c.invalid({ count: "The count field is required." });
    const today = habitToday(c);
    const date = body?.date ?? today;
    const prev = h.checkins[date] ?? 0;
    const count = Math.max(0, body?.set ? Number(body.count) : prev + Number(body?.count ?? 1));
    if (count === 0) delete h.checkins[date];
    else h.checkins[date] = count;
    return { data: presentHabit(h, today) };
  }
  if ((m = is("DELETE", "habits/:id/checkins/:date"))) {
    const h = ownHabit(m.id);
    if (!isDate(m.date)) c.invalid({ date: "The date field must match the format Y-m-d." });
    delete h.checkins[m.date];
    return { data: presentHabit(h, habitToday(c)) };
  }
  return undefined;
}

// ---------------------------------------------------------------- sample plan for the Pro demo account

/** A lived-in sample week (labelled as demo data by the demo bar) so the planner and streaks have something to show. */
export function seedPlannerSample(st: PlannerStore, userId: number, nid: () => number, r: () => number) {
  const t = localToday();
  const start = addDays(t, -21);
  st.blocks ??= [];
  st.blockStatus ??= {};
  st.habits ??= [];
  const created = new Date(toUtc(start)).toISOString();
  const add = (b: Partial<DemoBlock>) => {
    const blk: DemoBlock = {
      id: nid(), userId, title: "", type: "study", start_date: start, start_time: "16:00", end_time: "17:00", subject_id: null, topic_id: null,
      description: null, color: null, repeat: "none", repeat_days: [], repeat_until: null, reminder_minutes: null, skip_dates: [], created_at: created, ...b,
    };
    st.blocks!.push(blk);
    return blk;
  };
  const daily = [
    add({ title: "Fajr and quiet revision", type: "prayer", start_time: "05:15", end_time: "05:45", color: "teal", repeat: "daily", description: "Prayer, then 15 minutes with yesterday's mistakes." }),
    add({ title: "College", type: "class", start_time: "08:00", end_time: "13:30", color: "gray", repeat: "weekdays" }),
    add({ title: "Physics practice", type: "practice", start_time: "16:00", end_time: "17:00", subject_id: 2, topic_id: 21, color: "blue", repeat: "weekdays", reminder_minutes: 10, description: "20 MCQs on current electricity, then read every explanation I got wrong." }),
    add({ title: "Tea break", type: "break", start_time: "17:00", end_time: "17:15", color: "yellow", repeat: "weekdays" }),
    add({ title: "Chemistry revision", type: "revision", start_time: "17:15", end_time: "18:00", subject_id: 3, color: "orange", repeat: "custom", repeat_days: [1, 3, 5], description: "Formula sheet, then flashcards." }),
  ];
  add({ title: "Grand test (timed)", type: "test", start_time: "10:00", end_time: "12:00", color: "purple", repeat: "custom", repeat_days: [6], description: "Full paper in one sitting, phone in another room." });
  for (let d = start; d < t; d = addDays(d, 1)) {
    for (const b of daily) {
      if (!occursOn(b, d)) continue;
      const x = r();
      if (x < 0.72) st.blockStatus[`${b.id}|${d}`] = "done";
      else if (x < 0.82) st.blockStatus[`${b.id}|${d}`] = "skipped";
    }
  }
  const habit = (h: Partial<DemoHabit>, rate: number) => {
    const hb: DemoHabit = {
      id: nid(), userId, name: "", icon: null, color: null, frequency: "daily", days: [], times_per_week: null, target_count: 1, unit: null,
      time_of_day: null, status: "active", created_at: new Date(toUtc(addDays(t, -40))).toISOString(), checkins: {}, ...h,
    };
    for (let d = addDays(t, -40); d < t; d = addDays(d, 1)) {
      if (hb.frequency === "days" && !hb.days.includes(dow(d))) continue;
      if (r() < rate + (diffDays(d, t) <= 6 ? 0.3 : 0)) hb.checkins[d] = hb.target_count;
    }
    st.habits!.push(hb);
  };
  habit({ name: "Solve 20 MCQs", icon: "pencil", color: "blue", target_count: 20, unit: "MCQs", time_of_day: "16:00" }, 0.7);
  habit({ name: "Fajr", icon: "sunrise", color: "teal", time_of_day: "05:15" }, 0.8);
  habit({ name: "Revise formulas", icon: "book", color: "orange", frequency: "days", days: [1, 3, 5] }, 0.65);
  habit({ name: "Sleep by 11", icon: "moon", color: "purple", time_of_day: "23:00" }, 0.55);
}
