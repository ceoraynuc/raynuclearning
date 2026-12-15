"use client";

// First-run onboarding answers that the API has no field for yet (test date). Stored per user on
// this device; target tests are saved to the profile (target_universities) through the API.

export type Onboarding = { done: boolean; testDate: string | null; tests: string[]; at: string };

const key = (userId: number) => `raynuc.onboarding.${userId}`;

export function readOnboarding(userId: number): Onboarding | null {
  try {
    const raw = window.localStorage.getItem(key(userId));
    return raw ? (JSON.parse(raw) as Onboarding) : null;
  } catch {
    return null;
  }
}

export function saveOnboarding(userId: number, o: Omit<Onboarding, "at">) {
  try {
    window.localStorage.setItem(key(userId), JSON.stringify({ ...o, at: new Date().toISOString() }));
  } catch {
    /* storage unavailable: onboarding will show again next time */
  }
}

export function daysUntil(date: string | null) {
  if (!date) return null;
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(y, m - 1, d).getTime();
  const n = new Date();
  const today = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
  return Math.round((t - today) / 86_400_000);
}
