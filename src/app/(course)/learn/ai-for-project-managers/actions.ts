"use server";

import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { currentEmail, signIn } from "@/auth";
import { PM_ENROLLED_COOKIE } from "@/components/hr-app/model";

const COURSE = "/learn/ai-for-project-managers";

/** Google sign-in from the AI for Project Managers course; it comes back to the course, not the dashboard. */
export async function pmSignIn() {
  await signIn("google", { redirectTo: COURSE });
}

/** "Enroll free" on the overview, as AI for HR's: remembered in this browser for a year, with Google first when signed out. */
export async function enrollPm() {
  (await cookies()).set(PM_ENROLLED_COOKIE, "1", {
    path: COURSE, maxAge: 60 * 60 * 24 * 365, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
  });
  if (await currentEmail()) redirect(COURSE, RedirectType.replace);
  await signIn("google", { redirectTo: COURSE });
}
