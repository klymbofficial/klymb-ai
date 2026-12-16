import "server-only";
import { getAdmin } from "@/lib/admin/auth";
import { everyDisplay, readDisplay, type CourseDisplay } from "@/lib/company/course-display";
import { loadCompaniesActivity, type CompanyActivityLine } from "@/lib/company/insights-data";
import { db } from "@/lib/db/client";

export interface CompanyRow {
  id: string;
  slug: string;
  name: string;
  brand_color: string | null;
  logo_url: string | null;
  seat_count: number;
  created_at: string;
  members: number;
  hr_email: string | null;
  hr_name: string | null;
  /** The first admin used their setup link or has a password; a resend then sets a new password. */
  hr_set_up: boolean;
  /** Their latest welcome email (0119), any sender; null when none is recorded. */
  hr_invite_at: string | null;
  /** That email failed, was skipped, bounced or was marked spam. */
  hr_invite_bad: boolean;
  /** Their newest unused setup link has run out. */
  hr_link_expired: boolean;
  /** It has run hiring tests or made its own, so it can't be deleted (deleteBlocked). */
  has_hiring: boolean;
  /** Sign-ups and activity (0119), counts only; null when they couldn't be read. */
  activity: CompanyActivityLine | null;
  /** How its Upskill page shows each course (0127), defaults filled in. */
  course_display: Record<string, CourseDisplay>;
}

/** Every company with its seat use and first HR person, newest first. Admins only. */
export async function getCompanies(): Promise<CompanyRow[] | null> {
  if (!(await getAdmin())) return null;
  const sql = db();
  if (!sql) return null;
  const [{ data, error }, activity] = await Promise.all([sql.rows<Omit<CompanyRow, "activity" | "course_display"> & { course_display: unknown }>`
    select c.id, c.slug, c.name, c.brand_color, c.logo_url, c.seat_count, c.created_at, c.course_display,
           (select count(*)::int from course.company_members m where m.company_id = c.id and m.removed_at is null) as members,
           hr.email as hr_email, hr.name as hr_name,
           coalesce(hr.set_up, false) as hr_set_up,
           inv.sent_at as hr_invite_at, coalesce(inv.bad, false) as hr_invite_bad,
           coalesce(link.expires_at < now(), false) as hr_link_expired,
           (exists (select 1 from course.hiring_batches b where b.company_id = c.id)
            or exists (select 1 from course.catalog_items i where i.owner_company_id = c.id)) as has_hiring
      from course.companies c
      left join lateral (
        select m.email, m.name,
               (exists (select 1 from course.company_setup_links k where k.company_id = c.id and k.email = m.email and k.used_at is not null)
                or exists (select 1 from course.company_passwords pw where pw.email = m.email)) as set_up
          from course.company_members m
         where m.company_id = c.id and m.role = 'hr' and m.removed_at is null
         order by m.added_at
         limit 1
      ) hr on true
      left join lateral (
        select s.sent_at, (s.outcome in ('skipped', 'failed') or s.delivery in ('bounced', 'complained')) as bad
          from course.company_invite_sends s
         where s.company_id = c.id and s.email = hr.email
         order by s.sent_at desc
         limit 1
      ) inv on true
      left join lateral (
        select max(k.expires_at) as expires_at from course.company_setup_links k
         where k.company_id = c.id and k.email = hr.email and k.used_at is null
      ) link on true
     order by c.created_at desc
  `, loadCompaniesActivity(sql)]);
  if (error) return null;
  return (data ?? []).map((c) => ({ ...c, course_display: everyDisplay(readDisplay(c.course_display)), activity: activity?.get(c.id) ?? null }));
}
