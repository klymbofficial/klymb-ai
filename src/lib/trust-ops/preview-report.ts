import { TRUST_OPS_MODULES, trustOpsLab, trustOpsModule } from "@/data/trust-ops/course";
import { lessonBySlug, readingOrder } from "@/data/trust-ops/lessons";

/**
 * One client's preview link, as Admin › Preview links shows it (user, 17
 * Dec): a summary, the course module by mod, every test they scored, and
 * each sitting as a timeline. Pure, from the link's events oldest first, so
 * the tests can check it.
 */

export interface ReportEvent {
  visitor: string; visit: string; kind: "page" | "time" | "video" | "attempt"; path: string;
  detail: Record<string, number | boolean>;
  city: string | null; region: string | null; country: string | null; device: string | null; at: string;
}

export type Step =
  | { kind: "page"; at: string; path: string; label: string; seconds: number }
  | { kind: "video"; at: string; module: number; label: string; reached: number }
  | { kind: "attempt"; at: string; path: string; label: string; percent: number; passed: boolean };

export interface Visit { id: string; visitor: string; start: string; end: string; seconds: number; place: string | null; device: string | null; steps: Step[] }
export interface ModuleRow { no: number; title: string; opened: boolean; seconds: number; lessonsOpened: number; lessons: number; video: number | null; check: TestRow | null; labsTried: number }
export interface TestRow { path: string; label: string; module: number | null; tries: number; best: number; passed: boolean; lastAt: string }
export interface PreviewReport {
  visits: Visit[]; browsers: number; firstAt: string | null; lastAt: string | null; seconds: number;
  modulesOpened: number; videosStarted: number; modules: ModuleRow[]; tests: TestRow[];
}

const LESSON = /^\/modules\/([1-8])\/lessons\/(.+)$/;
const MODULE = /^\/modules\/([1-8])$/;
const LAB = /^\/labs\/(.+)$/;

/** What a path inside the link is, in words: "Module 2 · Media Forensics II", "Lesson 3.2 · …", "Lab 1.6 · …", "Final assessment". */
export function pathLabel(path: string): string {
  if (path === "/") return "Course home";
  let m = MODULE.exec(path);
  if (m) return `Module ${m[1]} · ${trustOpsModule(Number(m[1]))?.title ?? ""}`;
  m = LESSON.exec(path);
  if (m) {
    const l = lessonBySlug(Number(m[1]), m[2]);
    return !l ? path : l.no.endsWith(".S") ? `Module ${m[1]} summary` : `Lesson ${l.no} · ${l.title}`;
  }
  m = LAB.exec(path);
  if (m) {
    const lab = trustOpsLab(m[1]);
    return !lab ? path : (lab.kind ?? "lab") === "lab" ? `Lab ${lab.no} · ${lab.title}` : lab.title;
  }
  return path;
}

/** The module a path belongs to (a lab's module too); null for the home page and the final. */
export function moduleOfPath(path: string): number | null {
  const m = MODULE.exec(path) ?? LESSON.exec(path);
  if (m) return Number(m[1]);
  const lab = LAB.exec(path);
  const l = lab ? trustOpsLab(lab[1]) : null;
  return l && l.module >= 1 ? l.module : null;
}

const COUNTRY = (() => { try { return new Intl.DisplayNames(["en"], { type: "region" }); } catch { return null; } })();
/** "Pune, MH, India", or null when Vercel didn't say. */
export function placeLabel(e: Pick<ReportEvent, "city" | "region" | "country">): string | null {
  const country = e.country ? (COUNTRY?.of(e.country) ?? e.country) : null;
  const parts = [e.city, e.region && e.region !== e.city ? e.region : null, country].filter(Boolean);
  return parts.length ? parts.join(", ") : null;
}

const num = (v: number | boolean | undefined) => (typeof v === "number" ? v : 0);

export function buildReport(events: readonly ReportEvent[]): PreviewReport {
  const visits = new Map<string, Visit>();
  const tests = new Map<string, TestRow>();
  const seconds = new Map<string, number>();
  const pagesSeen = new Set<string>();
  const video = new Map<number, number>();
  let total = 0;

  for (const e of events) {
    let v = visits.get(e.visit);
    if (!v) {
      v = { id: e.visit, visitor: e.visitor, start: e.at, end: e.at, seconds: 0, place: null, device: e.device, steps: [] };
      visits.set(e.visit, v);
    }
    v.end = e.at;
    v.place ??= placeLabel(e);
    v.device ??= e.device;

    if (e.kind === "page") {
      pagesSeen.add(e.path);
      const prev = v.steps.findLast((s) => s.kind === "page");
      // The same page twice within a few seconds is one open (a reload, or React opening it twice in development).
      if (prev?.kind === "page" && prev.path === e.path && Date.parse(e.at) - Date.parse(prev.at) < 3000) continue;
      v.steps.push({ kind: "page", at: e.at, path: e.path, label: pathLabel(e.path), seconds: 0 });
    } else if (e.kind === "time") {
      const s = num(e.detail.seconds);
      total += s;
      v.seconds += s;
      seconds.set(e.path, (seconds.get(e.path) ?? 0) + s);
      const page = v.steps.findLast((x) => x.kind === "page" && x.path === e.path);
      if (page?.kind === "page") page.seconds += s;
    } else if (e.kind === "video") {
      const mod = num(e.detail.module);
      const reached = num(e.detail.reached);
      video.set(mod, Math.max(video.get(mod) ?? 0, reached));
      const step = v.steps.find((x) => x.kind === "video" && x.module === mod);
      if (step?.kind === "video") step.reached = Math.max(step.reached, reached);
      else v.steps.push({ kind: "video", at: e.at, module: mod, label: `Module ${mod} video`, reached });
    } else if (e.kind === "attempt") {
      const percent = num(e.detail.percent);
      const passed = e.detail.passed === true;
      v.steps.push({ kind: "attempt", at: e.at, path: e.path, label: pathLabel(e.path), percent, passed });
      const t = tests.get(e.path) ?? { path: e.path, label: pathLabel(e.path), module: moduleOfPath(e.path), tries: 0, best: 0, passed: false, lastAt: e.at };
      t.tries += 1;
      t.best = Math.max(t.best, percent);
      t.passed ||= passed;
      t.lastAt = e.at;
      tests.set(e.path, t);
    }
  }

  const modules: ModuleRow[] = TRUST_OPS_MODULES.map((m) => {
    const inModule = (p: string) => moduleOfPath(p) === m.no;
    const lessons = readingOrder(m.no);
    return {
      no: m.no,
      title: m.title,
      opened: [...pagesSeen].some(inModule),
      seconds: [...seconds].filter(([p]) => inModule(p)).reduce((s, [, n]) => s + n, 0),
      lessonsOpened: [...pagesSeen].filter((p) => LESSON.exec(p)?.[1] === String(m.no)).length,
      lessons: lessons.length,
      video: video.get(m.no) ?? null,
      check: tests.get(`/labs/check-${m.no}`) ?? null,
      labsTried: [...tests.values()].filter((t) => t.module === m.no && (trustOpsLab(t.path.slice(6))?.kind ?? "lab") === "lab").length,
    };
  });

  const order = (t: TestRow) => (t.module ?? 99) * 100 + (t.path.includes("check") ? 50 : 0);
  const all = [...visits.values()];
  return {
    visits: all.reverse(),
    browsers: new Set(events.map((e) => e.visitor)).size,
    firstAt: events[0]?.at ?? null,
    lastAt: events.at(-1)?.at ?? null,
    seconds: total,
    modulesOpened: modules.filter((m) => m.opened).length,
    videosStarted: video.size,
    modules,
    tests: [...tests.values()].sort((a, b) => order(a) - order(b) || a.path.localeCompare(b.path)),
  };
}

/** "45 s", "12 min", "1 h 5 min". */
export function duration(s: number): string {
  if (s < 60) return `${s} s`;
  const m = Math.round(s / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`;
}
