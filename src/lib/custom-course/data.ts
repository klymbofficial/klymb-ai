import "server-only";
import type { Db } from "@/lib/db/client";
import {
  EMPTY_PROFILE, parseOutline, readQuiz, type Brief, type Level, type Profile, type RequestStatus,
} from "@/lib/custom-course/rules";

/**
 * Custom courses in the database (migration 0110). Every read and write that
 * a company makes names its company id, so another company's ids simply find
 * nothing. The Klymb team's reads pass null to see every company.
 */

export interface RequestRow {
  id: string;
  company_id: string;
  company_name: string;
  company_slug: string;
  title: string;
  goal: string;
  audience: string;
  level: Level;
  videos: number;
  outcomes: string;
  notes: string;
  quiz: unknown;
  status: RequestStatus;
  outline: string | null;
  gaps: string[];
  outline_error: string | null;
  outline_started_at: string | null;
  final_assessment: unknown;
  final_error: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  approved_at: string | null;
  delivered_at: string | null;
  title_auto: boolean;
  lessons_total: number;
  lessons_ready: number;
  docs: number;
}

export interface DocRow {
  id: string;
  request_id: string | null;
  name: string;
  kind: string;
  bytes: number;
  chars: number;
  created_at: string;
}

export interface LessonRow {
  id: string;
  request_id: string;
  no: number;
  title: string;
  objective: string;
  covers: string;
  facts: string[];
  sources: string[];
  script: unknown;
  script_status: "none" | "draft" | "approved";
  script_error: string | null;
  video_key: string | null;
  srt_key: string | null;
  quiz: unknown;
  quiz_error: string | null;
  updated_at: string;
}

export function briefOf(r: RequestRow): Brief {
  return { title: r.title, goal: r.goal, audience: r.audience, level: r.level, videos: r.videos, outcomes: r.outcomes, notes: r.notes, quiz: readQuiz(r.quiz) };
}

export async function listRequests(sql: Db, companyId: string | null): Promise<RequestRow[] | null> {
  const { data, error } = await sql.rows<RequestRow>`
    select r.*, c.name as company_name, c.slug as company_slug,
      (select count(*) from course.custom_course_lessons l where l.request_id = r.id)::int as lessons_total,
      (select count(*) from course.custom_course_lessons l where l.request_id = r.id and l.video_key is not null)::int as lessons_ready,
      (select count(*) from course.custom_course_docs d where d.request_id = r.id)::int as docs
    from course.custom_course_requests r
    join course.companies c on c.id = r.company_id
    where (${companyId}::uuid is null or r.company_id = ${companyId}::uuid)
    order by r.created_at desc
    limit 500
  `;
  return error ? null : data ?? [];
}

export async function getRequest(sql: Db, companyId: string | null, id: string): Promise<RequestRow | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await sql.row<RequestRow>`
    select r.*, c.name as company_name, c.slug as company_slug,
      (select count(*) from course.custom_course_lessons l where l.request_id = r.id)::int as lessons_total,
      (select count(*) from course.custom_course_lessons l where l.request_id = r.id and l.video_key is not null)::int as lessons_ready,
      (select count(*) from course.custom_course_docs d where d.request_id = r.id)::int as docs
    from course.custom_course_requests r
    join course.companies c on c.id = r.company_id
    where r.id = ${id}::uuid and (${companyId}::uuid is null or r.company_id = ${companyId}::uuid)
  `;
  return data;
}

export async function createRequest(sql: Db, companyId: string, b: Brief, by: string, auto = false): Promise<string | null> {
  const { data } = await sql.scalar<string>`
    insert into course.custom_course_requests (company_id, title, goal, audience, level, videos, outcomes, notes, quiz, created_by, title_auto)
    values (${companyId}::uuid, ${b.title}, ${b.goal}, ${b.audience}, ${b.level}, ${b.videos}, ${b.outcomes}, ${b.notes}, ${JSON.stringify(b.quiz)}::jsonb, ${by}, ${auto})
    returning id
  `;
  return data;
}

export async function updateBrief(sql: Db, companyId: string, id: string, b: Brief): Promise<boolean> {
  const { data } = await sql.run`
    update course.custom_course_requests
    set title = ${b.title}, goal = ${b.goal}, audience = ${b.audience}, level = ${b.level}, videos = ${b.videos},
        outcomes = ${b.outcomes}, notes = ${b.notes}, quiz = ${JSON.stringify(b.quiz)}::jsonb, title_auto = false, updated_at = now()
    where id = ${id}::uuid and company_id = ${companyId}::uuid and status in ('draft', 'outline_ready')
  `;
  return (data ?? 0) > 0;
}

export async function removeRequest(sql: Db, companyId: string, id: string): Promise<boolean> {
  const { data } = await sql.run`
    delete from course.custom_course_requests
    where id = ${id}::uuid and company_id = ${companyId}::uuid and status in ('draft', 'outline_ready')
  `;
  return (data ?? 0) > 0;
}

// ── Documents ───────────────────────────────────────────────

export async function listDocs(sql: Db, companyId: string, requestId: string | null): Promise<DocRow[]> {
  const { data } = await sql.rows<DocRow>`
    select id, request_id, name, kind, bytes, char_length(text)::int as chars, created_at
    from course.custom_course_docs
    where company_id = ${companyId}::uuid
      and ((${requestId}::uuid is null and request_id is null) or request_id = ${requestId}::uuid)
    order by created_at
  `;
  return data ?? [];
}

/** The text of every document a course uses: its own, then the company's library. */
export async function docTexts(sql: Db, companyId: string, requestId: string): Promise<{ name: string; text: string }[]> {
  const { data } = await sql.rows<{ name: string; text: string }>`
    select name, text from course.custom_course_docs
    where company_id = ${companyId}::uuid and (request_id = ${requestId}::uuid or request_id is null)
    order by request_id nulls last, created_at
  `;
  return data ?? [];
}

export async function countDocs(sql: Db, companyId: string, requestId: string | null): Promise<number> {
  const { data } = await sql.scalar<number>`
    select count(*)::int from course.custom_course_docs
    where company_id = ${companyId}::uuid and ((${requestId}::uuid is null and request_id is null) or request_id = ${requestId}::uuid)
  `;
  return data ?? 0;
}

export async function addDoc(sql: Db, p: { companyId: string; requestId: string | null; name: string; kind: string; bytes: number; text: string; by: string }): Promise<string | null> {
  const { data } = await sql.scalar<string>`
    insert into course.custom_course_docs (company_id, request_id, name, kind, bytes, text, created_by)
    select ${p.companyId}::uuid, ${p.requestId}::uuid, ${p.name.slice(0, 200)}, ${p.kind}, ${p.bytes}, ${p.text}, ${p.by}
    where ${p.requestId}::uuid is null or exists (
      select 1 from course.custom_course_requests
      where id = ${p.requestId}::uuid and company_id = ${p.companyId}::uuid and status in ('draft', 'outline_ready')
    )
    returning id
  `;
  return data;
}

export async function removeDoc(sql: Db, companyId: string, docId: string): Promise<boolean> {
  if (!/^[0-9a-f-]{36}$/i.test(docId)) return false;
  const { data } = await sql.run`
    delete from course.custom_course_docs d
    where d.id = ${docId}::uuid and d.company_id = ${companyId}::uuid
      and (d.request_id is null or exists (
        select 1 from course.custom_course_requests r where r.id = d.request_id and r.status in ('draft', 'outline_ready')
      ))
  `;
  return (data ?? 0) > 0;
}

// ── Outline ─────────────────────────────────────────────────

/** Marks the outline as being written. False when it is already being written or the course is approved. */
export async function startOutline(sql: Db, companyId: string, id: string): Promise<boolean> {
  const { data } = await sql.run`
    update course.custom_course_requests
    set status = 'outlining', outline_error = null, outline_started_at = now(), updated_at = now()
    where id = ${id}::uuid and company_id = ${companyId}::uuid
      and (status in ('draft', 'outline_ready') or (status = 'outlining' and outline_started_at < now() - interval '10 minutes'))
  `;
  return (data ?? 0) > 0;
}

/** Saves the outline. A name Klymb chose (title_auto) is replaced by the outline's name and level. */
export async function finishOutline(sql: Db, id: string, outline: string, gaps: string[], chosen: { title: string; level: Level }): Promise<void> {
  await sql.run`
    update course.custom_course_requests
    set status = 'outline_ready', outline = ${outline}, gaps = ${JSON.stringify(gaps)}::jsonb, outline_error = null, updated_at = now(),
        title = case when title_auto then ${chosen.title.slice(0, 160)} else title end,
        level = case when title_auto then ${chosen.level} else level end
    where id = ${id}::uuid and status = 'outlining'
  `;
}

export async function failOutline(sql: Db, id: string, message: string): Promise<void> {
  await sql.run`
    update course.custom_course_requests
    set status = case when outline is null then 'draft' else 'outline_ready' end, outline_error = ${message}, updated_at = now()
    where id = ${id}::uuid and status = 'outlining'
  `;
}

export async function saveOutline(sql: Db, companyId: string, id: string, outline: string): Promise<boolean> {
  const { data } = await sql.run`
    update course.custom_course_requests set outline = ${outline}, updated_at = now()
    where id = ${id}::uuid and company_id = ${companyId}::uuid and status = 'outline_ready'
  `;
  return (data ?? 0) > 0;
}

/** Approves the outline: one lesson row per "## " heading, and the course enters production. */
export async function approve(sql: Db, companyId: string, id: string, by: string): Promise<"ok" | "not-ready" | "bad-outline"> {
  const r = await getRequest(sql, companyId, id);
  if (!r || r.status !== "outline_ready" || !r.outline) return "not-ready";
  const outline = parseOutline(r.outline);
  if (!outline) return "bad-outline";
  const lessons = outline.lessons.map((l, i) => ({ no: i + 1, ...l }));
  const { data, error } = await sql.run`
    with moved as (
      update course.custom_course_requests
      set status = 'producing', approved_by = ${by}, approved_at = now(), updated_at = now()
      where id = ${id}::uuid and company_id = ${companyId}::uuid and status = 'outline_ready'
      returning id
    )
    insert into course.custom_course_lessons (request_id, no, title, objective, covers, facts, sources)
    select moved.id, (l->>'no')::int, l->>'title', l->>'objective', l->>'covers', l->'facts', l->'sources'
    from moved, jsonb_array_elements(${JSON.stringify(lessons)}::jsonb) l
  `;
  if (error) return "not-ready";
  return (data ?? 0) > 0 ? "ok" : "not-ready";
}

// ── Lessons ─────────────────────────────────────────────────

export async function listLessons(sql: Db, requestId: string): Promise<LessonRow[]> {
  const { data } = await sql.rows<LessonRow>`
    select * from course.custom_course_lessons where request_id = ${requestId}::uuid order by no
  `;
  return data ?? [];
}

export async function getLesson(sql: Db, lessonId: string): Promise<LessonRow | null> {
  if (!/^[0-9a-f-]{36}$/i.test(lessonId)) return null;
  const { data } = await sql.row<LessonRow>`select * from course.custom_course_lessons where id = ${lessonId}::uuid`;
  return data;
}

export async function saveScript(sql: Db, lessonId: string, script: unknown, status: "draft" | "approved", error: string | null = null): Promise<void> {
  await sql.run`
    update course.custom_course_lessons
    set script = ${JSON.stringify(script)}::jsonb, script_status = ${status}, script_error = ${error}, updated_at = now()
    where id = ${lessonId}::uuid
  `;
}

export async function scriptFailed(sql: Db, lessonId: string, message: string): Promise<void> {
  await sql.run`update course.custom_course_lessons set script_error = ${message}, updated_at = now() where id = ${lessonId}::uuid`;
}

export async function setLessonFile(sql: Db, lessonId: string, which: "video" | "srt", key: string | null): Promise<void> {
  if (which === "video") await sql.run`update course.custom_course_lessons set video_key = ${key}, updated_at = now() where id = ${lessonId}::uuid`;
  else await sql.run`update course.custom_course_lessons set srt_key = ${key}, updated_at = now() where id = ${lessonId}::uuid`;
}

export async function saveLessonQuiz(sql: Db, lessonId: string, quiz: unknown, error: string | null): Promise<void> {
  if (quiz) await sql.run`update course.custom_course_lessons set quiz = ${JSON.stringify(quiz)}::jsonb, quiz_error = null, updated_at = now() where id = ${lessonId}::uuid`;
  else await sql.run`update course.custom_course_lessons set quiz_error = ${error}, updated_at = now() where id = ${lessonId}::uuid`;
}

export async function saveFinal(sql: Db, requestId: string, final: unknown, error: string | null): Promise<void> {
  if (final) await sql.run`update course.custom_course_requests set final_assessment = ${JSON.stringify(final)}::jsonb, final_error = null, updated_at = now() where id = ${requestId}::uuid`;
  else await sql.run`update course.custom_course_requests set final_error = ${error}, updated_at = now() where id = ${requestId}::uuid`;
}

export async function markDelivered(sql: Db, requestId: string): Promise<void> {
  await sql.run`
    update course.custom_course_requests set status = 'delivered', delivered_at = now(), updated_at = now()
    where id = ${requestId}::uuid and status = 'producing'
  `;
}

export async function reopenProduction(sql: Db, requestId: string): Promise<void> {
  await sql.run`
    update course.custom_course_requests set status = 'producing', delivered_at = null, updated_at = now()
    where id = ${requestId}::uuid and status = 'delivered'
  `;
}

// ── Profile ─────────────────────────────────────────────────

export async function loadProfile(sql: Db, companyId: string): Promise<Profile> {
  const { data } = await sql.row<Profile>`
    select industry, about, audience, tone, avoid, glossary, video_header, spoken_name, primary_color, accent_color
    from course.company_course_profile where company_id = ${companyId}::uuid
  `;
  return data ?? EMPTY_PROFILE;
}

export async function saveProfile(sql: Db, companyId: string, p: Profile, by: string): Promise<boolean> {
  const { error } = await sql.run`
    insert into course.company_course_profile (company_id, industry, about, audience, tone, avoid, glossary, video_header, spoken_name, primary_color, accent_color, updated_by)
    values (${companyId}::uuid, ${p.industry}, ${p.about}, ${p.audience}, ${p.tone}, ${p.avoid}, ${p.glossary}, ${p.video_header}, ${p.spoken_name}, ${p.primary_color}, ${p.accent_color}, ${by})
    on conflict (company_id) do update set
      industry = excluded.industry, about = excluded.about, audience = excluded.audience, tone = excluded.tone,
      avoid = excluded.avoid, glossary = excluded.glossary, video_header = excluded.video_header,
      spoken_name = excluded.spoken_name, primary_color = excluded.primary_color, accent_color = excluded.accent_color,
      updated_at = now(), updated_by = excluded.updated_by
  `;
  return !error;
}
