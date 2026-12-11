/**
 * One partner's link in detail, for Admin › Creators & faculty › a partner:
 * every visitor's trail through the course page, the day-by-day numbers, the
 * split by reel, device and app, and where people dropped off. Pure, so it is
 * unit-tested; the queries are in lib/partner-db.ts.
 */

/** One step a visitor took on the course page, as the page sent it. */
export interface PartnerEvent {
  anon: string;
  email: string | null;
  step: string;
  campaign: string | null;
  /** The coupon code on this step, if any. */
  coupon?: string | null;
  /** Name and phone as typed into the form so far, if any. */
  name?: string | null;
  phone?: string | null;
  inApp: boolean;
  device: string | null;
  at: string;
}

/** The page's steps in the order a buyer goes through them, with plain names. */
export const TRAIL_STEPS = [
  { key: "view", label: "Saw the page" },
  { key: "open_browser", label: "Tapped open in browser" },
  { key: "blocked", label: "Tried to buy inside the app" },
  { key: "google", label: "Clicked sign-in" },
  { key: "form_start", label: "Started filling details" },
  { key: "coupon", label: "Applied a coupon" },
  { key: "claim", label: "Submitted details" },
  { key: "order_failed", label: "Order couldn't be made" },
  { key: "rzp_open", label: "Opened payment" },
  { key: "rzp_closed", label: "Closed payment without paying" },
  { key: "rzp_failed", label: "Payment failed" },
  { key: "paid", label: "Paid" },
] as const;

const ORDER = new Map<string, number>(TRAIL_STEPS.map((s, i) => [s.key, i]));
export const stepLabel = (step: string) => TRAIL_STEPS.find((s) => s.key === step)?.label ?? step;

/** Steps that mean someone got stuck, not further along. */
const SETBACKS = new Set(["blocked", "order_failed", "rzp_closed", "rzp_failed"]);

/** Steps about how they read the page, not how far they got: kept off the trail, summed up instead. */
const isBehaviour = (step: string) => step.startsWith("scroll_") || step.startsWith("intro_") || step === "details";

export interface Trail {
  anon: string;
  email: string | null;
  device: string | null;
  inApp: boolean;
  campaign: string | null;
  /** The coupon code they applied, or else the one they came with. */
  coupon: string | null;
  /** The latest name and phone they typed into the form. */
  name: string | null;
  phone: string | null;
  firstAt: string;
  lastAt: string;
  steps: { step: string; at: string }[];
  /** The furthest step they reached, setbacks aside. */
  furthest: string;
  /** Where they stopped, if it was a setback after their furthest step. */
  stuck: string | null;
  bought: boolean;
  /** How far down the page they scrolled, 0 to 100. */
  scroll: number;
  /** How much of the free intro they watched, 0 to 100; null if they never started it. */
  intro: number | null;
  /** Turned the intro's sound on. */
  sound: boolean;
  /** Different days (India) they were on the page. */
  visitDays: number;
  /** Minutes from their first step to paying, when they paid on this browser. */
  minutesToBuy: number | null;
}

const markOf = (steps: string[], prefix: string) => Math.max(0, ...steps.filter((s) => s.startsWith(prefix)).map((s) => Number(s.slice(prefix.length)) || 0));

/** Each browser's steps in time order, newest visitor first. `buyers`: emails that paid through this link. */
export function trailsOf(events: PartnerEvent[], buyers: Set<string> = new Set()): Trail[] {
  const byAnon = new Map<string, PartnerEvent[]>();
  for (const e of events) {
    const list = byAnon.get(e.anon);
    if (list) list.push(e); else byAnon.set(e.anon, [e]);
  }
  const trails: Trail[] = [];
  for (const [anon, all] of byAnon) {
    all.sort((a, b) => a.at.localeCompare(b.at));
    const marks = all.filter((e) => isBehaviour(e.step)).map((e) => e.step);
    const list = all.filter((e) => !isBehaviour(e.step));
    if (!list.length) continue;
    const email = list.findLast((e) => e.email)?.email ?? null;
    const first = list[0];
    const steps: Trail["steps"] = [];
    for (const e of list) {
      const prev = steps.at(-1);
      if (!prev || prev.step !== e.step) steps.push({ step: e.step, at: e.at });
    }
    const forward = steps.filter((s) => !SETBACKS.has(s.step));
    const furthest = forward.reduce((best, s) => ((ORDER.get(s.step) ?? -1) > (ORDER.get(best) ?? -1) ? s.step : best), forward[0]?.step ?? steps[0].step);
    const last = steps.at(-1)!;
    const bought = steps.some((s) => s.step === "paid") || (!!email && buyers.has(email));
    const paidAt = steps.find((s) => s.step === "paid")?.at;
    trails.push({
      anon, email, device: first.device, inApp: list.some((e) => e.inApp), campaign: list.find((e) => e.campaign)?.campaign ?? null,
      coupon: all.findLast((e) => e.step === "coupon" && e.coupon)?.coupon ?? all.findLast((e) => e.coupon)?.coupon ?? null,
      name: all.findLast((e) => e.name)?.name ?? null,
      phone: all.findLast((e) => e.phone)?.phone ?? null,
      firstAt: first.at, lastAt: last.at, steps, furthest: bought ? "paid" : furthest,
      stuck: !bought && SETBACKS.has(last.step) ? last.step : null, bought,
      scroll: markOf(marks, "scroll_"),
      intro: marks.includes("intro_play") || marks.some((m) => /^intro_\d/.test(m)) ? markOf(marks, "intro_") : null,
      sound: marks.includes("intro_sound"),
      visitDays: new Set(all.map((e) => dayOfIST(e.at))).size,
      minutesToBuy: paidAt ? Math.max(0, Math.round((Date.parse(paidAt) - Date.parse(first.at)) / 60000)) : null,
    });
  }
  return trails.sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

/** How many browsers reached each step, in page order; steps nobody reached are left out. */
export function stepCounts(trails: Trail[]) {
  return TRAIL_STEPS.map((s) => ({
    ...s,
    n: trails.filter((t) => (s.key === "paid" ? t.bought : t.steps.some((x) => x.step === s.key))).length,
  })).filter((s) => s.n > 0 || s.key === "view" || s.key === "rzp_open" || s.key === "paid");
}

export interface SplitRow { label: string; visitors: number; signIn: number; checkout: number; bought: number }

/** Visitors, sign-ins, checkouts and buyers per value of `keyOf`, biggest first. */
export function splitBy(trails: Trail[], keyOf: (t: Trail) => string): SplitRow[] {
  const rows = new Map<string, SplitRow>();
  for (const t of trails) {
    const label = keyOf(t);
    const r = rows.get(label) ?? { label, visitors: 0, signIn: 0, checkout: 0, bought: 0 };
    r.visitors += 1;
    if (t.steps.some((s) => s.step === "google")) r.signIn += 1;
    if (t.steps.some((s) => s.step === "rzp_open")) r.checkout += 1;
    if (t.bought) r.bought += 1;
    rows.set(label, r);
  }
  return [...rows.values()].sort((a, b) => b.visitors - a.visitors);
}

export const reelOf = (t: Trail) => t.campaign ?? "No tag";
export const deviceOf = (t: Trail) => (t.device === "phone" ? "Phone" : t.device === "desktop" ? "Desktop" : "Unknown");
export const appOf = (t: Trail) => (t.inApp ? "Inside Instagram / an app" : "A normal browser");

/** The calendar day in India, YYYY-MM-DD. */
export const dayOfIST = (iso: string) => new Date(new Date(iso).getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);

export interface DayRow { day: string; clicks: number; visitors: number; checkouts: number; sales: number; revenue: number }

/**
 * One row per day from the first day anything happened (or `days` back from
 * `today`, whichever is later) up to today, empty days included so a spike
 * stands out. Newest first.
 */
export function dailyOf(
  input: { clicks: { day: string; n: number }[]; trails: Trail[]; sales: { at: string; amount: number }[] },
  today: string,
  days = 60,
): DayRow[] {
  const rows = new Map<string, DayRow>();
  const row = (day: string) => {
    let r = rows.get(day);
    if (!r) { r = { day, clicks: 0, visitors: 0, checkouts: 0, sales: 0, revenue: 0 }; rows.set(day, r); }
    return r;
  };
  for (const c of input.clicks) row(c.day).clicks += c.n;
  for (const t of input.trails) {
    row(dayOfIST(t.firstAt)).visitors += 1;
    const open = t.steps.find((s) => s.step === "rzp_open");
    if (open) row(dayOfIST(open.at)).checkouts += 1;
  }
  for (const s of input.sales) { const r = row(dayOfIST(s.at)); r.sales += 1; r.revenue += s.amount; }

  const known = [...rows.keys()].sort();
  if (!known.length) return [];
  const floor = new Date(`${today}T00:00:00Z`);
  floor.setUTCDate(floor.getUTCDate() - (days - 1));
  const start = known[0] > floor.toISOString().slice(0, 10) ? known[0] : floor.toISOString().slice(0, 10);
  const out: DayRow[] = [];
  for (let d = new Date(`${today}T00:00:00Z`); d.toISOString().slice(0, 10) >= start; d.setUTCDate(d.getUTCDate() - 1)) {
    const day = d.toISOString().slice(0, 10);
    out.push(rows.get(day) ?? { day, clicks: 0, visitors: 0, checkouts: 0, sales: 0, revenue: 0 });
  }
  return out;
}

const median = (ns: number[]) => {
  if (!ns.length) return null;
  const s = [...ns].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : Math.round((s[s.length / 2 - 1] + s[s.length / 2]) / 2);
};

/** How visitors behaved: time to buy, coming back, the hours they came, the intro and how far they read. */
export function behaviourOf(trails: Trail[]) {
  const hours = Array.from({ length: 24 }, () => 0);
  for (const t of trails) hours[new Date(Date.parse(t.firstAt) + 5.5 * 3600e3).getUTCHours()] += 1;
  const reached = (key: "scroll" | "intro", q: number) => trails.filter((t) => (t[key] ?? -1) >= q).length;
  return {
    visitors: trails.length,
    minutesToBuy: median(trails.flatMap((t) => (t.minutesToBuy === null ? [] : [t.minutesToBuy]))),
    cameBack: trails.filter((t) => t.visitDays > 1).length,
    cameBackBought: trails.filter((t) => t.visitDays > 1 && t.bought).length,
    hours,
    intro: { played: trails.filter((t) => t.intro !== null).length, sound: trails.filter((t) => t.sound).length, q: [25, 50, 75, 100].map((q) => ({ q, n: reached("intro", q) })) },
    scroll: [25, 50, 75, 100].map((q) => ({ q, n: reached("scroll", q) })),
    /** Buyers vs everyone: did watching the intro go with buying? */
    introBuyers: trails.filter((t) => t.bought && t.intro !== null).length,
  };
}

/** Vercel sends a state as its ISO code; Indian ones read better as names. */
const IN_STATES: Record<string, string> = {
  AN: "Andaman & Nicobar", AP: "Andhra Pradesh", AR: "Arunachal Pradesh", AS: "Assam", BR: "Bihar", CH: "Chandigarh", CT: "Chhattisgarh", CG: "Chhattisgarh",
  DN: "Dadra & Nagar Haveli and Daman & Diu", DH: "Dadra & Nagar Haveli and Daman & Diu", DL: "Delhi", GA: "Goa", GJ: "Gujarat", HP: "Himachal Pradesh", HR: "Haryana",
  JH: "Jharkhand", JK: "Jammu & Kashmir", KA: "Karnataka", KL: "Kerala", LA: "Ladakh", LD: "Lakshadweep", MH: "Maharashtra", ML: "Meghalaya", MN: "Manipur",
  MP: "Madhya Pradesh", MZ: "Mizoram", NL: "Nagaland", OR: "Odisha", OD: "Odisha", PB: "Punjab", PY: "Puducherry", RJ: "Rajasthan", SK: "Sikkim", TG: "Telangana", TS: "Telangana",
  TN: "Tamil Nadu", TR: "Tripura", UP: "Uttar Pradesh", UK: "Uttarakhand", UT: "Uttarakhand", WB: "West Bengal",
};
const stateName = (region: string, country: string | null) => (country === "IN" || !country ? IN_STATES[region.toUpperCase()] ?? region : `${region}, ${country}`);

export interface ClickRow { source: string | null; device: string | null; city: string | null; region: string | null; country: string | null; repeat: boolean }

/** Link opens by where they came from, where people were, and new vs repeat, biggest first. */
export function clickSplits(rows: ClickRow[]) {
  const count = (keyOf: (r: ClickRow) => string) => {
    const m = new Map<string, { label: string; opens: number; people: number }>();
    for (const r of rows) {
      const label = keyOf(r);
      const x = m.get(label) ?? { label, opens: 0, people: 0 };
      x.opens += 1;
      if (!r.repeat) x.people += 1;
      m.set(label, x);
    }
    return [...m.values()].sort((a, b) => b.opens - a.opens);
  };
  const tracked = rows.filter((r) => r.source !== null);
  return {
    tracked: tracked.length,
    firstTime: tracked.filter((r) => !r.repeat).length,
    repeat: tracked.filter((r) => r.repeat).length,
    source: count((r) => r.source ?? "Before tracking began"),
    place: count((r) => (r.city ? [r.city, r.region ? stateName(r.region, r.country) : null].filter(Boolean).join(", ") : r.source === null ? "Before tracking began" : "Unknown")),
    state: count((r) => (r.region ? stateName(r.region, r.country) : r.source === null ? "Before tracking began" : "Unknown")),
    device: count((r) => (r.device === "phone" ? "Phone" : r.device === "desktop" ? "Desktop" : "Before tracking began")),
  };
}
