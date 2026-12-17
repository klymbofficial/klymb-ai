import "server-only";
import { challengeDuration, CLAUDE_TOTAL_DAYS } from "@/data/challenge-settings";
import { MODULES } from "@/data/system-design/course-app";
import { allTracks } from "@/data/tracks";
import { getAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/db/client";
import { daysSince, standingByActivity, type LearnerRow, type Standing } from "@/lib/learner-standing";
import { SD_COURSE } from "@/lib/sd-offer";
import { paceOf } from "@/lib/sd-pace";
import { SUBSCRIPTION, SUBSCRIPTION_NAME } from "@/lib/subscription";
import { timeZoneOf } from "@/lib/timezone";

/**
 * Every enrolled learner in every course, one row per person per course, for
 * Admin › Learners & progress and the person page. A 30-day track or the
 * Claude bootcamp is a course.learners seat; System Design and Data Analyst
 * are course.enrollments seats. Revoked seats are left out.
 */

const SD_LESSONS = MODULES.flatMap((m) => m.lessons).length;
const DA_COURSE = "data-analyst";
const DA_MODULES = 16;

export const COURSE_NAMES: Record<string, string> = {
  [SD_COURSE]: "System Design",
  [DA_COURSE]: "Data Analyst",
  [SUBSCRIPTION]: `${SUBSCRIPTION_NAME} subscription`,
  ...Object.fromEntries(allTracks.map((t) => [t.slug, t.kind === "challenge" && t.slug === "claude" ? "Claude bootcamp" : t.name])),
};
const courseName = (c: string) => COURSE_NAMES[c] ?? c;
const trackDays = (slug: string) => (allTracks.find((t) => t.slug === slug)?.kind === "challenge" ? challengeDuration(slug) : 30);

const iso = (v: string | Date | null | undefined) => (v ? new Date(v).toISOString() : null);
const latest = (...at: (string | null | undefined)[]) => at.filter((a): a is string => !!a).sort().at(-1) ?? null;
const shortDay = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

function sourceOf(source: string | null, method: string | null) {
  if (source === "grant") return "Granted";
  if (method === "manual") return "Added by hand";
  return source === "payment" ? "Paid" : "Free seat";
}

/** All of them, or one person's when `email` is given. Empty when not an admin or no database. */
export async function getLearnerRows(email?: string): Promise<LearnerRow[]> {
  if (!(await getAdmin())) return [];
  const sql = db();
  if (!sql) return [];
  const only = email?.trim().toLowerCase() || null;

  const [seats, subs, enrolled, names, paid] = await Promise.all([
    sql.rows<{ id: string; name: string; email: string; phone: string | null; track: string; status: string; created_at: string }>`
      select id, name, lower(email) as email, phone, track, status, created_at from course.learners
       where ${only}::text is null or lower(email) = ${only}
    `,
    sql.rows<{ learner_id: string; n: number; day: number; last: string }>`
      select s.learner_id, count(*)::int as n, max(s.day)::int as day, max(s.submitted_at) as last
        from course.day_submissions s join course.learners l on l.id = s.learner_id
       where (${only}::text is null or lower(l.email) = ${only})
         and (l.track <> 'claude' or s.day <= ${CLAUDE_TOTAL_DAYS})
       group by s.learner_id
    `,
    sql.rows<{ id: string; email: string; course: string; status: string; source: string; created_at: string; timezone: string | null; coupon: string | null; method: string | null }>`
      select e.id, e.email, e.course, e.status, e.source, e.created_at, e.timezone, p.coupon_code as coupon, p.method
        from course.enrollments e left join course.payments p on p.id = e.payment_id
       where e.status <> 'revoked' and (${only}::text is null or e.email = ${only})
    `,
    sql.rows<{ email: string; name: string; phone: string | null }>`
      select email, name, phone from course.sd_preregistrations where ${only}::text is null or email = ${only}
      union all
      select email, name, phone from course.course_registrations where ${only}::text is null or email = ${only}
    `,
    // What a track seat was bought with, if it was bought.
    sql.rows<{ email: string; track: string; coupon: string | null; method: string | null }>`
      select lower(email) as email, track, coupon_code as coupon, method from course.payments
       where status in ('paid', 'refunded') and hidden_at is null and (${only}::text is null or lower(email) = ${only})
       order by created_at
    `,
  ]);
  const failed = seats.error ?? subs.error ?? enrolled.error;
  if (failed) throw new Error(`learner list failed: ${failed.message}`);

  const sdEmails = (enrolled.data ?? []).filter((e) => e.course === SD_COURSE).map((e) => e.email);
  const daEmails = (enrolled.data ?? []).filter((e) => e.course === DA_COURSE).map((e) => e.email);
  const [passes, finals, sdSeen, da] = await Promise.all([
    sdEmails.length ? sql.rows<{ email: string; lesson: string; at: string }>`
      select email, lesson, passed_at as at from course.lesson_checks
       where course = ${SD_COURSE} and passed_at is not null and email = any(${sdEmails})
    ` : { data: [] },
    sdEmails.length ? sql.rows<{ email: string; attempt: number; score: number; at: string }>`
      select email, attempt, score, taken_at as at from course.final_attempts where course = ${SD_COURSE} and email = any(${sdEmails})
    ` : { data: [] },
    sdEmails.length ? sql.rows<{ email: string; last: string }>`
      select email, max(created_at) as last from course.sd_events
       where email = any(${sdEmails}) and event <> 'offer'
       group by email
    ` : { data: [] },
    daEmails.length ? sql.rows<{ email: string; done: number; last: string | null }>`
      select email, (count(*) filter (where done_at is not null))::int as done, max(updated_at) as last
        from course.course_progress where course = ${DA_COURSE} and email = any(${daEmails})
       group by email
    ` : { data: [] },
  ]);

  const who = new Map<string, { name: string; phone: string | null }>();
  for (const n of names.data ?? []) if (!who.has(n.email)) who.set(n.email, { name: n.name, phone: n.phone });
  const subsOf = new Map((subs.data ?? []).map((s) => [s.learner_id, s]));
  const boughtTrack = new Map((paid.data ?? []).map((p) => [`${p.email}|${p.track}`, p]));
  const seenOf = new Map((sdSeen.data ?? []).map((s) => [s.email, iso(s.last)]));
  const daOf = new Map((da.data ?? []).map((d) => [d.email, d]));
  const now = Date.now();
  const rows: LearnerRow[] = [];

  for (const l of seats.data ?? []) {
    const s = subsOf.get(l.id);
    const total = trackDays(l.track);
    const bought = boughtTrack.get(`${l.email}|${l.track}`);
    const lastActive = iso(s?.last);
    const standing = standingByActivity({ done: s?.n ?? 0, total, lastActive, status: l.status }, now);
    if (!who.has(l.email)) who.set(l.email, { name: l.name, phone: l.phone });
    rows.push({
      key: `learner:${l.id}`, email: l.email, name: l.name, phone: l.phone ?? who.get(l.email)?.phone ?? null, course: l.track, courseName: courseName(l.track),
      enrolledAt: iso(l.created_at)!, source: bought ? sourceOf("payment", bought.method) : "Free seat", coupon: bought?.coupon ?? null,
      done: s?.n ?? 0, total, day: s?.day ?? null, unit: "days", standing,
      note: l.status !== "active" && l.status !== "completed" ? l.status : null,
      lastActive, status: l.status, learnerId: l.id,
    });
  }

  for (const e of enrolled.data ?? []) {
    const base = {
      key: `enrollment:${e.id}`, email: e.email, name: who.get(e.email)?.name ?? null, phone: who.get(e.email)?.phone ?? null,
      course: e.course, courseName: courseName(e.course), enrolledAt: iso(e.created_at)!,
      source: sourceOf(e.source, e.method), coupon: e.coupon, status: e.status, learnerId: null,
    };
    if (e.course === SD_COURSE) {
      const mine = (passes.data ?? []).filter((p) => p.email === e.email).map((p) => ({ lesson: p.lesson, at: iso(p.at)! }));
      const tries = (finals.data ?? []).filter((f) => f.email === e.email).map((f) => ({ ...f, at: iso(f.at)! }));
      const pace = paceOf({ passes: mine, finals: tries, refundable: e.source === "payment" && e.status === "active", timeZone: timeZoneOf(e.timezone) ?? undefined }, now);
      const lastActive = latest(seenOf.get(e.email), ...mine.map((p) => p.at), ...tries.map((t) => t.at));
      let standing: Standing;
      let note: string | null = null;
      if (pace.state === "finished" || pace.refund === "earned") standing = "finished";
      else if (!mine.length) standing = "not-started";
      else if ((daysSince(lastActive, now) ?? Infinity) > 7) standing = "stopped";
      else if (pace.missedOn) { standing = "behind"; note = `missed ${shortDay(pace.missedOn)}`; }
      else standing = "on-track";
      if (pace.finalBest !== null) note = `final ${pace.finalBest}%${note ? ` · ${note}` : ""}`;
      if (e.status === "refunded") note = `refunded${note ? ` · ${note}` : ""}`;
      rows.push({ ...base, done: pace.passed.length, total: SD_LESSONS, day: pace.day, unit: "lessons", standing, note, lastActive });
    } else if (e.course === SUBSCRIPTION) {
      // A pass to every course, not a course of its own: nothing to count, so no progress bar.
      rows.push({ ...base, done: 0, total: 0, day: null, unit: "courses", standing: "on-track", note: e.status === "refunded" ? "refunded" : "pass to every course", lastActive: null });
    } else {
      const d = daOf.get(e.email);
      const lastActive = iso(d?.last);
      const done = d?.done ?? 0;
      rows.push({
        ...base, done, total: DA_MODULES, day: null, unit: "modules",
        standing: standingByActivity({ done, total: DA_MODULES, lastActive }, now),
        note: e.status === "refunded" ? "refunded" : null, lastActive,
      });
    }
  }
  return rows;
}

export interface PersonPayment {
  id: string; created_at: string; track: string; amount: number; currency: string; status: string;
  coupon: string | null; method: string | null; hidden: boolean;
}

/** One person: every course they're in, their payments, and their latest System Design browser for the activity trail. */
export async function getPerson(email: string) {
  const e = email.trim().toLowerCase();
  if (!e || !(await getAdmin())) return null;
  const sql = db();
  if (!sql) return null;
  const [rows, payments, anon] = await Promise.all([
    getLearnerRows(e),
    sql.rows<PersonPayment>`
      select id, created_at, track, amount, currency, status, coupon_code as coupon, method, hidden_at is not null as hidden
        from course.payments where lower(email) = ${e} and status in ('paid', 'refunded', 'failed')
       order by created_at desc
    `,
    sql.rows<{ anon_id: string }>`
      select anon_id from course.sd_events where email = ${e} order by created_at desc limit 1
    `,
  ]);
  return { email: e, rows, payments: payments.data ?? [], anon: anon.data?.[0]?.anon_id ?? null };
}
