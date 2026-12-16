"use client";

import type { EntryTest, EntryTestDetail, PrepProfile, PrepTarget, Subject, User } from "@/lib/api/types";

/**
 * The student's prep profile: which universities they're preparing for, in which field,
 * which subjects, and which round. It lives on the profile (`prep` in the API) with a copy
 * on this device so the app still knows it before the profile loads.
 */

const key = (userId: number) => `raynuc.prep.${userId}`;

export function readPrep(user: User | null | undefined): PrepProfile | null {
  if (!user) return null;
  if (user.prep && Array.isArray(user.prep.targets) && user.prep.targets.length) return user.prep;
  try {
    const raw = window.localStorage.getItem(key(user.id));
    const p = raw ? (JSON.parse(raw) as PrepProfile) : null;
    return p && p.targets?.length ? p : null;
  } catch {
    return null;
  }
}

export function storePrepLocally(userId: number, p: PrepProfile) {
  try {
    window.localStorage.setItem(key(userId), JSON.stringify(p));
  } catch {
    /* storage unavailable */
  }
}

export function activeTarget(p: PrepProfile | null): PrepTarget | null {
  if (!p || !p.targets.length) return null;
  return p.targets[Math.min(Math.max(p.active, 0), p.targets.length - 1)];
}

/**
 * Fields a test admits to. An admin can set these per university; until then the
 * programmes of its aggregate formulas are used, then a short general list.
 */
export function fieldsFor(test: EntryTest | EntryTestDetail | undefined | null): { name: string; subjects?: string[] }[] {
  if (!test) return [];
  if (test.fields && test.fields.length) return test.fields;
  const fromFormulas = "aggregate_formulas" in test ? test.aggregate_formulas.map((f) => f.program) : [];
  const unique = [...new Set(fromFormulas.map((p) => p.trim()).filter(Boolean))];
  if (unique.length) return unique.map((name) => ({ name, subjects: guessSubjects(name) }));
  if (/mdcat/i.test(test.slug)) return [{ name: "Medical (MBBS / BDS)", subjects: ["biology", "chemistry", "physics", "english"] }];
  return GENERAL_FIELDS;
}

const GENERAL_FIELDS = [
  { name: "Engineering", subjects: ["mathematics", "physics", "chemistry", "english"] },
  { name: "Computer Science", subjects: ["mathematics", "physics", "computer", "english", "iq"] },
  { name: "Business and Social Sciences", subjects: ["mathematics", "english", "iq"] },
  { name: "Applied Sciences", subjects: ["mathematics", "physics", "chemistry", "english"] },
  { name: "Medical / Biosciences", subjects: ["biology", "chemistry", "physics", "english"] },
];

/** A sensible first guess at the subjects for a field name. The student can change it. */
export function guessSubjects(field: string): string[] {
  const f = field.toLowerCase();
  if (/(mbbs|bds|medic|bio|pharm|nurs)/.test(f)) return ["biology", "chemistry", "physics", "english"];
  if (/(comput|software|\bcs\b|data|\bai\b|cyber)/.test(f)) return ["mathematics", "physics", "computer", "english", "iq"];
  if (/(business|bba|account|econom|social|management|law|arts)/.test(f)) return ["mathematics", "english", "iq"];
  return ["mathematics", "physics", "chemistry", "english"];
}

/** Subjects on the test's own paper, as slugs, in paper order. */
export function paperSubjects(test: EntryTestDetail | undefined | null): string[] {
  if (!test) return [];
  const fromSections = test.sections.map((s) => s.subject?.slug).filter((s): s is string => !!s);
  const list = fromSections.length ? fromSections : test.subjects.map((s) => s.slug).filter((s): s is string => !!s);
  return [...new Set(list)];
}

/**
 * Rounds (series) a student can apply in. An admin sets the names and dates per
 * university; until then the student picks a round name and enters the date themselves.
 */
export function roundsFor(test: EntryTest | EntryTestDetail | undefined | null): { name: string; test_date: string | null }[] {
  if (!test) return [];
  if (test.rounds && test.rounds.length) return test.rounds;
  if (/nust/i.test(test.slug)) return ["Series 1", "Series 2", "Series 3", "Series 4"].map((name) => ({ name, test_date: null }));
  return ["Round 1", "Round 2", "Round 3"].map((name) => ({ name, test_date: null }));
}

export type PlanWeek = {
  index: number;
  start: Date;
  end: Date;
  kind: "learn" | "revise" | "mock";
  topics: { id: number; name: string; subject: string; subjectSlug: string; questions: number }[];
};

/**
 * Splits the chosen subjects' syllabus into weeks between today and the test date.
 * Topics are spread evenly and subjects are interleaved so each week mixes them. The
 * last part is kept for revision and full papers: one week if there are 3–6 weeks,
 * two weeks for 7 or more. Under 3 weeks, every week mixes topics with a paper.
 */
export function buildSyllabusPlan(subjects: Subject[], chosen: string[], testDate: string, from = new Date()): PlanWeek[] {
  const [y, m, d] = testDate.split("-").map(Number);
  const end = new Date(y, m - 1, d);
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  if (days < 1) return [];
  const weeks = Math.max(1, Math.ceil(days / 7));
  const review = weeks >= 7 ? 2 : weeks >= 3 ? 1 : 0;
  const learnWeeks = weeks - review;

  // Interleave subjects: one topic from each subject in turn.
  const lists = chosen
    .map((slug) => subjects.find((s) => s.slug === slug))
    .filter((s): s is Subject => !!s)
    .map((s) => s.topics.filter((t) => t.questions_count > 0).map((t) => ({ id: t.id, name: t.name, subject: s.name, subjectSlug: s.slug, questions: t.questions_count })));
  const order: PlanWeek["topics"] = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (l[i]) order.push(l[i]);

  const out: PlanWeek[] = [];
  const perWeek = Math.ceil(order.length / Math.max(1, learnWeeks));
  for (let w = 0; w < weeks; w++) {
    const ws = new Date(start.getTime() + w * 7 * 86_400_000);
    const we = new Date(Math.min(end.getTime(), ws.getTime() + 6 * 86_400_000));
    const isReview = w >= learnWeeks;
    out.push({
      index: w + 1,
      start: ws,
      end: we,
      kind: isReview ? (w === weeks - 1 ? "mock" : "revise") : "learn",
      topics: isReview ? [] : order.slice(w * perWeek, (w + 1) * perWeek),
    });
  }
  return out;
}

const doneKey = (userId: number, test: string) => `raynuc.syllabus.${userId}.${test}`;
export function readDoneTopics(userId: number, test: string): number[] {
  try {
    return JSON.parse(window.localStorage.getItem(doneKey(userId, test)) || "[]") as number[];
  } catch {
    return [];
  }
}
export function saveDoneTopics(userId: number, test: string, ids: number[]) {
  try {
    window.localStorage.setItem(doneKey(userId, test), JSON.stringify(ids));
  } catch {
    /* storage unavailable */
  }
}
