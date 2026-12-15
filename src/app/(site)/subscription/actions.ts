"use server";

import { signIn } from "@/auth";
import { SUBSCRIPTION_PATH } from "@/lib/subscription";

/** Google sign-in that returns to the subscription page, where the form and the payment window are. */
export async function signInForSubscription() {
  await signIn("google", { redirectTo: `${SUBSCRIPTION_PATH}#join` });
}
