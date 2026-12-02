import "server-only";
import { getSalesUser } from "@/lib/admin/auth";
import { db } from "@/lib/db/client";
import { signupsNeededToday, teamRange } from "@/lib/sales-team";

/**
 * An intern's targets for today, for their Today page: outreach against the
 * daily number an owner set, sign-ups against what the monthly target needs
 * today, and how many follow-ups they've done today.
 */
export interface MyDay {
  outreach: number;
  dailyOutreach: number | null;
  /** Leads they reached again today, after an earlier message or call. */
  followedUp: number;
  signedToday: number;
  signupsNeeded: number | null;
  /** The monthly sign-up target an owner set, and where they stand. */
  month: string;
  monthTarget: number | null;
  signedInMonth: number;
  dayOfMonth: number;
  daysInMonth: number;
}

export async function getMyDay(): Promise<MyDay | null> {
  const user = await getSalesUser();
  const sql = db();
  if (!user || !sql) return null;
  const me = user.email;
  const range = teamRange("today");
  const dayStart = range.start.toISOString();
  const monthStart = `${range.month}T00:00:00+05:30`;

  const [touches, signed, target, daily] = await Promise.all([
    sql.row<{ outreach: number; followed_up: number }>`
      select count(*)::int as outreach,
             count(distinct t.lead_id) filter (where exists (
               select 1 from course.sales_touches e
                where e.lead_id = t.lead_id and not e.inbound and e.created_at < ${dayStart}::timestamptz
             ))::int as followed_up
        from course.sales_touches t
       where t.by_email = ${me} and not t.inbound and t.created_at >= ${dayStart}::timestamptz`,
    sql.row<{ month: number; today: number }>`
      select count(*) filter (where signed_at >= ${monthStart}::timestamptz)::int as month,
             count(*) filter (where signed_at >= ${dayStart}::timestamptz)::int as today
        from course.sales_leads
       where owner_email = ${me} and stage = 'signed'
         and signed_at >= ${monthStart}::timestamptz and signed_at < ${monthStart}::timestamptz + interval '1 month'`,
    sql.row<{ signups: number }>`select signups from course.sales_rep_targets where email = ${me} and month = ${range.month}::date`,
    sql.row<{ daily_outreach: number | null }>`select daily_outreach from course.sales_reps where email = ${me}`,
  ]);
  for (const r of [touches, signed, target, daily]) {
    // Before 0107 / 0114 have run the target simply isn't shown.
    if (r.error && r.error.code !== "42P01" && r.error.code !== "42703") console.error("my day read failed:", r.error.code, r.error.message);
  }
  const monthTarget = target.data?.signups ?? null;
  const signedInMonth = signed.data?.month ?? 0;
  const signedToday = signed.data?.today ?? 0;
  return {
    outreach: touches.data?.outreach ?? 0,
    dailyOutreach: daily.data?.daily_outreach ?? null,
    followedUp: touches.data?.followed_up ?? 0,
    signedToday,
    signupsNeeded: signupsNeededToday(monthTarget, signedInMonth - signedToday, range.dayOfMonth, range.daysInMonth),
    month: range.month,
    monthTarget,
    signedInMonth,
    dayOfMonth: range.dayOfMonth,
    daysInMonth: range.daysInMonth,
  };
}

