import "server-only";
import type { CompanyMember } from "@/lib/company/access";
import { loadCompanyPeople } from "@/lib/company/people-data";
import { loadProgress } from "@/lib/company/progress-data";
import {
  journeyOf, lastWeeks, SEND_KIND_LABEL, sendWords, sortTimeline,
  type Journey, type LastSend, type TimelineEvent,
} from "@/lib/company/journey";
import { MODULES } from "@/data/system-design/course-app";
import type { Db } from "@/lib/db/client";
import { SD_COURSE } from "@/lib/sd-offer";

/**
 * The reads behind Insights, the Team page's status column, the CSV and the
 * Monday email (0119). For company admins only: every caller checks isAdmin
 * first, and the company id always comes from the signed-in admin.
 *
 * Course activity is only read for people the company assigned the course
 * to (loadProgress keeps someone's own paid course private), so nobody's own
 * learning shows up here.
 */

interface SendAgg { email: string; sends: number; ever_sent: boolean; auto: number; last: LastSend | null }
interface LinkAgg { email: string; setup_at: string | null; expired: boolean }
interface DayAgg { email: string; first_seen: string; last_seen: string; days: number; signins: number }

/** "Lesson 3: Why do applications slow down?" for the id "0-2"; the id itself when it isn't in the outline. */
export function lessonName(id: string): string {
  const [m, l] = id.split("-").map(Number);
  const title = MODULES[m]?.lessons[l]?.[0];
  if (!title) return `lesson ${id}`;
  const no = MODULES.slice(0, m).reduce((n, x) => n + x.lessons.length, 0) + l + 1;
  return `Lesson ${no}: ${title}`;
}

export interface CompanyJourneys {
  companyName: string;
  seatCount: number;
  autoReminders: boolean;
  weeklySummary: boolean;
  people: Journey[];
  teams: { id: string; name: string }[];
  /** Everyone who is an admin of the company. */
  adminEmails: string[];
}

/** Everyone active in the company, with where they stand. Null when something can't be read. */
export async function loadJourneys(sql: Db, admin: CompanyMember, now = new Date()): Promise<CompanyJourneys | null> {
  const companyId = admin.companyId;
  const [people, progress, sends, links, days, settings] = await Promise.all([
    loadCompanyPeople(sql, companyId),
    loadProgress(sql, admin),
    sql.rows<SendAgg>`
      select email, count(*)::int as sends, bool_or(outcome = 'sent') as ever_sent,
             count(*) filter (where kind = 'auto_reminder')::int as auto,
             (array_agg(json_build_object('kind', kind, 'at', sent_at, 'outcome', outcome, 'delivery', delivery) order by sent_at desc))[1] as last
        from course.company_invite_sends
       where company_id = ${companyId}::uuid
       group by email
    `,
    // Set up: their setup link was used, or, for people from before 0112/0119,
    // they have a password (only someone signed in, or holding the link, can set one).
    sql.rows<LinkAgg>`
      select m.email,
             coalesce(max(k.used_at), (select pw.updated_at from course.company_passwords pw where pw.email = m.email)) as setup_at,
             (array_agg(k.used_at is null and k.expires_at < now() order by k.created_at desc))[1] as expired
        from course.company_members m
        left join course.company_setup_links k on k.company_id = m.company_id and k.email = m.email
       where m.company_id = ${companyId}::uuid and m.removed_at is null
       group by m.email
    `,
    sql.rows<DayAgg>`
      select email, min(first_at) as first_seen, max(last_at) as last_seen, count(*)::int as days, sum(signins)::int as signins
        from course.company_member_days
       where company_id = ${companyId}::uuid
       group by email
    `,
    sql.row<{ auto_invite_reminders: boolean; weekly_summary: boolean }>`
      select auto_invite_reminders, weekly_summary from course.companies where id = ${companyId}::uuid
    `,
  ]);
  if (!people || progress.status !== "ok" || sends.error || links.error || days.error || settings.error || !settings.data) return null;

  const byEmail = <T extends { email: string }>(rows: T[] | null) => new Map((rows ?? []).map((r) => [r.email, r]));
  const s = byEmail(sends.data), l = byEmail(links.data), d = byEmail(days.data);
  const p = new Map(progress.rows.map((r) => [r.email, r]));
  const iso = (v: string | Date | null | undefined) => (v ? new Date(v).toISOString() : null);

  return {
    companyName: people.name,
    seatCount: people.seatCount,
    autoReminders: settings.data.auto_invite_reminders,
    weeklySummary: settings.data.weekly_summary,
    teams: people.teams.map((t) => ({ id: t.id, name: t.name })),
    adminEmails: people.active.filter((m) => m.roles.includes("admin")).map((m) => m.email),
    people: people.active.map((m) => {
      const send = s.get(m.email), link = l.get(m.email), day = d.get(m.email), course = p.get(m.email);
      // Only the company's own assignment counts; their own paid course stays theirs.
      const assigned = !!course?.assigned;
      return journeyOf({
        email: m.email,
        name: m.name,
        teamId: m.team_id,
        teamName: m.team_name,
        addedAt: iso(m.added_at)!,
        sends: send?.sends ?? 0,
        everSent: !!send?.ever_sent,
        autoReminders: send?.auto ?? 0,
        lastSend: send?.last ? { ...send.last, at: iso(send.last.at)! } : null,
        setupAt: iso(link?.setup_at),
        linkExpired: !!link?.expired,
        firstSeen: iso(day?.first_seen),
        lastSeen: iso(day?.last_seen),
        activeDays: day?.days ?? 0,
        signins: day?.signins ?? 0,
        assigned,
        lessonsPassed: assigned ? course!.lessonsPassed : 0,
        totalLessons: assigned ? progress.totalLessons : 0,
        finalBest: assigned ? course!.finalBest : null,
        courseActive: assigned ? iso(course!.lastActive) : null,
      }, now);
    }),
  };
}

export interface WeekCount { week: string; active: number }

/**
 * How many people were active in each of the last `weeks` weeks (India time,
 * Monday to Sunday): on the workspace, or in a course the company assigned.
 * Only people still in the company are counted.
 */
export async function loadWeeklyActive(sql: Db, companyId: string, now = new Date(), weeks = 8): Promise<WeekCount[] | null> {
  const mondays = lastWeeks(now, weeks);
  const { data, error } = await sql.rows<{ week: string; active: number }>`
    with ppl as (
      select email from course.company_members where company_id = ${companyId}::uuid and removed_at is null
    ), seen as (
      select date_trunc('week', d.day)::date as week, d.email
        from course.company_member_days d join ppl using (email)
       where d.company_id = ${companyId}::uuid and d.day >= ${mondays[0]}::date
      union
      select date_trunc('week', (c.updated_at at time zone 'Asia/Kolkata'))::date, c.email
        from course.lesson_checks c join ppl using (email)
       where c.course = ${SD_COURSE} and c.updated_at >= ${mondays[0]}::date
         and exists (select 1 from course.company_assignment_recipients r
                      where r.company_id = ${companyId}::uuid and r.email = c.email and r.course = c.course and r.revoked_at is null)
    )
    select week::text as week, count(distinct email)::int as active from seen group by week
  `;
  if (error) return null;
  const map = new Map((data ?? []).map((r) => [r.week.slice(0, 10), r.active]));
  return mondays.map((week) => ({ week, active: map.get(week) ?? 0 }));
}

/** One person's history in this company, newest first. Undefined when they aren't an active member; null on error. */
export async function loadTimeline(sql: Db, companyId: string, email: string): Promise<TimelineEvent[] | null | undefined> {
  const member = await sql.row<{ added_at: string }>`
    select added_at from course.company_members where company_id = ${companyId}::uuid and email = ${email} and removed_at is null
  `;
  if (member.error) return null;
  if (!member.data) return undefined;

  const [sends, links, days, lessons, finals] = await Promise.all([
    sql.rows<{ kind: LastSend["kind"]; sent_at: string; outcome: LastSend["outcome"]; delivery: LastSend["delivery"]; delivery_at: string | null }>`
      select kind, sent_at, outcome, delivery, delivery_at from course.company_invite_sends
       where company_id = ${companyId}::uuid and email = ${email} order by sent_at desc limit 50
    `,
    sql.rows<{ used_at: string }>`
      select used_at from course.company_setup_links
       where company_id = ${companyId}::uuid and email = ${email} and used_at is not null
    `,
    sql.row<{ first_at: string | null; last_at: string | null; days: number; signins: number }>`
      select min(first_at) as first_at, max(last_at) as last_at, count(*)::int as days, coalesce(sum(signins), 0)::int as signins
        from course.company_member_days where company_id = ${companyId}::uuid and email = ${email}
    `,
    // Course records only when the company assigned the course.
    sql.rows<{ lesson: string; passed_at: string; best_score: number }>`
      select c.lesson, c.passed_at, c.best_score from course.lesson_checks c
       where c.email = ${email} and c.course = ${SD_COURSE} and c.passed_at is not null
         and exists (select 1 from course.company_assignment_recipients r
                      where r.company_id = ${companyId}::uuid and r.email = c.email and r.course = c.course and r.revoked_at is null)
       order by c.passed_at desc limit 100
    `,
    sql.rows<{ score: number; taken_at: string }>`
      select f.score, f.taken_at from course.final_attempts f
       where f.email = ${email} and f.course = ${SD_COURSE}
         and exists (select 1 from course.company_assignment_recipients r
                      where r.company_id = ${companyId}::uuid and r.email = f.email and r.course = f.course and r.revoked_at is null)
    `,
  ]);
  if (sends.error || links.error || days.error || lessons.error) return null;

  const iso = (v: string | Date) => new Date(v).toISOString();
  const events: TimelineEvent[] = [{ at: iso(member.data.added_at), title: "Added to the company", tone: "grey" }];
  for (const s of sends.data ?? []) {
    const words = sendWords(s);
    events.push({ at: iso(s.sent_at), title: SEND_KIND_LABEL[s.kind], detail: words[0].toUpperCase() + words.slice(1), tone: s.outcome === "sent" && !s.delivery ? "grey" : s.delivery === "delivered" ? "green" : "red" });
  }
  for (const k of links.data ?? []) events.push({ at: iso(k.used_at), title: "Set up their account", tone: "blue" });
  const d = days.data;
  if (d?.first_at) {
    events.push({ at: iso(d.first_at), title: "First time on the workspace", tone: "blue" });
    if (d.last_at && d.days > 1) events.push({ at: iso(d.last_at), title: "Last seen", detail: `Active on ${d.days} days · ${d.signins} sign-in${d.signins === 1 ? "" : "s"} in all`, tone: "grey" });
  }
  for (const c of lessons.data ?? []) events.push({ at: iso(c.passed_at), title: `Passed ${lessonName(c.lesson).replace(/^Lesson/, "lesson")}`, detail: `Best score ${c.best_score}%`, tone: "green" });
  // The final's table can arrive after the code: without it there is simply nothing to show.
  for (const f of finals.data ?? []) events.push({ at: iso(f.taken_at), title: "Took the final assessment", detail: `Score ${f.score}%`, tone: "blue" });
  return sortTimeline(events);
}

export interface CompanyActivityLine {
  id: string;
  people: number;
  joined: number;
  activeWeek: number;
  emailProblems: number;
  lastActive: string | null;
  /** Whole days since anyone was last active; null when nobody ever was. */
  daysQuiet: number | null;
}

/**
 * For Klymb's own admin: each company's sign-ups and activity in one query,
 * so a quiet account is easy to spot. Counts only, no names.
 */
export async function loadCompaniesActivity(sql: Db, now = new Date()): Promise<Map<string, CompanyActivityLine> | null> {
  const weekAgo = new Date(now.getTime() - 7 * 86400000).toISOString();
  const { data, error } = await sql.rows<CompanyActivityLine & { last_active: string | null; active_week: number; email_problems: number }>`
    with m as (
      select m.company_id, m.email,
             (select max(d.last_at) from course.company_member_days d where d.company_id = m.company_id and d.email = m.email) as seen_at,
             (exists (select 1 from course.company_setup_links k where k.company_id = m.company_id and k.email = m.email and k.used_at is not null)
              or exists (select 1 from course.company_passwords pw where pw.email = m.email)) as set_up,
             -- Course activity counts only where the company assigned the course, as on Insights.
             (select max(c.updated_at) from course.lesson_checks c
               where c.email = m.email and c.course = ${SD_COURSE}
                 and exists (select 1 from course.company_assignment_recipients r
                              where r.company_id = m.company_id and r.email = m.email and r.course = c.course and r.revoked_at is null)) as course_at,
             (select s.outcome = 'skipped' or s.outcome = 'failed' or s.delivery in ('bounced', 'complained')
                from course.company_invite_sends s where s.company_id = m.company_id and s.email = m.email order by s.sent_at desc limit 1) as bad_email
        from course.company_members m
       where m.removed_at is null
    )
    select c.id,
           count(m.email)::int as people,
           count(m.email) filter (where m.seen_at is not null or m.set_up or m.course_at is not null)::int as joined,
           count(m.email) filter (where greatest(m.seen_at, m.course_at) >= ${weekAgo}::timestamptz)::int as active_week,
           count(m.email) filter (where m.bad_email and m.seen_at is null and not m.set_up and m.course_at is null)::int as email_problems,
           max(greatest(m.seen_at, m.course_at)) as last_active
      from course.companies c
      left join m on m.company_id = c.id
     group by c.id
  `;
  if (error) return null;
  return new Map((data ?? []).map((r) => [r.id, {
    id: r.id, people: r.people, joined: r.joined, activeWeek: r.active_week, emailProblems: r.email_problems,
    lastActive: r.last_active ? new Date(r.last_active).toISOString() : null,
    daysQuiet: r.last_active ? Math.max(0, Math.floor((now.getTime() - new Date(r.last_active).getTime()) / 86400000)) : null,
  }]));
}
