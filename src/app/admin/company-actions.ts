"use server";

import { revalidatePath } from "next/cache";
import { getAdmin } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/audit";
import { brandColor, companyName, companySlug, firstHrBlocked, hrEmail, logoUrl, deleteBlocked, personName, resendBlocked, resendSentMessage, seatCount } from "@/lib/admin/companies";
import { parseDisplay } from "@/lib/company/course-display";
import { loadCompanyBrand, sendCompanyInvite } from "@/lib/company/invite";
import { db } from "@/lib/db/client";

export type CompanyResult = { ok: true; message?: string } | { ok: false; message: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const UNAVAILABLE: CompanyResult = { ok: false, message: "Unavailable right now." };
const NOT_ALLOWED: CompanyResult = { ok: false, message: "Not authorised." };
const GONE: CompanyResult = { ok: false, message: "That company no longer exists." };

/** Any admin. A new company starts with no seats, no logo and Klymb's color. */
export async function createCompany(rawName: string, rawSlug: string): Promise<CompanyResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  const name = companyName(rawName);
  if (!name.ok) return name;
  const slug = companySlug(rawSlug);
  if (!slug.ok) return slug;

  const sql = db();
  if (!sql) return UNAVAILABLE;
  const { data, error } = await sql.row<{ id: string }>`
    insert into course.companies (name, slug) values (${name.value}, ${slug.value}) returning id
  `;
  if (error?.code === "23505") return { ok: false, message: `The URL name "${slug.value}" is already used by another company.` };
  if (error || !data) {
    console.error("company create failed:", error?.code, error?.message);
    return { ok: false, message: "That could not be saved." };
  }
  await logAdmin(admin, "company.create", data.id, { name: name.value, slug: slug.value });
  revalidatePath("/admin/companies");
  return { ok: true };
}

/** Any admin. Logo link, color and seats, saved together. */
export async function updateCompanySettings(
  id: string,
  form: { logoUrl: string; brandColor: string; seatCount: string },
): Promise<CompanyResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  if (!UUID.test(id)) return GONE;
  const logo = logoUrl(form.logoUrl);
  if (!logo.ok) return logo;
  const color = brandColor(form.brandColor);
  if (!color.ok) return color;

  const sql = db();
  if (!sql) return UNAVAILABLE;
  const { data: current, error: readError } = await sql.row<{ members: number; logo_url: string | null; brand_color: string | null; seat_count: number }>`
    select c.logo_url, c.brand_color, c.seat_count,
           (select count(*)::int from course.company_members m where m.company_id = c.id and m.removed_at is null) as members
      from course.companies c where c.id = ${id}
  `;
  if (readError) return UNAVAILABLE;
  if (!current) return GONE;
  const seats = seatCount(form.seatCount, current.members);
  if (!seats.ok) return seats;

  // The seat rule is checked again inside the update, so a member added
  // since the read above can't leave the company over its seats.
  const { data: count, error } = await sql.run`
    update course.companies
       set logo_url = ${logo.value}, brand_color = ${color.value}, seat_count = ${seats.value}
     where id = ${id}
       and ${seats.value} >= (select count(*) from course.company_members m where m.company_id = ${id} and m.removed_at is null)
  `;
  if (error) {
    console.error("company update failed:", error.code, error.message);
    return { ok: false, message: "That could not be saved." };
  }
  if (!count) return { ok: false, message: "Someone joined the company meanwhile. Reload and check the seats." };

  const changed: Record<string, unknown> = {};
  if (current.logo_url !== logo.value) changed.logo_url = logo.value;
  if (current.brand_color !== color.value) changed.brand_color = color.value;
  if (current.seat_count !== seats.value) changed.seat_count = { from: current.seat_count, to: seats.value };
  if (Object.keys(changed).length) await logAdmin(admin, "company.update", id, changed);

  revalidatePath("/admin/companies");
  return { ok: true };
}

/**
 * Any admin. Which courses the company's Upskill page shows, as coming soon
 * or not at all (0127). Only Coming soon and Hide are stored.
 */
export async function updateCourseDisplay(id: string, form: Record<string, string>): Promise<CompanyResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  if (!UUID.test(id)) return GONE;
  const display = parseDisplay(form);
  if (!display.ok) return display;

  const sql = db();
  if (!sql) return UNAVAILABLE;
  const { data: count, error } = await sql.run`
    update course.companies set course_display = ${JSON.stringify(display.value)}::jsonb where id = ${id}
  `;
  if (error) {
    console.error("company courses update failed:", error.code, error.message);
    return { ok: false, message: "That could not be saved." };
  }
  if (!count) return GONE;
  await logAdmin(admin, "company.courses", id, { course_display: display.value });
  revalidatePath("/admin/companies");
  return { ok: true };
}

/**
 * Any admin, and only while the company has no admin of its own yet. After
 * that the company's admin manages their own people. Needs a free seat. The
 * email may be a Klymb learner or in another company already.
 */
export async function addFirstHr(id: string, rawEmail: string, rawName: string): Promise<CompanyResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  if (!UUID.test(id)) return GONE;
  const email = hrEmail(rawEmail);
  if (!email.ok) return email;
  const name = personName(rawName);

  const sql = db();
  if (!sql) return UNAVAILABLE;
  const { data: c, error: readError } = await sql.row<{
    name: string; logo_url: string | null; brand_color: string | null;
    seat_count: number; members: number; has_hr: boolean; in_company: boolean;
  }>`
    select c.name, c.logo_url, c.brand_color, c.seat_count,
           (select count(*)::int from course.company_members m where m.company_id = c.id and m.removed_at is null) as members,
           -- company_members.role is 'hr' for every admin (kept so by migration 0072's trigger).
           exists (select 1 from course.company_members m where m.company_id = c.id and m.role = 'hr' and m.removed_at is null) as has_hr,
           exists (select 1 from course.company_members m where m.company_id = c.id and m.email = ${email.value}) as in_company
      from course.companies c where c.id = ${id}
  `;
  if (readError) return UNAVAILABLE;
  if (!c) return GONE;
  const blocked = firstHrBlocked({ seatCount: c.seat_count, members: c.members, hasHr: c.has_hr, inCompany: c.in_company });
  if (blocked) return { ok: false, message: blocked };

  // The same rules again inside the insert, so nothing changed since the read
  // above can slip through. (Two admins adding HR in the same instant could
  // still both succeed; rare enough for an admin-only form.)
  const { data: count, error } = await sql.scalar<number>`
    with added as (
      insert into course.company_members (email, company_id, role, name)
      select ${email.value}, c.id, 'hr', ${name}
        from course.companies c
       where c.id = ${id}
         and (select count(*) from course.company_members m where m.company_id = c.id and m.removed_at is null) < c.seat_count
         and not exists (select 1 from course.company_members m where m.company_id = c.id and m.role = 'hr' and m.removed_at is null)
      returning email, company_id
    ), granted as (
      insert into course.company_member_roles (company_id, email, role, granted_by)
      select company_id, email, 'admin', ${admin.email} from added
      returning 1
    )
    select count(*)::int from added
  `;
  if (error?.code === "23505") return { ok: false, message: "That email is already in this company." };
  if (error) {
    console.error("company admin add failed:", error.code, error.message);
    return { ok: false, message: "That could not be saved." };
  }
  if (!count) return { ok: false, message: "Something changed meanwhile. Reload and try again." };
  await logAdmin(admin, "company.hr_add", id, { email: email.value, role: "admin", ...(name ? { name } : {}) });

  // Adding them has worked by now; the email is a courtesy and never undoes it.
  const sent = await sendCompanyInvite({
    companyId: id, email: email.value, name, role: "admin",
    company: (await loadCompanyBrand(sql, id)) ?? { name: c.name, logoUrl: c.logo_url, brandColor: c.brand_color },
  });

  revalidatePath("/admin/companies");
  return {
    ok: true,
    message: sent
      ? `${email.value} is the company's admin and has been sent a welcome email to set up their account.`
      : `${email.value} is the company's admin. The welcome email couldn't be sent just now; it can be resent from the company's People page.`,
  };
}

/**
 * Any admin. Sends the first company admin's welcome email again, for when it
 * was lost or its link ran out. A new 7-day link is issued and their older
 * unused one stops working (issueSetupLink). Also after they've set up: the
 * link then lets them choose a new password.
 */
export async function resendFirstHrInvite(id: string): Promise<CompanyResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  if (!UUID.test(id)) return GONE;

  const sql = db();
  if (!sql) return UNAVAILABLE;
  const { data: c, error: readError } = await sql.row<{
    name: string; logo_url: string | null; brand_color: string | null;
    hr_email: string | null; hr_name: string | null; set_up: boolean | null;
  }>`
    select c.name, c.logo_url, c.brand_color, hr.email as hr_email, hr.name as hr_name, hr.set_up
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
     where c.id = ${id}
  `;
  if (readError) return UNAVAILABLE;
  if (!c) return GONE;
  const blocked = resendBlocked({ email: c.hr_email });
  if (blocked || !c.hr_email) return { ok: false, message: blocked ?? "This company has no admin yet." };

  const sent = await sendCompanyInvite({
    companyId: id, email: c.hr_email, name: c.hr_name, role: "admin", resend: true,
    company: (await loadCompanyBrand(sql, id)) ?? { name: c.name, logoUrl: c.logo_url, brandColor: c.brand_color },
  });
  await logAdmin(admin, "company.hr_invite_resend", id, { email: c.hr_email, delivered: sent, was_set_up: !!c.set_up });

  revalidatePath("/admin/companies");
  return sent
    ? { ok: true, message: resendSentMessage(c.hr_email, !!c.set_up) }
    : { ok: false, message: `The invite to ${c.hr_email} couldn't be sent just now. Try again in a few minutes.` };
}

/**
 * Any admin. Deletes a company for good: its people lose access and
 * everything in its workspace goes with it (on delete cascade). Not once it
 * has hiring tests or candidate results, which the database keeps for good.
 * The audit log keeps the record of the company and its deletion.
 */
export async function deleteCompany(id: string): Promise<CompanyResult> {
  const admin = await getAdmin();
  if (!admin) return NOT_ALLOWED;
  if (!UUID.test(id)) return GONE;

  const sql = db();
  if (!sql) return UNAVAILABLE;
  const { data: c, error: readError } = await sql.row<{ name: string; slug: string; members: number; has_hiring: boolean }>`
    select c.name, c.slug,
           (select count(*)::int from course.company_members m where m.company_id = c.id and m.removed_at is null) as members,
           (exists (select 1 from course.hiring_batches b where b.company_id = c.id)
            or exists (select 1 from course.catalog_items i where i.owner_company_id = c.id)) as has_hiring
      from course.companies c where c.id = ${id}
  `;
  if (readError) return UNAVAILABLE;
  if (!c) return GONE;
  const blocked = deleteBlocked({ hasHiring: c.has_hiring });
  if (blocked) return { ok: false, message: blocked };

  // The hiring check again inside the delete, so a test made since the read
  // above stops it. The company's own library questions don't cascade, so
  // they go in the same statement.
  const { data: gone, error } = await sql.scalar<number>`
    with questions as (
      delete from course.library_questions q
       where q.owner_company_id = ${id}
         and not exists (select 1 from course.hiring_batches b where b.company_id = ${id})
         and not exists (select 1 from course.catalog_items i where i.owner_company_id = ${id})
    ), gone as (
      delete from course.companies c
       where c.id = ${id}
         and not exists (select 1 from course.hiring_batches b where b.company_id = c.id)
         and not exists (select 1 from course.catalog_items i where i.owner_company_id = c.id)
      returning 1
    )
    select count(*)::int from gone
  `;
  // P0001: a locked hiring record (assessment_versions_frozen and the like); 23503: something else still points at it.
  if (error?.code === "P0001" || error?.code === "23503") return { ok: false, message: deleteBlocked({ hasHiring: true })! };
  if (error) {
    console.error("company delete failed:", error.code, error.message);
    return { ok: false, message: "That could not be deleted." };
  }
  if (!gone) return { ok: false, message: "Something changed meanwhile. Reload and try again." };
  await logAdmin(admin, "company.delete", id, { name: c.name, slug: c.slug, members: c.members });

  revalidatePath("/admin/companies");
  return { ok: true, message: `${c.name} was deleted.` };
}
