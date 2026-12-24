"use server";

import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { currentEmail, signIn } from "@/auth";
import { HR_ENROLLED_COOKIE } from "@/components/hr-app/model";

const COURSE = "/learn/ai-for-hr";

/** Google sign-in from the AI for HR course; it comes back to the course, not the dashboard. */
export async function hrSignIn() {
  await signIn("google", { redirectTo: COURSE });
}

/**
 * "Enroll free" on the overview. Remembered in this browser for a year, as the
 * promises are; once Day 1's quiz has been tried, the learner's saved progress
 * says it on every device. Signed out, Google comes first and returns to the
 * course, already enrolled.
 */
export async function enrollHr() {
  (await cookies()).set(HR_ENROLLED_COOKIE, "1", {
    path: COURSE, maxAge: 60 * 60 * 24 * 365, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
  });
  if (await currentEmail()) redirect(COURSE, RedirectType.replace);
  await signIn("google", { redirectTo: COURSE });
}
