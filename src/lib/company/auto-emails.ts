import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { site } from "@/data/config";
import { grievance } from "@/data/legal";
import type { CompanyMember } from "@/lib/company/access";
import { recordInviteSend } from "@/lib/company/activity-store";
import { loadJourneys } from "@/lib/company/insights-data";
import { loadCompanyBrand, sendCompanyInvite } from "@/lib/company/invite";
import { atRisk, headline, istWeekStart, PROBLEM_LABEL } from "@/lib/company/journey";
import type { CompanyBrand } from "@/lib/company/brand";
import type { Db } from "@/lib/db/client";
import { companyWeeklySummaryEmail, sendMail } from "@/lib/mail";

/**
 * The two automatic company emails (user, 4 Dec 2026), run once a day by
 * /api/cron/company-activity. Each company can switch either off on Insights.
 *
 *   Invite reminder   to someone who hasn't signed in: 3 days after they were
 *                     added, then 3 days after the last email, at most 2 in all,
 *                     only within 30 days of being added, and never to an
 *                     address that bounced. Each one is a fresh setup link,
 *                     like Resend. The send is claimed (a pending row) before
 *                     it goes, so a second run the same day finds it.
 *
 *   Monday summary    to each admin who hasn't turned off account emails,
 *                     once per company per week: the week row is claimed first.
 */

export const REMIND_AFTER_DAYS = 3;
export const MAX_AUTO_REMINDERS = 2;
export const REMIND_WITHIN_DAYS = 30;

interface Due { company_id: string; email: string; name: string | null; admin: boolean }

/** Who is due an invite reminder right now. */
export async function dueInviteReminders(sql: Pick<Db, "rows">, now = new Date()): Promise<Due[] | null> {
  const { data, error } = await sql.rows<Due>`
    select m.company_id, m.email, m.name,
           exists (select 1 from course.company_member_roles r where r.company_id = m.company_id and r.email = m.email and r.role = 'admin') as admin
      from course.company_members m
      join course.companies c on c.id = m.company_id
     where c.auto_invite_reminders
       and m.removed_at is null
       and m.added_at <= ${now.toISOString()}::timestamptz - make_interval(days => ${REMIND_AFTER_DAYS})
       and m.added_at >= ${now.toISOString()}::timestamptz - make_interval(days => ${REMIND_WITHIN_DAYS})
       and not exists (select 1 from course.company_member_days d where d.company_id = m.company_id and d.email = m.email)
       and not exists (select 1 from course.company_setup_links k where k.company_id = m.company_id and k.email = m.email and k.used_at is not null)
       -- Signs they joined before sign-ins were recorded (0119): a password, or work in the course.
       and not exists (select 1 from course.company_passwords pw where pw.email = m.email)
       and not exists (select 1 from course.lesson_checks c where c.email = m.email)
       -- Asked for a sign-in code: they found the way in, so no reminder.
       and not exists (select 1 from course.company_signin_codes sc where sc.email = m.email)
       and (select count(*) from course.company_invite_sends s
             where s.company_id = m.company_id and s.email = m.email and s.kind = 'auto_reminder') < ${MAX_AUTO_REMINDERS}
       and not exists (select 1 from course.company_invite_sends s
                        where s.company_id = m.company_id and s.email = m.email
                          and s.sent_at > ${now.toISOString()}::timestamptz - make_interval(days => ${REMIND_AFTER_DAYS}))
       and coalesce((select s.outcome <> 'skipped' and coalesce(s.delivery, '') not in ('bounced', 'complained')
                       from course.company_invite_sends s
                      where s.company_id = m.company_id and s.email = m.email
                      order by s.sent_at desc limit 1), true)
     order by m.company_id, m.added_at
     limit 500
  `;
  return error ? null : (data ?? []);
}

/** Sends every invite reminder that's due. */
export async function sendInviteReminders(sql: Db, now = new Date()): Promise<{ sent: number; failed: number } | null> {
  const due = await dueInviteReminders(sql, now);
  if (!due) return null;
  const brands = new Map<string, CompanyBrand | null>();
  let sent = 0, failed = 0;
  for (const d of due) {
    // Claimed first: a second run, or two at once, sees this row and skips the person.
    const eventId = randomUUID();
    if (!(await recordInviteSend(sql, { companyId: d.company_id, email: d.email, kind: "auto_reminder", eventId, outcome: "pending" }))) { failed += 1; continue; }
    if (!brands.has(d.company_id)) brands.set(d.company_id, await loadCompanyBrand(sql, d.company_id));
    const company = brands.get(d.company_id);
    if (!company) {
      await recordInviteSend(sql, { companyId: d.company_id, email: d.email, kind: "auto_reminder", eventId, outcome: "failed", reason: "company brand not read" });
      failed += 1;
      continue;
    }
    const ok = await sendCompanyInvite({ companyId: d.company_id, email: d.email, name: d.name, company, role: d.admin ? "admin" : "employee", resend: true, kind: "auto_reminder", eventId });
    if (ok) sent += 1; else failed += 1;
  }
  return { sent, failed };
}

/** A stable UUID-shaped key for one mail, so the mailer sends it once however often the job runs. */
const stableKey = (s: string) => {
  const h = createHash("sha256").update(s).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
};

/** True on Monday, India time. */
export const isMondayIst = (now: Date) => new Date(now.getTime() + 5.5 * 3600000).getUTCDay() === 1;

/** The Monday summary to each company's admins, once a week. */
export async function sendWeeklySummaries(sql: Db, now = new Date()): Promise<{ companies: number; sent: number; failed: number } | null> {
  const week = istWeekStart(now);
  const companies = await sql.rows<{ id: string; slug: string; name: string }>`
    select c.id, c.slug, c.name from course.companies c
     where c.weekly_summary
       and exists (select 1 from course.company_members m where m.company_id = c.id and m.removed_at is null)
       and not exists (select 1 from course.company_weekly_summaries w where w.company_id = c.id and w.week = ${week}::date)
  `;
  if (companies.error) return null;
  let done = 0, sent = 0, failed = 0;
  for (const c of companies.data ?? []) {
    const claim = await sql.run`
      insert into course.company_weekly_summaries (company_id, week) values (${c.id}::uuid, ${week}::date) on conflict do nothing
    `;
    if (claim.error || !claim.data) continue;
    done += 1;
    // The whole company's view, as an admin sees it; no one's own row is involved.
    const viewer: CompanyMember = { email: "", roles: ["admin"], teamId: null, leadTeamId: null, companyId: c.id, companySlug: c.slug, companyName: c.name };
    const [data, brand, admins] = await Promise.all([
      loadJourneys(sql, viewer, now),
      loadCompanyBrand(sql, c.id),
      sql.rows<{ email: string; name: string | null }>`
        select m.email, m.name from course.company_members m
         where m.company_id = ${c.id}::uuid and m.removed_at is null and m.account_updates
           and exists (select 1 from course.company_member_roles r where r.company_id = m.company_id and r.email = m.email and r.role = 'admin')
      `,
    ]);
    if (!data || !brand || admins.error) { failed += 1; continue; }
    const h = headline(data.people);
    const risky = atRisk(data.people);
    let ok = 0;
    for (const a of admins.data ?? []) {
      const mail = companyWeeklySummaryEmail({
        name: a.name, company: brand,
        weekOf: new Date(`${week}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" }),
        people: h.people, joined: h.joined, activeThisWeek: h.activeThisWeek, completed: h.completed,
        attention: risky.slice(0, 5).map((p) => ({ who: p.name ?? p.email, why: PROBLEM_LABEL[p.problem!] })),
        attentionTotal: risky.length,
        insightsUrl: `${site.url}/org/${c.slug}/insights`, siteUrl: site.url, supportEmail: grievance.email,
      });
      const { fromName, ...content } = mail;
      const r = await sendMail({ to: { email: a.email, ...(a.name ? { name: a.name } : {}) }, fromName, ...content, kind: "company.weekly_summary", idempotencyKey: stableKey(`weekly:${c.id}:${week}:${a.email}`) })
        .catch(() => ({ ok: false as const, reason: "error" }));
      if (r.ok) { ok += 1; sent += 1; } else failed += 1;
    }
    await sql.run`update course.company_weekly_summaries set sent = ${ok} where company_id = ${c.id}::uuid and week = ${week}::date`;
  }
  return { companies: done, sent, failed };
}
