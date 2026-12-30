import "server-only";
import { HACKATHONS } from "@/data/hackathon";
import { POST_CONTEST } from "@/data/hackathon/post-contest";
import { db } from "@/lib/db/client";

/** Postgres: no such table. Code can go live before its migration. */
const UNDEFINED_TABLE = "42P01";
const UNIQUE_VIOLATION = "23505";

export interface ContestPost {
  postUrl: string;
  /** The project their team submitted to the hackathon, for the admin to check. Empty if it submitted none. */
  projectUrl: string;
}

export interface ContestPerson {
  name: string;
  /** The project their team submitted, kept with their post. Empty if it submitted none. */
  projectUrl: string;
  /** The post they have saved, if any. */
  saved: ContestPost | null;
}

/**
 * The person as registered for either December hackathon, with their saved
 * post; null if they aren't registered. "unavailable" when the database can't
 * say, so nobody registered is ever told they aren't.
 */
export async function contestPerson(email: string): Promise<ContestPerson | null | "unavailable"> {
  const sql = db();
  if (!sql) return "unavailable";
  const { data, error } = await sql.row<{ name: string; project_url: string | null; post_url: string | null; saved_project_url: string | null }>`
    select m.name, coalesce(nullif(e.live_url, ''), e.repo_url) as project_url, p.post_url, p.project_url as saved_project_url
      from course.hackathon_members m
      left join course.hackathon_entries e on e.team_id = m.team_id
      left join course.hackathon_posts p on p.contest_id = ${POST_CONTEST.id} and p.email = m.email
     where m.email = ${email} and m.event_id = any(${HACKATHONS.map((h) => h.eventId)}::text[])
     order by (e.team_id is not null) desc, m.created_at
     limit 1
  `;
  if (error) { console.error("hackathon contest read failed:", error.code ?? error.message); return "unavailable"; }
  if (!data) return null;
  return {
    name: data.name,
    projectUrl: data.project_url ?? "",
    saved: data.post_url ? { postUrl: data.post_url, projectUrl: data.saved_project_url ?? "" } : null,
  };
}

/** Saves the person's one post. A different post starts uncounted. */
export async function saveContestPost(email: string, name: string, p: ContestPost): Promise<{ ok: true } | { ok: false; taken: boolean }> {
  const sql = db();
  if (!sql) return { ok: false, taken: false };
  const { error } = await sql.run`
    insert into course.hackathon_posts as p (contest_id, email, name, post_url, project_url)
    values (${POST_CONTEST.id}, ${email}, ${name}, ${p.postUrl}, ${p.projectUrl})
    on conflict (contest_id, email) do update set
      name = excluded.name, project_url = coalesce(nullif(excluded.project_url, ''), p.project_url), updated_at = now(),
      reactions = case when p.post_url = excluded.post_url then p.reactions end,
      comments = case when p.post_url = excluded.post_url then p.comments end,
      reposts = case when p.post_url = excluded.post_url then p.reposts end,
      counted_by = case when p.post_url = excluded.post_url then p.counted_by end,
      counted_at = case when p.post_url = excluded.post_url then p.counted_at end,
      post_url = excluded.post_url
  `;
  if (!error) return { ok: true };
  if (error.code !== UNIQUE_VIOLATION) console.error("hackathon post save failed:", error.code);
  return { ok: false, taken: error.code === UNIQUE_VIOLATION };
}

export interface AdminContestPost extends ContestPost {
  id: string;
  name: string;
  /** Only for the Klymb company account; empty for other admins. */
  email: string;
  reactions: number | null;
  comments: number | null;
  reposts: number | null;
  /** Reactions, comments and reposts together. Null until counted. */
  total: number | null;
}

/** Every post, most engagement first and uncounted ones last. Admin only: the caller checks. */
export async function adminContestPosts(withContact: boolean): Promise<AdminContestPost[]> {
  const sql = db();
  if (!sql) return [];
  const { data, error } = await sql.rows<{ id: string; name: string; email: string; post_url: string; project_url: string; reactions: number | null; comments: number | null; reposts: number | null; total: number | null }>`
    select id, name, email, post_url, project_url, reactions, comments, reposts, reactions + comments + reposts as total
      from course.hackathon_posts where contest_id = ${POST_CONTEST.id}
     order by total desc nulls last, created_at
  `;
  if (error && error.code !== UNDEFINED_TABLE) console.error("admin hackathon posts read failed:", error.code);
  return (data ?? []).map((r) => ({
    id: r.id, name: r.name, email: withContact ? r.email : "", postUrl: r.post_url, projectUrl: r.project_url,
    reactions: r.reactions, comments: r.comments, reposts: r.reposts, total: r.total,
  }));
}

/** An admin's counts, for the post they looked at: false if the person has swapped it since. */
export async function saveContestCounts(id: string, postUrl: string, c: { reactions: number; comments: number; reposts: number }, by: string): Promise<boolean> {
  const sql = db();
  if (!sql) return false;
  const { data, error } = await sql.row<{ id: string }>`
    update course.hackathon_posts
       set reactions = ${c.reactions}, comments = ${c.comments}, reposts = ${c.reposts}, counted_by = ${by}, counted_at = now()
     where id = ${id} and contest_id = ${POST_CONTEST.id} and post_url = ${postUrl}
    returning id
  `;
  if (error) console.error("hackathon post counts save failed:", error.code);
  return Boolean(data);
}
