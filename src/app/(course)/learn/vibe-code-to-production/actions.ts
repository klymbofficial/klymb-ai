"use server";

import { signIn } from "@/auth";
import { VIBE_PATH } from "@/lib/vibe-course";

/** Google sign-in from the Vibe Code to Production overview; it comes back to the course, where they pay. */
export async function vibeSignIn() {
  await signIn("google", { redirectTo: VIBE_PATH });
}
