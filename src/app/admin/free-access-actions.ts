"use server";

import { revalidatePath } from "next/cache";
import { logAdmin } from "@/lib/admin/audit";
import { getAdmin, type AdminSession } from "@/lib/admin/auth";
import { db, type Db } from "@/lib/db/client";
import { normaliseEmail } from "@/lib/email";
import { FREE_COURSES, grantSeat, isFreeCourse, revokeSeat, type FreeCourse } from "@/lib/free-access";

type Result = { ok: true; message: string } | { ok: false; message: string };
type Checked = { ok: true; admin: AdminSession; email: string; course: FreeCourse; sql: Db } | { ok: false; message: string };

/** The checks both actions share: an owner, a real email, a course we give away. */
async function check(rawEmail: string, rawCourse: string): Promise<Checked> {
  const admin = await getAdmin();
  if (!admin?.owner) return { ok: false, message: "Only an owner can change free access." };
  const email = normaliseEmail(rawEmail);
  if (!email) return { ok: false, message: "That email doesn't look right." };
  if (!isFreeCourse(rawCourse)) return { ok: false, message: "Pick a course." };
  const sql = db();
  if (!sql) return { ok: false, message: "Unavailable right now." };
  return { ok: true, admin, email, course: rawCourse, sql };
}

/** Opens a course for someone without payment. Sends no email. Owners only. */
export async function giveFreeAccess(rawEmail: string, rawCourse: string): Promise<Result> {
  const c = await check(rawEmail, rawCourse);
  if (!c.ok) return c;
  const { data, error } = await grantSeat(c.sql, c.email, c.course);
  if (error) {
    console.error("free access grant failed:", error.code, error.message);
    return { ok: false, message: "That could not be saved. Please try again." };
  }
  if (!data) return { ok: false, message: `${c.email} already has ${FREE_COURSES[c.course]}. Nothing changed.` };
  await logAdmin(c.admin, "course.free_grant", c.email, { course: c.course });
  revalidatePath("/admin/internship");
  return { ok: true, message: `${c.email} can open ${FREE_COURSES[c.course]} now.` };
}

/** Closes a course that was given for free. A paid seat is never touched. Owners only. */
export async function takeBackFreeAccess(rawEmail: string, rawCourse: string): Promise<Result> {
  const c = await check(rawEmail, rawCourse);
  if (!c.ok) return c;
  const { data, error } = await revokeSeat(c.sql, c.email, c.course);
  if (error) {
    console.error("free access revoke failed:", error.code, error.message);
    return { ok: false, message: "That could not be saved. Please try again." };
  }
  if (!data) return { ok: false, message: "They have no free seat on that course. Nothing changed." };
  await logAdmin(c.admin, "course.free_revoke", c.email, { course: c.course });
  revalidatePath("/admin/internship");
  return { ok: true, message: `Took back ${FREE_COURSES[c.course]} from ${c.email}.` };
}
