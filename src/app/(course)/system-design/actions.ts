"use server";

import { headers } from "next/headers";
import { courseReturn } from "@/lib/course-attribution";

import { signIn, signOut } from "@/auth";
import { couponOf } from "@/lib/sd-coupons";
import { campaignOf, offerPath, refOf } from "@/lib/sd-offer";

/** Tapping Claim while signed out. Google gives us the email, and they come back to finish the claim. */
export async function offerSignIn(form: FormData) {
  await signIn("google", { redirectTo: courseReturn(offerPath(campaignOf(form.get("campaign")), true, refOf(form.get("ref")), couponOf(form.get("coupon")), form.get("english") === "1"), await headers()) });
}

/** "Use a different account": drop this Google session and return to the offer. */
export async function offerSwitchAccount(form: FormData) {
  await signOut({ redirectTo: courseReturn(offerPath(campaignOf(form.get("campaign")), false, refOf(form.get("ref")), couponOf(form.get("coupon")), form.get("english") === "1"), await headers()) });
}
