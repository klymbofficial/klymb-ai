"use server";

import { signIn } from "@/auth";
import { HACKATHON, hackathonBySlug } from "@/data/hackathon";
import { certificateIdOf, hackathonCertificatePath } from "@/lib/certificate";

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

/** Google sign-in from a certificate's page, back to that certificate, so its owner can correct their name. */
export async function signInForCertificate(form: FormData) {
  const id = certificateIdOf(form.get("id"));
  await signIn("google", { redirectTo: id ? hackathonCertificatePath(id) : "/hackathons" });
}
