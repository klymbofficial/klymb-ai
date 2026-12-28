"use server";

import { auth, signIn, signOut } from "@/auth";
import { normaliseEmail } from "@/lib/email";
import { releaseDevice } from "@/lib/learner/device";
import { FEEDBACK_PATH } from "@/lib/sd-course-feedback";

/** Google sign-in that comes back to the feedback page. */
export async function feedbackSignIn() {
  await signIn("google", { redirectTo: FEEDBACK_PATH });
}

/** Signs out, freeing this device's slot, and returns here to sign in with the enrolled email. */
export async function feedbackSwitchAccount() {
  const session = await auth();
  const email = normaliseEmail(session?.user?.email);
  if (email) await releaseDevice(email, session?.user?.sid);
  await signOut({ redirectTo: FEEDBACK_PATH });
}
