"use server";

import { signIn } from "@/auth";

/** Google sign-in from the AI for HR course; it comes back to the course, not the dashboard. */
export async function hrSignIn() {
  await signIn("google", { redirectTo: "/learn/ai-for-hr" });
}
