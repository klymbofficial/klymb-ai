"use server";

import { headers } from "next/headers";
import { courseReturn } from "@/lib/course-attribution";

import { signIn } from "@/auth";
import { campaignOf } from "@/lib/sd-offer";
import { VIBE_PATH } from "@/lib/vibe-course";

/** Google sign-in from the Vibe Code to Production overview; it comes back to the course, where they pay, with the ad or link they came from. */
export async function vibeSignIn(form: FormData) {
  const campaign = campaignOf(form.get("campaign"));
  await signIn("google", { redirectTo: courseReturn(campaign ? `${VIBE_PATH}?utm_campaign=${campaign}` : VIBE_PATH, await headers()) });
}
