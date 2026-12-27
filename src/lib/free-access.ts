import { ANALYST_COURSE } from "@/lib/analyst-course";
import type { Db } from "@/lib/db/client";
import { SD_COURSE } from "@/lib/sd-offer";
import { SUBSCRIPTION, SUBSCRIPTION_NAME } from "@/lib/subscription";

/**
 * Courses an owner can open for someone without payment, from Admin ›
 * Internship. A free seat is a course.enrollments row with source 'grant' and
 * no payment, so it opens the course like a bought one but never counts as a
 * sale and never earns a refund.
 */
export const FREE_COURSES = {
  [SD_COURSE]: "System Design",
  [ANALYST_COURSE]: "Data Analyst",
  [SUBSCRIPTION]: `${SUBSCRIPTION_NAME} (every course)`,
} as const;

export type FreeCourse = keyof typeof FREE_COURSES;

export const isFreeCourse = (v: unknown): v is FreeCourse => typeof v === "string" && Object.hasOwn(FREE_COURSES, v);

export interface FreeSeat {
  email: string;
  name: string | null;
  course: FreeCourse;
  /** When they first got a seat on this course. */
  since: string;
}

/**
 * Opens a course for this email, free. A seat they already hold is left
 * exactly as it is, so a paid one can never turn into a grant: no row comes
 * back then. A refunded or taken-back seat opens again, and is cut loose from
 * its old payment so a late refund webhook can't close it.
 */
export function grantSeat(sql: Pick<Db, "row">, email: string, course: FreeCourse) {
  return sql.row<{ id: string }>`
    insert into course.enrollments (email, user_id, course, source)
    select g.email, u.id, g.course, 'grant'
      from (select ${email}::text as email, ${course}::text as course) g
      left join public."User" u on u.email = g.email
    on conflict (email, course) do update
      set status = 'active', source = 'grant', payment_id = null, updated_at = now()
      where enrollments.status <> 'active'
    returning id
  `;
}

/** Closes a free seat. Only ever a granted one: a paid seat ends through a refund. Their progress is kept. */
export function revokeSeat(sql: Pick<Db, "row">, email: string, course: FreeCourse) {
  return sql.row<{ id: string }>`
    update course.enrollments set status = 'revoked', updated_at = now()
     where email = ${email} and course = ${course} and source = 'grant' and status = 'active'
    returning id
  `;
}
