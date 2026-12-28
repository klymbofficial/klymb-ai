"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { currentEmail } from "@/auth";
import { ALL_HACKATHONS, HACKATHON, hackathonBySlug, rosterOpen, type HackathonConfig } from "@/data/hackathon";
import { LINK_COOKIE, linkFromCookie } from "@/lib/hackathon-links";
import { addInterest, createTeam, currentPhase, joinTeam, publishedResults, removeMember, saveEntry } from "@/lib/hackathon";
import { PREVIEW_STAGE_COOKIE, previewStageAllowed, previewStageFrom } from "@/lib/hackathon-preview";
import { normaliseTeamCode, parseEntry, parseMemberDetails, type DetailErrors, type EntryErrors } from "@/lib/hackathon-validate";
import { checkRateLimit } from "@/lib/rate-limit";

/** `href`: where the person should go instead, shown as a link beside the message. */
export type FormResult = { ok?: boolean; message?: string; href?: string; errors?: DetailErrors & EntryErrors; values?: Record<string, string> } | null;

const typed = (form: FormData) =>
  Object.fromEntries([...form.entries()].filter((e): e is [string, string] => typeof e[1] === "string" && !e[0].startsWith("$")).map(([k, v]) => [k, v.slice(0, 600)]));

function hackathonFrom(value: FormDataEntryValue | string | null): HackathonConfig | null {
  if (value == null || value === "") return HACKATHON;
  return typeof value === "string" ? hackathonBySlug(value) : null;
}

async function phase(hackathon: HackathonConfig) {
  return currentPhase(hackathon, (await publishedResults(hackathon)).length > 0);
}

function refresh(hackathon: HackathonConfig) {
  revalidatePath("/learn/hackathon");
  revalidatePath("/hackathons");
  revalidatePath(`/hackathons/${hackathon.slug}`);
  revalidatePath("/learn");
}

/** Registers solo, as a new team's leader, or into a team by its code. */
export async function registerForHackathon(_: FormResult, form: FormData): Promise<FormResult> {
  const hackathon = hackathonFrom(form.get("hackathonSlug"));
  if (!hackathon) return { message: "That hackathon could not be found." };
  const email = await currentEmail();
  if (!email) return { message: "Log in again to register." };
  if ((await phase(hackathon)) !== "registration") return { message: "Registration isn't open right now." };
  const { details, errors } = parseMemberDetails(form);
  const mode = form.get("mode") === "join" ? "join" : "create";
  const code = mode === "join" ? normaliseTeamCode(form.get("code")) : null;
  if (mode === "join" && !code) errors.code = "Enter the 6-character team code.";
  const teamName = typeof form.get("teamName") === "string" ? String(form.get("teamName")).trim().slice(0, 60) : "";
  if (Object.keys(errors).length) return { errors, message: "Check the fields marked above.", values: typed(form) };
  const limit = await checkRateLimit(`hackathon_register:${hackathon.eventId}`, { limit: 20, windowMinutes: 60, identity: email });
  if (!limit.allowed) return { message: "Too many tries in an hour. Please wait a few minutes.", values: typed(form) };
  // Credit the person to the college link they opened, if any (each person their own).
  details.sourceLink = await linkFromCookie((await cookies()).get(LINK_COOKIE)?.value);
  const result = mode === "join" ? await joinTeam(email, details, code!, hackathon) : await createTeam(email, details, teamName, hackathon);
  if (!result.ok) return { message: result.message, href: result.href, values: typed(form) };
  refresh(hackathon);
  return { ok: true };
}

/** A leader removing a teammate, or a member leaving, until the roster locks. */
export async function removeFromTeam(memberId: string, hackathonSlug = HACKATHON.slug): Promise<{ ok: boolean; message?: string }> {
  const hackathon = hackathonFrom(hackathonSlug);
  if (!hackathon) return { ok: false, message: "That hackathon could not be found." };
  const email = await currentEmail();
  if (!email) return { ok: false, message: "Log in again." };
  const p = await phase(hackathon);
  if (!rosterOpen(Date.now(), hackathon.rosterLockUtc) || p === "live" || p === "judging" || p === "results") return { ok: false, message: "The team roster is locked now." };
  const result = await removeMember(email, memberId, hackathon);
  if (result.ok) refresh(hackathon);
  return result.ok ? { ok: true } : { ok: false, message: result.message };
}

/** The team's submission, while the build window is open. */
export async function submitHackathonEntry(_: FormResult, form: FormData): Promise<FormResult> {
  const hackathon = hackathonFrom(form.get("hackathonSlug"));
  if (!hackathon) return { message: "That hackathon could not be found." };
  const email = await currentEmail();
  if (!email) return { message: "Log in again to submit." };
  if ((await phase(hackathon)) !== "live") return { message: "Submissions are only open during the build window." };
  const { entry, errors } = parseEntry(form, hackathon.briefs.map((b) => b.id), hackathon.entryFields);
  if (Object.keys(errors).length) return { errors, message: "Check the fields marked above.", values: typed(form) };
  const limit = await checkRateLimit(`hackathon_entry:${hackathon.eventId}`, { limit: 30, windowMinutes: 60, identity: email });
  if (!limit.allowed) return { message: "Too many saves in an hour. Please wait a few minutes.", values: typed(form) };
  const result = await saveEntry(email, entry, hackathon);
  if (!result.ok) return { message: result.message, values: typed(form) };
  refresh(hackathon);
  return { ok: true };
}

/** "Tell me when it opens." */
export async function notifyMeAboutHackathon(hackathonSlug = HACKATHON.slug): Promise<{ ok: boolean }> {
  const hackathon = hackathonFrom(hackathonSlug);
  if (!hackathon) return { ok: false };
  const email = await currentEmail();
  if (!email) return { ok: false };
  const ok = await addInterest(email, hackathon);
  if (ok) refresh(hackathon);
  return { ok };
}

/**
 * The preview stage switch (lib/hackathon-preview): forces the stage in this
 * browser, or with "real" goes back to the dates. Does nothing on production.
 */
export async function setHackathonPreviewStage(form: FormData): Promise<void> {
  if (!previewStageAllowed()) return;
  const store = await cookies();
  const stage = previewStageFrom(String(form.get("stage") ?? ""));
  if (stage) store.set(PREVIEW_STAGE_COOKIE, stage, { path: "/", httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 7 });
  else store.delete(PREVIEW_STAGE_COOKIE);
  for (const h of ALL_HACKATHONS) refresh(h);
}

