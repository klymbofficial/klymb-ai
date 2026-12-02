"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { getAdmin } from "@/lib/admin/auth";
import { aiConfigured } from "@/lib/ai/openai-json";
import { db } from "@/lib/db/client";
import { getLesson, getRequest, listLessons, reopenProduction, saveScript, setLessonFile } from "@/lib/custom-course/data";
import { runAssess, runScript } from "@/lib/custom-course/engine";
import { readScript, textToScript } from "@/lib/custom-course/rules";
import { fileExists, isFileKey, newFileKey, uploadTarget, type FileExt } from "@/lib/custom-course/storage";

/**
 * The Klymb team's production actions for custom courses: write and review
 * each video's script, upload the finished video and subtitles, and write the
 * quizzes. Admins only.
 */

export type AdminResult = { ok: true; message?: string } | { ok: false; message: string };
const DENIED: AdminResult = { ok: false, message: "Admins only." };
const page = (requestId: string) => `/admin/custom-courses/${requestId}`;

async function ready() {
  const admin = await getAdmin();
  const sql = db();
  return admin && sql ? { admin, sql } : null;
}

export async function writeScriptAction(lessonId: string): Promise<AdminResult> {
  const c = await ready();
  if (!c) return DENIED;
  if (!aiConfigured()) return { ok: false, message: "OPENAI_API_KEY isn't set here." };
  const l = await getLesson(c.sql, lessonId);
  if (!l) return { ok: false, message: "Video not found." };
  const r = await runScript(c.sql, lessonId);
  revalidatePath(page(l.request_id));
  return r.ok ? { ok: true, message: "Script written. Check it, then approve." } : { ok: false, message: r.error ?? "The script couldn't be written." };
}

/** Writes every missing script, one after another, after the response. */
export async function writeAllScriptsAction(requestId: string, autoApprove: boolean): Promise<AdminResult> {
  const c = await ready();
  if (!c) return DENIED;
  if (!aiConfigured()) return { ok: false, message: "OPENAI_API_KEY isn't set here." };
  const lessons = (await listLessons(c.sql, requestId)).filter((l) => l.script_status === "none");
  if (!lessons.length) return { ok: true, message: "Every video already has a script." };
  const sql = c.sql;
  after(async () => {
    for (const l of lessons) await runScript(sql, l.id, autoApprove);
  });
  return { ok: true, message: `Writing ${lessons.length} script${lessons.length === 1 ? "" : "s"}. This page updates as each one arrives.` };
}

export async function saveScriptAction(lessonId: string, text: string, approve: boolean): Promise<AdminResult> {
  const c = await ready();
  if (!c) return DENIED;
  const l = await getLesson(c.sql, lessonId);
  if (!l) return { ok: false, message: "Video not found." };
  const lines = textToScript(text.slice(0, 60_000));
  if (lines.length < 2) return { ok: false, message: "The script needs at least two lines." };
  await saveScript(c.sql, lessonId, lines, approve ? "approved" : "draft");
  // A changed script makes its quiz stale; it is rewritten once the video is in.
  if (l.video_key) { const sql = c.sql; after(() => runAssess(sql, l.request_id)); }
  revalidatePath(page(l.request_id));
  return { ok: true, message: approve ? "Script approved." : "Script saved." };
}

export async function uploadTargetAction(lessonId: string, ext: FileExt): Promise<{ ok: true; key: string; url: string; headers: Record<string, string> } | { ok: false; message: string }> {
  const c = await ready();
  if (!c) return DENIED as { ok: false; message: string };
  const l = await getLesson(c.sql, lessonId);
  if (!l) return { ok: false, message: "Video not found." };
  if (ext === "mp4" && readScript(l.script).length === 0) return { ok: false, message: "Write and approve the script first: the quiz is written from it." };
  const key = newFileKey(l.request_id, l.id, ext);
  const target = await uploadTarget(key);
  if (!target) return { ok: false, message: "Storage isn't set up here (R2 write keys missing)." };
  return { ok: true, key, ...target };
}

/** After the browser has uploaded a file: checks it's there and attaches it. A video starts its quiz. */
export async function confirmFileAction(lessonId: string, which: "video" | "srt", key: string): Promise<AdminResult> {
  const c = await ready();
  if (!c) return DENIED;
  const l = await getLesson(c.sql, lessonId);
  if (!l || !isFileKey(key) || !key.includes(`/${l.id}/`)) return { ok: false, message: "That upload doesn't belong to this video." };
  if (!(await fileExists(key))) return { ok: false, message: "The upload didn't arrive. Try again." };
  await setLessonFile(c.sql, lessonId, which, key);
  if (which === "video") {
    // The narration is final once the video is in.
    if (l.script_status !== "approved") await saveScript(c.sql, lessonId, readScript(l.script), "approved");
    const sql = c.sql;
    if (aiConfigured()) after(() => runAssess(sql, l.request_id));
  }
  revalidatePath(page(l.request_id));
  return { ok: true, message: which === "video" ? "Video added. Its quiz is being written." : "Subtitles added." };
}

export async function removeFileAction(lessonId: string, which: "video" | "srt"): Promise<AdminResult> {
  const c = await ready();
  if (!c) return DENIED;
  const l = await getLesson(c.sql, lessonId);
  if (!l) return { ok: false, message: "Video not found." };
  await setLessonFile(c.sql, lessonId, which, null);
  if (which === "video") await reopenProduction(c.sql, l.request_id);
  revalidatePath(page(l.request_id));
  return { ok: true };
}

export async function adminAssessAction(requestId: string, force: boolean): Promise<AdminResult> {
  const c = await ready();
  if (!c) return DENIED;
  if (!aiConfigured()) return { ok: false, message: "OPENAI_API_KEY isn't set here." };
  const r = await getRequest(c.sql, null, requestId);
  if (!r) return { ok: false, message: "Course not found." };
  const sql = c.sql;
  after(() => runAssess(sql, requestId, force));
  return { ok: true, message: "Writing questions. This takes a minute or two." };
}
