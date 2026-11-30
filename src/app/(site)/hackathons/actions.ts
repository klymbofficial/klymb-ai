"use server";

import { signIn } from "@/auth";
import { HACKATHON, hackathonBySlug } from "@/data/hackathon";

/**
 * Google sign-in from the hackathon page, back to its registration section.
 * Any Google account will do: registering needs no course. Backing out at
 * Google returns here too (see signInFailedPath).
 */
export async function signInForHackathon(form: FormData) {
  const requested = typeof form.get("hackathonSlug") === "string" ? String(form.get("hackathonSlug")) : "";
  const hackathon = hackathonBySlug(requested) ?? HACKATHON;
  await signIn("google", { redirectTo: `/hackathons/${hackathon.slug}#register` });
}
