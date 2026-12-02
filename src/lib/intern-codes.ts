import "server-only";
import type { Db } from "@/lib/db/client";
import { internCodeOf, makeInternCode } from "@/lib/internship";

/**
 * The intern behind a code, if it's live. An old code they had before (see
 * course.intern_code_aliases) still finds them, and returns their current
 * code so new visits and sales are recorded under it.
 * `error.code` 42P01 means a migration hasn't run.
 */
export function findInternCode(sql: Db, code: string) {
  return sql.row<{ code: string; email: string }>`
    select c.code, c.email from course.intern_codes c
     where c.active and (c.code = ${code} or c.email = (select a.email from course.intern_code_aliases a where a.code = ${code}))
     order by (c.code = ${code}) desc
     limit 1
  `;
}

/** The live intern code of whoever made this coupon, when an intern with a link made it. */
export function couponMakerInternCode(sql: Db, coupon: string) {
  return sql.row<{ code: string; email: string }>`
    select ic.code, ic.email from course.sd_coupons c
      join course.intern_codes ic on ic.email = c.created_by and ic.active
     where c.code = ${coupon}
  `;
}

/** A code for this person: their existing one, or a new random one. */
export async function ensureInternCode(sql: Db, p: { email: string; name: string; by: string }): Promise<string | null> {
  const { data: have, error } = await sql.row<{ code: string }>`select code from course.intern_codes where email = ${p.email}`;
  if (error) return null;
  if (have) {
    await sql.run`update course.intern_codes set active = true where email = ${p.email}`;
    return have.code;
  }
  for (let i = 0; i < 8; i++) {
    const code = internCodeOf(makeInternCode());
    if (!code) continue;
    // Never reuse a code someone had before: their old links still point at them.
    const { data } = await sql.row<{ code: string }>`
      insert into course.intern_codes (code, email, created_by)
      select ${code}, ${p.email}, ${p.by}
       where not exists (select 1 from course.intern_code_aliases where code = ${code})
      on conflict do nothing returning code
    `;
    if (data) return data.code;
  }
  return null;
}
