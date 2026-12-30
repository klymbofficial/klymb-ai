import "server-only";
import { getAdmin } from "@/lib/admin/auth";
import { db, type Db } from "@/lib/db/client";
import { SD_COURSE, SD_OFFER } from "@/lib/sd-offer";

export const ADVANCED_PATH = "/learn/system-design/advanced";

/**
 * Who may open Advanced System Design: everyone who bought System Design
 * before the year-end offer ended (user, 31 Dec), whatever they paid, as the
 * site promised. Seats given by hand or by a company didn't come from the
 * offer. A finisher's refund leaves their seat active, so they keep this too.
 * The team's admins can open it to check it.
 *
 * "error" when it couldn't be read: the page asks them to try again rather
 * than guessing either way.
 */
export async function advancedAccess(email: string, sql: Db | null = db()): Promise<boolean | "error"> {
  if (!sql) return "error";
  const { data, error } = await sql.rows<{ id: string }>`
    select e.id
      from course.enrollments e
      join course.payments p on p.id = e.payment_id
     where e.email = ${email} and e.course = ${SD_COURSE} and e.status = 'active'
       and e.source = 'payment' and p.created_at < ${SD_OFFER.endsAt}::timestamptz
     limit 1
  `;
  if (error) return "error";
  if (data?.length) return true;
  return !!(await getAdmin());
}
