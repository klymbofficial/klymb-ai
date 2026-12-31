"use server";

import { revalidatePath } from "next/cache";
import { auth, currentEmail, signIn, signOut } from "@/auth";
import { ADVANCED_PATH } from "@/data/system-design/advanced";
import { advancedPractice } from "@/data/system-design/advanced-practice";
import { advancedAccess } from "@/lib/advanced-access";
import { readPracticeSave } from "@/lib/advanced-progress";
import { savePractice } from "@/lib/advanced-progress-data";
import { normaliseEmail } from "@/lib/email";
import { releaseDevice } from "@/lib/learner/device";
import { checkRateLimit } from "@/lib/rate-limit";

/** Saves one change to the signed-in learner's Advanced practice. */
export async function saveAdvancedPractice(lesson: string, change: unknown): Promise<boolean> {
  const email = await currentEmail();
  if (!email || typeof lesson !== "string" || (await advancedAccess(email)) !== true) return false;
  const practice = advancedPractice(lesson);
  const save = practice && readPracticeSave(practice.en, change);
  if (!save) return false;
  const limit = await checkRateLimit("sd_advanced_practice", { limit: 600, windowMinutes: 60, identity: email });
  const saved = limit.allowed && (await savePractice(email, lesson, save));
  // A finished part changes the ticks and totals on every Advanced page, the open one included.
  if (saved && save.done) revalidatePath(ADVANCED_PATH, "layout");
  return saved;
}

/** Google sign-in that comes back to the lesson list. */
export async function advancedSignIn() {
  await signIn("google", { redirectTo: ADVANCED_PATH });
}

/** Signs out, freeing this device's slot, and returns here to sign in with the email they bought with. */
export async function advancedSwitchAccount() {
  const session = await auth();
  const email = normaliseEmail(session?.user?.email);
  if (email) await releaseDevice(email, session?.user?.sid);
  await signOut({ redirectTo: ADVANCED_PATH });
}
