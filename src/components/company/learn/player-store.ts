import type { CourseState } from "@/lib/course-app";

/** What the company workspace's players keep in this browser: the settings are shared by every course. */
const KEY = "klymb.org-player.v1";
export const SETTINGS = ["speed", "subs", "subLang", "subSize", "audio", "volume", "muted"] as const;

export interface SavedPlayer {
  settings?: Partial<Pick<CourseState, (typeof SETTINGS)[number]>>;
  notes?: CourseState["notes"];
  qcDone?: string[];
  /** Lessons whose video was watched to the end (or most of the way). */
  watched?: string[];
  /** Where each lesson's video was left, in seconds. */
  at?: Record<string, number>;
}

export const readPlayer = (): SavedPlayer => {
  try { const v = JSON.parse(window.localStorage.getItem(KEY) ?? "null"); return v && typeof v === "object" ? v : {}; } catch { return {}; }
};
export const writePlayer = (v: SavedPlayer) => { try { window.localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode: nothing kept */ } };
export const saveSettings = (settings: SavedPlayer["settings"]) => { const saved = readPlayer(); writePlayer({ ...saved, settings: { ...saved.settings, ...settings } }); };
