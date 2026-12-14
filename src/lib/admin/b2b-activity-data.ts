import "server-only";
import { getAdmin } from "@/lib/admin/auth";
import type { CompanyMember } from "@/lib/company/access";
import { lessonName, loadJourneys, loadTimeline, loadWeeklyActive, type CompanyJourneys, type WeekCount } from "@/lib/company/insights-data";
import { actionWords, ONBOARDING_ACTIONS, onboardingOf, type OnboardingStep } from "@/lib/company/admin-actions";
import { atRisk, headline, type Headline, type Journey, type TimelineEvent } from "@/lib/company/journey";
import { db, type Db } from "@/lib/db/client";
import { SD_COURSE } from "@/lib/sd-offer";

/**
 * Klymb's own view of its B2B clients (user, 4 Dec 2026): for each company,
 * who signed in after their welcome email and what they have done since.
 * Klymb admins only: every function checks getAdmin and answers null.
 *
 * Built on the same journeys as the company's own Team page (journey.ts), so
 * the numbers agree. Course activity is read only where the company assigned
 * the course; someone's own paid course stays out of it.
 */

/** The whole company's view; no one's own row is involved. */
const viewerFor = (c: { id: string; slug: string; name: string }): CompanyMember =>
  ({ email: "", roles: ["admin"], teamId: null, leadTeamId: null, companyId: c.id, companySlug: c.slug, companyName: c.name });

export interface CompanySummary {
  id: string;
  slug: string;
  name: string;
  seats: number;
  createdAt: string;
  h: Headline;
  /** The company's admins, with where each stands. */
  admins: Journey[];
  onboarding: OnboardingStep[];
  lastActive: string | null;
  /** Whole days since anyone was active; null when nobody ever was. */
  daysQuiet: number | null;
}

export interface B2bOverview {
  companies: CompanySummary[];
  totals: Headline;
}

const DAY = 86400000;
const newest = (xs: (string | null)[]) => xs.filter((x): x is string => !!x).sort().pop() ?? null;

export async function loadB2bOverview(now = new Date()): Promise<B2bOverview | null> {
  if (!(await getAdmin())) return null;
  const sql = db();
  if (!sql) return null;
  const list = await sql.rows<{ id: string; slug: string; name: string; seat_count: number; created_at: string }>`
    select id, slug, name, seat_count, created_at from course.companies order by created_at desc
  `;
  if (list.error) return null;
  const [journeys, firsts] = await Promise.all([
    Promise.all((list.data ?? []).map((c) => loadJourneys(sql, viewerFor(c), now))),
    firstActions(sql, null),
  ]);
  if (journeys.some((j) => !j) || !firsts) return null;

  const companies = (list.data ?? []).map((c, i): CompanySummary => {
    const people = journeys[i]!.people;
    const lastActive = newest(people.map((p) => p.lastActive));
    const admins = adminsOf(journeys[i]!);
    return {
      id: c.id, slug: c.slug, name: c.name, seats: c.seat_count, createdAt: new Date(c.created_at).toISOString(),
      h: headline(people),
      admins,
      onboarding: onboardingOf(firsts.get(c.id) ?? new Map(), firstAdminSignIn(admins, firsts.get(c.id) ?? new Map())),
      lastActive,
      daysQuiet: lastActive ? Math.max(0, Math.floor((now.getTime() - new Date(lastActive).getTime()) / DAY)) : null,
    };
  });
  const totals = companies.reduce<Headline>(
    (t, c) => ({ people: t.people + c.h.people, joined: t.joined + c.h.joined, activeThisWeek: t.activeThisWeek + c.h.activeThisWeek, completed: t.completed + c.h.completed, needsAttention: t.needsAttention + c.h.needsAttention }),
    { people: 0, joined: 0, activeThisWeek: 0, completed: 0, needsAttention: 0 },
  );
  return { companies, totals };
}

const adminsOf = (j: CompanyJourneys) => j.people.filter((p) => j.adminEmails.includes(p.email));

/**
 * When any admin first got in: their first visit, their account set-up, or
 * the first thing they did in the workspace (which they can only do signed
 * in), whichever came first.
 */
const firstAdminSignIn = (admins: Journey[], firsts: ReadonlyMap<string, string>) =>
  admins.flatMap((a) => [a.firstSeen, a.setupAt, firsts.get(`actor:${a.email}`) ?? null]).filter((x): x is string => !!x).sort()[0] ?? null;

/**
 * For each company, when each onboarding action was first done, and under
 * "actor:<email>" the first thing each person did there.
 */
async function firstActions(sql: Db, companyId: string | null): Promise<Map<string, Map<string, string>> | null> {
  const { data, error } = await sql.rows<{ target: string; action: string; first_at: string }>`
    select target, action, min(at) as first_at from course.admin_audit_log
     where action = any(${ONBOARDING_ACTIONS}::text[]) and (${companyId}::text is null or target = ${companyId}::text)
     group by target, action
    union all
    select target, 'actor:' || admin_email, min(at) from course.admin_audit_log
     where action like 'company.%' and action not in ('company.create', 'company.update', 'company.hr_add', 'company.hr_invite_resend', 'company.delete')
       and (${companyId}::text is null or target = ${companyId}::text)
     group by target, admin_email
  `;
  if (error) return null;
  const out = new Map<string, Map<string, string>>();
  for (const r of data ?? []) {
    const m = out.get(r.target) ?? new Map<string, string>();
    m.set(r.action, new Date(r.first_at).toISOString());
    out.set(r.target, m);
  }
  return out;
}

export interface ActionItem { at: string; actor: string; actorName: string | null; title: string; detail: string | null }

/** What people did in one company's workspace, newest first, from its audit log. */
async function companyActions(sql: Db, companyId: string, limit = 60): Promise<ActionItem[] | null> {
  const { data, error } = await sql.rows<{ at: string; admin_email: string; action: string; details: Record<string, unknown>; name: string | null }>`
    select a.at, a.admin_email, a.action, a.details, m.name
      from course.admin_audit_log a
      left join course.company_members m on m.company_id = ${companyId}::uuid and m.email = a.admin_email
     where a.target = ${companyId}::text and a.action like 'company.%'
       and a.action not in ('company.create', 'company.update', 'company.hr_add', 'company.hr_invite_resend', 'company.delete')
     order by a.at desc
     limit ${limit}
  `;
  if (error) return null;
  return (data ?? []).map((r) => ({ at: new Date(r.at).toISOString(), actor: r.admin_email, actorName: r.name, ...actionWords({ action: r.action, details: r.details }) }));
}

export interface FeedItem {
  at: string;
  kind: "signin" | "visit" | "first" | "setup" | "invite" | "invite_problem" | "lesson" | "final" | "action";
  companySlug: string;
  companyName: string;
  email: string;
  name: string | null;
  detail: string | null;
}

/**
 * What happened across every company lately, newest first: invites going out
 * (or failing), accounts set up, sign-ins and visits (one line per person a
 * day, marked when it was their first), lessons passed and finals taken.
 */
export async function loadRecentActivity(now = new Date(), days = 14, limit = 80, companyId: string | null = null): Promise<FeedItem[] | null> {
  if (!(await getAdmin())) return null;
  const sql = db();
  if (!sql) return null;
  const since = new Date(now.getTime() - days * DAY).toISOString();
  const { data, error } = await sql.rows<{ at: string; kind: FeedItem["kind"]; company_slug: string; company_name: string; email: string; name: string | null; detail: string | null }>`
    with members as (
      select m.company_id, m.email, m.name, c.slug as company_slug, c.name as company_name
        from course.company_members m join course.companies c on c.id = m.company_id
       where m.removed_at is null and (${companyId}::uuid is null or m.company_id = ${companyId}::uuid)
    ), feed as (
      select d.last_at as at,
             case when d.day = (select min(x.day) from course.company_member_days x where x.company_id = d.company_id and x.email = d.email) then 'first'
                  when d.signins > 0 then 'signin' else 'visit' end as kind,
             d.company_id, d.email,
             case when d.signins > 0 then d.signins::text else null end as detail
        from course.company_member_days d
       where d.last_at >= ${since}::timestamptz
      union all
      select k.used_at, 'setup', k.company_id, k.email, null
        from course.company_setup_links k
       where k.used_at >= ${since}::timestamptz
      union all
      select s.sent_at, case when s.outcome in ('skipped', 'failed') or s.delivery in ('bounced', 'complained') then 'invite_problem' else 'invite' end,
             s.company_id, s.email,
             s.kind || ':' || coalesce(s.delivery, s.outcome)
        from course.company_invite_sends s
       where s.sent_at >= ${since}::timestamptz
      union all
      select distinct l.passed_at, 'lesson', r.company_id, l.email, l.lesson || ':' || l.best_score
        from course.lesson_checks l
        join course.company_assignment_recipients r on r.email = l.email and r.course = l.course and r.revoked_at is null
       where l.course = ${SD_COURSE} and l.passed_at >= ${since}::timestamptz
      union all
      select distinct f.taken_at, 'final', r.company_id, f.email, f.score::text
        from course.final_attempts f
        join course.company_assignment_recipients r on r.email = f.email and r.course = f.course and r.revoked_at is null
       where f.course = ${SD_COURSE} and f.taken_at >= ${since}::timestamptz
      union all
      select a.at, 'action', m2.company_id, a.admin_email, a.action || '|' || a.details::text
        from course.admin_audit_log a
        join course.company_members m2 on m2.company_id::text = a.target and m2.email = a.admin_email
       where a.at >= ${since}::timestamptz and a.action like 'company.%'
    )
    select f.at, f.kind, m.company_slug, m.company_name, f.email, m.name, f.detail
      from feed f join members m on m.company_id = f.company_id and m.email = f.email
     order by f.at desc
     limit ${limit}
  `;
  if (error) return null;
  return (data ?? []).map((r) => ({
    at: new Date(r.at).toISOString(), kind: r.kind, companySlug: r.company_slug, companyName: r.company_name,
    email: r.email, name: r.name, detail: feedDetail(r.kind, r.detail),
  }));
}

const KIND_WORDS: Record<string, string> = { invite: "Invite", resend: "Invite resent", auto_reminder: "Automatic reminder" };
const OUTCOME_WORDS: Record<string, string> = {
  sent: "sent", pending: "sending", delivered: "delivered", failed: "failed to send",
  skipped: "not sent, address blocked after an earlier bounce", bounced: "bounced", complained: "marked as spam",
};

/** The raw detail column in words. */
function feedDetail(kind: FeedItem["kind"], raw: string | null): string | null {
  if (!raw) return null;
  if (kind === "invite" || kind === "invite_problem") {
    const [k, o] = raw.split(":");
    return `${KIND_WORDS[k] ?? "Invite"} ${OUTCOME_WORDS[o] ?? o}`;
  }
  if (kind === "lesson") {
    const [lesson, score] = raw.split(":");
    return `${lessonName(lesson)} · ${score}%`;
  }
  if (kind === "final") return `Score ${raw}%`;
  if (kind === "action") {
    const cut = raw.indexOf("|");
    let details: Record<string, unknown> = {};
    try { details = JSON.parse(raw.slice(cut + 1)); } catch { /* words only */ }
    const w = actionWords({ action: raw.slice(0, cut), details });
    return w.detail ? `${w.title} · ${w.detail}` : w.title;
  }
  if (kind === "signin" || kind === "first") return `${raw} sign-in${raw === "1" ? "" : "s"} that day`;
  return raw;
}

export interface CompanyDetail {
  id: string;
  slug: string;
  name: string;
  data: CompanyJourneys;
  weekly: WeekCount[] | null;
  risky: Journey[];
  admins: Journey[];
  onboarding: OnboardingStep[];
  /** What people did in the workspace; null when the log couldn't be read. */
  actions: ActionItem[] | null;
  /** Each admin's first sign-in, by email, by the same rule as the onboarding step. */
  adminFirstIn: Record<string, string | null>;
}

/** One company, by its URL name. Undefined when there's no such company. */
export async function loadCompanyDetail(slug: string, now = new Date()): Promise<CompanyDetail | null | undefined> {
  if (!(await getAdmin())) return null;
  const sql = db();
  if (!sql) return null;
  const c = await sql.row<{ id: string; slug: string; name: string }>`select id, slug, name from course.companies where slug = ${slug}`;
  if (c.error) return null;
  if (!c.data) return undefined;
  const [data, weekly, firsts, actions] = await Promise.all([
    loadJourneys(sql, viewerFor(c.data), now), loadWeeklyActive(sql, c.data.id, now), firstActions(sql, c.data.id), companyActions(sql, c.data.id),
  ]);
  if (!data || !firsts) return null;
  const admins = adminsOf(data);
  const mine = firsts.get(c.data.id) ?? new Map<string, string>();
  return {
    ...c.data, data, weekly, risky: atRisk(data.people), admins, actions,
    adminFirstIn: Object.fromEntries(admins.map((a) => [a.email, firstAdminSignIn([a], mine)])),
    onboarding: onboardingOf(firsts.get(c.data.id) ?? new Map(), firstAdminSignIn(admins, firsts.get(c.data.id) ?? new Map())),
  };
}

/** One person's history in one company, for the admin. */
export async function adminTimeline(sql: Db, companyId: string, email: string): Promise<TimelineEvent[] | null | undefined> {
  if (!(await getAdmin())) return null;
  return loadTimeline(sql, companyId, email);
}
