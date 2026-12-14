import "server-only";
import { API_URL, DEMO } from "./client";

/**
 * Public, cacheable GET for Server Components. Never throws: returns
 * `{ data: null, error }` when the API is unreachable so pages render an
 * error state instead of failing the build.
 */
export async function serverGet<T>(
  path: string,
  revalidate = 120,
): Promise<{ data: T; error: null } | { data: null; error: string }> {
  if (DEMO) {
    // Demo events are scheduled relative to each visitor's first visit, so a statically built
    // page can't show them truthfully. The app fetches them in the browser instead.
    if (path.startsWith("/events")) return { data: [] as unknown as T, error: null };
    try {
      const { demoHandle } = await import("./demo/engine");
      const [p, qs] = path.split("?");
      const json = (await demoHandle({ method: "GET", path: p, query: Object.fromEntries(new URLSearchParams(qs ?? "")), body: undefined, token: null })) as { data: T };
      return { data: json.data, error: null };
    } catch (e) {
      return { data: null, error: (e as { status?: number }).status === 404 ? "not_found" : "unreachable" };
    }
  }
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
