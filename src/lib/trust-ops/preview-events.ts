/**
 * What a client does on their private course preview link (user, 17 Dec):
 * the rules for one event, shared by the browser that sends it and the
 * server that keeps it. Pure and tiny: no course data, so the browser never
 * loads the answer keys.
 *
 *   page     a page opened                        path
 *   time     active seconds on a page             path, { seconds }
 *   video    how far a module video was watched   path, { module, reached: 0 | 25 | 50 | 75 | 100 }
 *   attempt  a check, lab or the final scored     path, { percent, passed } (recorded by the server)
 *
 * Paths are inside the link ("/modules/1"), never with its code.
 */

/** One browser and one sitting in it: "<visitor>.<visit>", 16 hex characters each. */
export const VISIT_COOKIE = "klymb_preview_visit";
/** A new sitting after this long with nothing happening. */
export const VISIT_GAP_MS = 30 * 60 * 1000;

export type PreviewEventKind = "page" | "time" | "video" | "attempt";
export interface PreviewEvent { kind: PreviewEventKind; path: string; detail: Record<string, number | boolean> }

const PATH = /^\/(?:modules\/[1-8](?:\/lessons\/(?:\d-\d{1,2}|summary))?|labs\/(?:\d{1,2}-\d{1,2}|check-[1-8]|final))?$/;
const ID = /^[a-f0-9]{16}$/;
const REACHED = new Set([0, 25, 50, 75, 100]);

/** A page of the course inside the link, as a path ("/", "/modules/3/lessons/3-2", "/labs/final"). */
export const isPreviewPath = (p: unknown): p is string => typeof p === "string" && PATH.test(p);

/** The path inside the link for a full pathname, or null: "/course-preview/<code>/modules/1" → "/modules/1". */
export function pathInLink(pathname: string): string | null {
  const m = /^\/course-preview\/[^/]+(\/.*)?$/.exec(pathname);
  if (!m) return null;
  const p = (m[1] ?? "/").replace(/\/+$/, "") || "/";
  return isPreviewPath(p) ? p : null;
}

/** The cookie's two ids, or null when it isn't one of ours. */
export function readVisit(value: string | undefined | null): { visitor: string; visit: string } | null {
  const [visitor, visit] = (value ?? "").split(".");
  return visitor && visit && ID.test(visitor) && ID.test(visit) ? { visitor, visit } : null;
}

/** One event the browser sent, checked; anything odd is dropped. The browser can't send attempts. */
export function cleanPreviewEvent(raw: unknown): PreviewEvent | null {
  if (!raw || typeof raw !== "object") return null;
  const e = raw as Record<string, unknown>;
  if (!isPreviewPath(e.path)) return null;
  const d = (e.detail && typeof e.detail === "object" ? e.detail : {}) as Record<string, unknown>;
  if (e.kind === "page") return { kind: "page", path: e.path, detail: {} };
  if (e.kind === "time") {
    const s = Number(d.seconds);
    return Number.isInteger(s) && s >= 1 && s <= 4 * 3600 ? { kind: "time", path: e.path, detail: { seconds: s } } : null;
  }
  if (e.kind === "video") {
    const mod = Number(d.module);
    const reached = Number(d.reached);
    if (!Number.isInteger(mod) || mod < 1 || mod > 8 || !REACHED.has(reached)) return null;
    return e.path === `/modules/${mod}` ? { kind: "video", path: e.path, detail: { module: mod, reached } } : null;
  }
  return null;
}
