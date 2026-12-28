import "server-only";
import { ALL_HACKATHONS, HACKATHON, type HackathonConfig } from "@/data/hackathon";
import { db } from "@/lib/db/client";

/** Postgres: no such table. Code can go live before its migration. */
const UNDEFINED_TABLE = "42P01";

export interface AdminMember {
  name: string;
  /** Email and phone only for the Klymb company account; empty for other admins. */
  email: string;
  phone: string;
  type: "student" | "professional";
  /** College for a student, company for a working professional. */
  college: string;
  /** Graduation year for a student, job title for a professional. */
  detail: string;
  isLeader: boolean;
  joinedAt: string;
  /** The college link they registered through, if any. */
  sourceLink: string | null;
}

export interface AdminTeam {
  id: string;
  code: string;
  name: string | null;
  createdAt: string;
  members: AdminMember[];
  entry: { briefId: string; repoUrl: string; liveUrl: string; aiLogUrl: string; notes: string | null; updatedAt: string } | null;
  /** This judge's marks, if they have scored it. */
  mine: { product: number; prompting: number; polish: number; comment: string | null } | null;
  /** The mean of every judge's total out of 30, and how many judges. */
  average: number | null;
  judges: number;
  place: number | null;
}

interface MemberRow {
  team_id: string; name: string; email: string; phone: string; participant_type: string | null;
  college: string | null; company: string | null; graduation_year: number | null; job_title: string | null;
  is_leader: boolean; created_at: string; source_link: string | null;
}

/** One event's members, oldest first within each team, leaders first. */
function memberRows(event: string) {
  return db()!.rows<MemberRow>`
    select team_id, name, email, phone, participant_type, college, company, graduation_year, job_title, is_leader, created_at, source_link
      from course.hackathon_members where event_id = ${event} order by is_leader desc, created_at
  `;
}

function toMember(m: MemberRow, withContact: boolean): AdminMember {
  const pro = m.participant_type === "professional";
  return {
    name: m.name,
    email: withContact ? m.email : "",
    phone: withContact ? m.phone : "",
    type: pro ? "professional" : "student",
    college: (pro ? m.company : m.college) ?? m.college ?? m.company ?? "",
    detail: pro ? m.job_title ?? "" : m.graduation_year ? `Class of ${m.graduation_year}` : "",
    isLeader: m.is_leader,
    joinedAt: new Date(m.created_at).toISOString(),
    sourceLink: m.source_link,
  };
}

/**
 * Every team of one event with its entry and scores, best average first. Admin only: the caller checks.
 * `withContact` adds each member's email and phone; only the Klymb company account gets them.
 */
export async function adminTeams(judgeEmail: string, hackathon: HackathonConfig = HACKATHON, withContact = false): Promise<{ teams: AdminTeam[]; interest: number; published: boolean; titles: Record<number, string> }> {
  const sql = db();
  if (!sql) return { teams: [], interest: 0, published: false, titles: {} };
  const event = hackathon.eventId;
  const [teams, members, entries, scores, results, interest] = await Promise.all([
    sql.rows<{ id: string; code: string; name: string | null; created_at: string }>`select id, code, name, created_at from course.hackathon_teams where event_id = ${event} order by created_at`,
    memberRows(event),
    sql.rows<{ team_id: string; brief_id: string; repo_url: string; live_url: string; ai_log_url: string; notes: string | null; updated_at: string }>`
      select e.team_id, e.brief_id, e.repo_url, e.live_url, e.ai_log_url, e.notes, e.updated_at
        from course.hackathon_entries e join course.hackathon_teams t on t.id = e.team_id where t.event_id = ${event}
    `,
    sql.rows<{ team_id: string; judge_email: string; product: number; prompting: number; polish: number; comment: string | null }>`
      select s.team_id, s.judge_email, s.product, s.prompting, s.polish, s.comment
        from course.hackathon_scores s join course.hackathon_teams t on t.id = s.team_id where t.event_id = ${event}
    `,
    sql.rows<{ team_id: string; place: number; title: string; published_at: string | null }>`select team_id, place, title, published_at from course.hackathon_results where event_id = ${event}`,
    sql.scalar<number>`select count(*)::int from course.hackathon_interest where event_id = ${event}`,
  ]);
  for (const r of [teams, members, entries, scores, results]) if (r.error && r.error.code !== UNDEFINED_TABLE) console.error("admin hackathon read failed:", r.error.code);

  const list: AdminTeam[] = (teams.data ?? []).map((t) => {
    const s = (scores.data ?? []).filter((x) => x.team_id === t.id);
    const e = (entries.data ?? []).find((x) => x.team_id === t.id);
    const mine = s.find((x) => x.judge_email === judgeEmail);
    return {
      id: t.id,
      code: t.code,
      name: t.name,
      createdAt: new Date(t.created_at).toISOString(),
      members: (members.data ?? []).filter((m) => m.team_id === t.id).map((m) => toMember(m, withContact)),
      entry: e ? { briefId: e.brief_id, repoUrl: e.repo_url, liveUrl: e.live_url, aiLogUrl: e.ai_log_url, notes: e.notes, updatedAt: new Date(e.updated_at).toISOString() } : null,
      mine: mine ? { product: mine.product, prompting: mine.prompting, polish: mine.polish, comment: mine.comment } : null,
      average: s.length ? Math.round((s.reduce((n, x) => n + x.product + x.prompting + x.polish, 0) / s.length) * 10) / 10 : null,
      judges: s.length,
      place: (results.data ?? []).find((r) => r.team_id === t.id)?.place ?? null,
    };
  });
  list.sort((a, b) => (b.average ?? -1) - (a.average ?? -1));
  // Each saved place's title, so the form opens with it: publishing saves the form afresh, and an empty title would become "Winner".
  const titles = Object.fromEntries((results.data ?? []).map((r) => [r.place, r.title]));
  return { teams: list, interest: interest.data ?? 0, published: (results.data ?? []).some((r) => r.published_at), titles };
}

export async function saveScore(judgeEmail: string, teamId: string, m: { product: number; prompting: number; polish: number; comment: string }) {
  const sql = db();
  if (!sql) return false;
  const { error } = await sql.run`
    insert into course.hackathon_scores (team_id, judge_email, product, prompting, polish, comment)
    values (${teamId}, ${judgeEmail}, ${m.product}, ${m.prompting}, ${m.polish}, ${m.comment || null})
    on conflict (team_id, judge_email) do update set
      product = excluded.product, prompting = excluded.prompting, polish = excluded.polish, comment = excluded.comment, updated_at = now()
  `;
  if (error) console.error("hackathon score save failed:", error.code);
  return !error;
}

/**
 * Sets the winners: places 1 to 3 (or fewer), each a team of this event. With
 * `publish` they show on the public page; without, they are saved as a draft.
 */
export async function saveResults(places: { place: number; teamId: string; title: string }[], publish: boolean, hackathon: HackathonConfig = HACKATHON) {
  const sql = db();
  if (!sql) return false;
  const event = hackathon.eventId;
  const { error: cleared } = await sql.run`delete from course.hackathon_results where event_id = ${event}`;
  if (cleared) { console.error("hackathon results clear failed:", cleared.code); return false; }
  for (const p of places) {
    const { error } = await sql.run`
      insert into course.hackathon_results (event_id, place, team_id, title, published_at)
      select ${event}, ${p.place}, t.id, ${p.title}, ${publish ? new Date().toISOString() : null}::timestamptz
        from course.hackathon_teams t where t.id = ${p.teamId} and t.event_id = ${event}
    `;
    if (error) { console.error("hackathon result save failed:", error.code); return false; }
  }
  return true;
}

export interface AdminLink {
  slug: string;
  label: string;
  clicks: number;
  /** People registered through the link, per event id. */
  registered: Record<string, number>;
  total: number;
  createdAt: string;
}

/** Every college link with its clicks and registrations per event, most registrations first. Admin only: the caller checks. */
export async function adminLinks(): Promise<AdminLink[]> {
  const sql = db();
  if (!sql) return [];
  const events = ALL_HACKATHONS.map((h) => h.eventId);
  const [links, counts] = await Promise.all([
    sql.rows<{ slug: string; label: string; clicks: number; created_at: string }>`select slug, label, clicks, created_at from course.hackathon_links order by created_at desc`,
    sql.rows<{ source_link: string; event_id: string; n: number }>`
      select source_link, event_id, count(*)::int as n from course.hackathon_members where source_link is not null group by source_link, event_id
    `,
  ]);
  for (const r of [links, counts]) if (r.error && r.error.code !== UNDEFINED_TABLE) console.error("admin hackathon links read failed:", r.error.code);
  return (links.data ?? []).map((l) => {
    const registered = Object.fromEntries(events.map((e) => [e, (counts.data ?? []).find((c) => c.source_link === l.slug && c.event_id === e)?.n ?? 0]));
    return { slug: l.slug, label: l.label, clicks: l.clicks, registered, total: Object.values(registered).reduce((a, b) => a + b, 0), createdAt: new Date(l.created_at).toISOString() };
  }).sort((a, b) => b.total - a.total || b.clicks - a.clicks);
}

/** Makes a college link. False with a reason when the slug is taken or the save fails. */
export async function createLink(slug: string, label: string, createdBy: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const sql = db();
  if (!sql) return { ok: false, message: "The database is not available." };
  const { data, error } = await sql.row<{ slug: string }>`
    insert into course.hackathon_links (slug, label, created_by) values (${slug}, ${label}, ${createdBy})
    on conflict (slug) do nothing returning slug
  `;
  if (error) { console.error("hackathon link create failed:", error.code); return { ok: false, message: "That link could not be saved." }; }
  if (!data) return { ok: false, message: `klymb.ai/h/${slug} already exists. Pick another short name.` };
  return { ok: true };
}

export interface DailyRegistrations {
  /** IST date, YYYY-MM-DD. */
  day: string;
  /** New people that day, per event id. */
  byEvent: Record<string, number>;
  /** New people that day, all events. */
  people: number;
  /** New teams that day, all events. */
  teams: number;
  /** People registered up to and including this day, all events. */
  total: number;
}

/** New people (split by event) and new teams per IST day across every hackathon, from the first sign-up to today, with no gaps. Admin only: the caller checks. */
export async function adminDaily(): Promise<DailyRegistrations[]> {
  const sql = db();
  if (!sql) return [];
  const events = ALL_HACKATHONS.map((h) => h.eventId);
  const [people, teams] = await Promise.all([
    sql.rows<{ day: string; event_id: string; n: number }>`
      select to_char((created_at at time zone 'Asia/Kolkata')::date, 'YYYY-MM-DD') as day, event_id, count(*)::int as n
        from course.hackathon_members where event_id = any(${events}::text[]) group by 1, 2
    `,
    sql.rows<{ day: string; n: number }>`
      select to_char((created_at at time zone 'Asia/Kolkata')::date, 'YYYY-MM-DD') as day, count(*)::int as n
        from course.hackathon_teams where event_id = any(${events}::text[]) group by 1
    `,
  ]);
  for (const r of [people, teams]) if (r.error) { if (r.error.code !== UNDEFINED_TABLE) console.error("admin hackathon daily read failed:", r.error.code); return []; }
  const seen = [...(people.data ?? []).map((r) => r.day), ...(teams.data ?? []).map((r) => r.day)].sort();
  if (!seen.length) return [];
  // Every day from the first sign-up to today in India, so quiet days show as zero.
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const days: string[] = [];
  for (let d = new Date(`${seen[0]}T00:00:00Z`); d.toISOString().slice(0, 10) <= today; d.setUTCDate(d.getUTCDate() + 1)) days.push(d.toISOString().slice(0, 10));
  let total = 0;
  return days.map((day) => {
    const byEvent = Object.fromEntries(events.map((e) => [e, (people.data ?? []).find((r) => r.day === day && r.event_id === e)?.n ?? 0]));
    const n = Object.values(byEvent).reduce((x, y) => x + y, 0);
    return { day, byEvent, people: n, teams: (teams.data ?? []).find((r) => r.day === day)?.n ?? 0, total: (total += n) };
  });
}

/** One row per registered person of one event, for the CSV download. Contains contact details: Klymb company account only, the caller checks. */
export async function adminRegistrationRows(hackathon: HackathonConfig = HACKATHON) {
  const sql = db();
  if (!sql) return null;
  const event = hackathon.eventId;
  const [teams, members, entries] = await Promise.all([
    sql.rows<{ id: string; code: string; name: string | null }>`select id, code, name from course.hackathon_teams where event_id = ${event}`,
    memberRows(event),
    sql.rows<{ team_id: string }>`select e.team_id from course.hackathon_entries e join course.hackathon_teams t on t.id = e.team_id where t.event_id = ${event}`,
  ]);
  if (teams.error || members.error) { console.error("admin hackathon export read failed:", (teams.error ?? members.error)!.code); return null; }
  const byId = new Map((teams.data ?? []).map((t) => [t.id, t]));
  const size = new Map<string, number>();
  for (const m of members.data ?? []) size.set(m.team_id, (size.get(m.team_id) ?? 0) + 1);
  const submitted = new Set((entries.data ?? []).map((e) => e.team_id));
  return (members.data ?? [])
    .map((m) => ({ m, t: byId.get(m.team_id) }))
    .sort((a, b) => (a.t?.code ?? "").localeCompare(b.t?.code ?? "") || Number(b.m.is_leader) - Number(a.m.is_leader))
    .map(({ m, t }) => {
      const x = toMember(m, true);
      return {
        "Team code": t?.code ?? "",
        "Team name": t?.name ?? "",
        "Team size": size.get(m.team_id) ?? 1,
        Leader: x.isLeader ? "Yes" : "",
        Name: x.name,
        Email: x.email,
        Phone: x.phone,
        Type: x.type === "professional" ? "Professional" : "Student",
        "College / company": x.college,
        "Grad year / job title": x.detail,
        "College link": x.sourceLink ?? "",
        "Registered (IST)": new Date(m.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
        "Entry submitted": submitted.has(m.team_id) ? "Yes" : "No",
      };
    });
}
