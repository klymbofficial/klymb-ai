/**
 * Where each day's video was left, kept in this browser, as System Design keeps
 * its own. Read only once the app is on screen, never while the server renders.
 */
export interface Spot { t: number; d: number }

const key = (course: string, email: string) => `${course}-spots:${email}`;

function readAll(course: string, email: string): Record<string, Spot> {
  try {
    const v = JSON.parse(localStorage.getItem(key(course, email)) ?? "null");
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

export function readSpot(course: string, email: string, day: string): Spot | null {
  const s = readAll(course, email)[day];
  return s && s.t > 0 && s.d > 0 ? s : null;
}

/** Null once the video has been watched to the end: the next time starts at the beginning. */
export function saveSpot(course: string, email: string, day: string, spot: Spot | null) {
  const all = readAll(course, email);
  if (spot) all[day] = spot; else delete all[day];
  try { localStorage.setItem(key(course, email), JSON.stringify(all)); } catch { /* private mode: nothing kept */ }
}

/** Where a day's video is kept: the day itself for its first (or only) video, the day and file for any other. */
export function partKey(day: string, part: number, file: string) {
  // VibeKart setup used to be Part B. The bare Day 0 key belongs to the old intro.
  const wasSetup = day === "day-00" && file === "day-00-b.mp4";
  return part === 0 && !wasSetup ? day : `${day}#${file}`;
}
