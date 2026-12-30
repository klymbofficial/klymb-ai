"use server";

import { revalidatePath } from "next/cache";
import { currentEmail } from "@/auth";
import { POST_CONTEST, postContestStage } from "@/data/hackathon/post-contest";
import { contestPerson, saveContestPost } from "@/lib/hackathon-posts";
import { normaliseLinkedinPost } from "@/lib/hackathon-validate";
import { isLinkedinShortLink, resolveLinkedinShortLink } from "@/lib/learner/evidence";
import { checkRateLimit } from "@/lib/rate-limit";
import { safeUrl } from "@/lib/validation";

export type PostResult = {
  ok?: boolean;
  message?: string;
  errors?: { postUrl?: string; projectUrl?: string };
  values?: { postUrl: string; projectUrl: string };
} | null;

/** Saves the signed-in person's LinkedIn post, until the links close. */
export async function submitContestPost(_: PostResult, form: FormData): Promise<PostResult> {
  const typed = (k: string) => String(form.get(k) ?? "").trim().slice(0, 1000);
  const values = { postUrl: typed("postUrl"), projectUrl: typed("projectUrl") };
  if (postContestStage() !== "open") return { message: "The contest has closed, so links can't be added or changed.", values };
  const email = await currentEmail();
  if (!email) return { message: "Sign in again to submit your post.", values };
  const limit = await checkRateLimit("hackathon_post", { limit: 30, windowMinutes: 60, identity: email });
  if (!limit.allowed) return { message: "Too many tries in an hour. Please wait a few minutes.", values };
  const person = await contestPerson(email);
  if (person === "unavailable") return { message: "We couldn't reach our records just now. Your post isn't saved yet: please try again in a minute.", values };
  if (!person) return { message: "This Google account isn't registered for either hackathon.", values };

  // "Copy link to post" on a phone often gives a short lnkd.in link: follow it to the post.
  const short = /^https?:\/\//i.test(values.postUrl) ? values.postUrl : `https://${values.postUrl}`;
  const postUrl = normaliseLinkedinPost(isLinkedinShortLink(short) ? await resolveLinkedinShortLink(short) : values.postUrl);
  const projectUrl = safeUrl(values.projectUrl);
  const errors: NonNullable<PostResult>["errors"] = {};
  if (!postUrl) errors.postUrl = "That isn't a LinkedIn post link. On your post, open the ⋯ menu, choose Copy link to post, and paste it here.";
  if (!projectUrl) errors.projectUrl = "Enter your project's full link, starting with https://.";
  if (!postUrl || !projectUrl) return { errors, values };

  const saved = await saveContestPost(email, person.name, { postUrl, projectUrl });
  if (!saved.ok) {
    return saved.taken
      ? { errors: { postUrl: "Someone has already submitted this post. Submit one from your own profile." }, values }
      : { message: "Your post could not be saved. Please try again.", values };
  }
  revalidatePath(`/hackathons/${POST_CONTEST.slug}`);
  revalidatePath("/admin/hackathon");
  return { ok: true };
}
