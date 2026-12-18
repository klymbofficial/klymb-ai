"use server";

import { notFound, redirect } from "next/navigation";
import { signIn } from "@/auth";
import { devLandingPath, devLoginEnabled, devUserByEmail } from "@/lib/dev-login";
import { resetDevHackathons } from "@/lib/dev-login-seed";

/** Signs in as one of the fixed dev people. A 404 wherever the dev sign-in is off. */
export async function devSignIn(formData: FormData) {
  if (!devLoginEnabled()) notFound();
  const user = devUserByEmail(formData.get("email"));
  if (!user) notFound();
  await signIn("dev-login", { email: user.email, redirectTo: devLandingPath(user) });
}

/** Takes the dev people off both hackathons, then comes back here saying how it went. */
export async function devResetHackathons() {
  if (!devLoginEnabled()) notFound();
  const cleared = await resetDevHackathons();
  redirect(`/dev-login?hackathons=${cleared === null ? "failed" : cleared}`);
}
