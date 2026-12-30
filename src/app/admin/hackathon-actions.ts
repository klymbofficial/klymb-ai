"use server";

import { revalidatePath } from "next/cache";
import { getAdmin } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/audit";
import { createLink, saveResults, saveScore } from "@/lib/admin/hackathon";
import { saveContestCounts } from "@/lib/hackathon-posts";
import { hackathonBySlug } from "@/data/hackathon";
import { canManageCollegeLinks, normaliseLinkSlug, parseCount, parseMark } from "@/lib/hackathon-validate";

export type AdminResult = { ok: true } | { ok: false; message: string };

/** One judge's marks for one team, out of 10 on each criterion. */
export async function scoreHackathonTeam(teamId: string, form: FormData): Promise<AdminResult> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, message: "Not authorised." };
  const product = parseMark(form.get("product")), prompting = parseMark(form.get("prompting")), polish = parseMark(form.get("polish"));
  if (product == null || prompting == null || polish == null) return { ok: false, message: "Give each criterion a whole number from 0 to 10." };
  const comment = typeof form.get("comment") === "string" ? String(form.get("comment")).trim().slice(0, 1000) : "";
  if (!(await saveScore(admin.email, teamId, { product, prompting, polish, comment }))) return { ok: false, message: "That could not be saved." };
  await logAdmin(admin, "hackathon.score", teamId, { product, prompting, polish });
  revalidatePath("/admin/hackathon");
  return { ok: true };
}

/** The winners, as a draft or published on /hackathons. */
export async function setHackathonResults(form: FormData): Promise<AdminResult> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, message: "Not authorised." };
  const places = [1, 2, 3].flatMap((place) => {
    const teamId = form.get(`team-${place}`);
    const title = String(form.get(`title-${place}`) ?? "").trim().slice(0, 60) || ["Winner", "Runner-up", "Third place"][place - 1];
    return typeof teamId === "string" && teamId ? [{ place, teamId, title }] : [];
  });
  if (new Set(places.map((p) => p.teamId)).size !== places.length) return { ok: false, message: "A team can only take one place." };
  const publish = form.get("publish") === "1";
  const hackathon = hackathonBySlug(String(form.get("event") ?? ""));
  if (!hackathon) return { ok: false, message: "That hackathon could not be found." };
  if (!(await saveResults(places, publish, hackathon))) return { ok: false, message: "That could not be saved." };
  await logAdmin(admin, "hackathon.results", null, { event: hackathon.eventId, places: places.map((p) => p.teamId), publish });
  revalidatePath("/admin/hackathon");
  revalidatePath("/hackathons");
  return { ok: true };
}

/** A college link, klymb.ai/h/<slug>: the college's name, and a short name for the link (made from the name when left blank). */
export async function createHackathonLink(form: FormData): Promise<AdminResult & { slug?: string }> {
  const admin = await getAdmin();
  if (!admin || !canManageCollegeLinks(admin.email)) return { ok: false, message: "Not authorised." };
  const label = String(form.get("label") ?? "").replace(/\s+/g, " ").trim().slice(0, 160);
  if (label.length < 2) return { ok: false, message: "Enter the college's name." };
  const typed = String(form.get("slug") ?? "").trim();
  const slug = normaliseLinkSlug(typed || label);
  if (!slug) return { ok: false, message: "Enter a short name for the link, like abes-college." };
  const made = await createLink(slug, label, admin.email);
  if (!made.ok) return made;
  await logAdmin(admin, "hackathon.link", slug, { label });
  revalidatePath("/admin/hackathon");
  return { ok: true, slug };
}

/** One LinkedIn contest post's engagement, typed in from LinkedIn. */
export async function countHackathonPost(id: string, postUrl: string, form: FormData): Promise<AdminResult> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, message: "Not authorised." };
  const reactions = parseCount(form.get("reactions")), comments = parseCount(form.get("comments")), reposts = parseCount(form.get("reposts"));
  if (reactions == null || comments == null || reposts == null) return { ok: false, message: "Fill in all three with whole numbers. Use 0 for none." };
  if (!(await saveContestCounts(id, postUrl, { reactions, comments, reposts }, admin.email))) return { ok: false, message: "Not saved. Reload the page: the post may have changed." };
  await logAdmin(admin, "hackathon.post_counts", id, { postUrl, reactions, comments, reposts });
  revalidatePath("/admin/hackathon");
  return { ok: true };
}
