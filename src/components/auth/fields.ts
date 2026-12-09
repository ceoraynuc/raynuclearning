import { ApiError } from "@/lib/api/client";

export const classLevels = ["Matric", "FSc Part 1", "FSc Part 2", "A Levels", "Other"];

/** Turns an API error into { form message, per-field messages }. */
export function parseError(e: unknown): { message: string; fields: Record<string, string> } {
  if (e instanceof ApiError) {
    const fields: Record<string, string> = {};
    for (const [k, v] of Object.entries(e.fields)) fields[k] = Array.isArray(v) ? v[0] : String(v);
    return { message: Object.keys(fields).length ? "" : e.message, fields };
  }
  return { message: "Something went wrong. Please try again.", fields: {} };
}
