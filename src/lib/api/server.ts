import "server-only";
import { API_URL } from "./client";

/**
 * Public, cacheable GET for Server Components. Never throws: returns
 * `{ data: null, error }` when the API is unreachable so pages render an
 * error state instead of failing the build.
 */
export async function serverGet<T>(
  path: string,
  revalidate = 120,
): Promise<{ data: T; error: null } | { data: null; error: string }> {
  try {
    const res = await fetch(API_URL + path, {
      headers: { Accept: "application/json" },
      next: { revalidate },
      signal: AbortSignal.timeout(6000),
    });
    if (res.status === 404) return { data: null, error: "not_found" };
    if (!res.ok) return { data: null, error: `HTTP ${res.status}` };
    const json = (await res.json()) as { data: T };
    return { data: json.data, error: null };
  } catch {
    return { data: null, error: "unreachable" };
  }
}
