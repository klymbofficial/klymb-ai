import "server-only";
import { after } from "next/server";
import type { Db } from "@/lib/db/client";
import { aiConfigured } from "@/lib/ai/openai-json";
import {
  addDoc, approve, briefOf, countDocs, createRequest, getRequest, loadProfile, removeDoc, removeRequest,
  saveOutline, saveProfile, startOutline, updateBrief,
} from "@/lib/custom-course/data";
import { runAssess, runOutline } from "@/lib/custom-course/engine";
import { extractText } from "@/lib/custom-course/extract";
import { checkBrief, checkProfile, LIMITS, parseOutline, briefEditable } from "@/lib/custom-course/rules";

/**
 * What a company can do with its custom courses, shared by the workspace's
 * server actions and the API. The caller has already proved who the company
 * is; every step here is scoped to that company's id.
 */

export interface Actor { companyId: string; by: string }
export type OpResult<T = object> = ({ ok: true } & T) | { ok: false; error: string; status?: number };

const fail = (error: string, status = 400): { ok: false; error: string; status: number } => ({ ok: false, error, status });
const NOT_FOUND = fail("Course not found.", 404);

/** A new course. Without a title, Klymb names it (and picks its level) when it designs the outline. */
export async function createCourse(sql: Db, a: Actor, input: Record<string, unknown>): Promise<OpResult<{ id: string }>> {
  const auto = !(typeof input.title === "string" && input.title.trim());
  const checked = checkBrief(input, undefined, auto);
  if (!checked.ok) return fail(checked.error);
  const id = await createRequest(sql, a.companyId, checked.brief, a.by, auto);
  if (!id) return fail("The course couldn't be saved. Try again.", 500);
  const text = typeof input.text === "string" ? input.text.trim() : "";
  if (text) await addPasted(sql, a, id, text, "Pasted text");
  return { ok: true, id };
}

export async function updateCourse(sql: Db, a: Actor, id: string, input: Record<string, unknown>): Promise<OpResult> {
  const r = await getRequest(sql, a.companyId, id);
  if (!r) return NOT_FOUND;
  if (!briefEditable(r.status)) return fail("The brief can't change once the course is approved.", 409);
  const checked = checkBrief(input, briefOf(r));
  if (!checked.ok) return fail(checked.error);
  return (await updateBrief(sql, a.companyId, id, checked.brief)) ? { ok: true } : fail("The brief couldn't be saved.", 409);
}

export async function removeCourse(sql: Db, a: Actor, id: string): Promise<OpResult> {
  return (await removeRequest(sql, a.companyId, id)) ? { ok: true } : fail("Only a course that isn't in production can be removed.", 409);
}

async function room(sql: Db, a: Actor, requestId: string | null): Promise<string | null> {
  if (requestId) {
    const r = await getRequest(sql, a.companyId, requestId);
    if (!r) return "Course not found.";
    if (!briefEditable(r.status)) return "Documents can't change once the course is approved.";
  }
  if ((await countDocs(sql, a.companyId, requestId)) >= LIMITS.docsPerCourse) return `Up to ${LIMITS.docsPerCourse} documents each.`;
  return null;
}

export async function addFile(sql: Db, a: Actor, requestId: string | null, name: string, bytes: Uint8Array): Promise<OpResult<{ id: string }>> {
  const blocked = await room(sql, a, requestId);
  if (blocked) return fail(blocked, blocked === "Course not found." ? 404 : 409);
  const read = await extractText(name, bytes);
  if (!read.ok) return fail(read.error);
  const id = await addDoc(sql, { companyId: a.companyId, requestId, name: name.slice(0, 200), kind: read.kind, bytes: bytes.byteLength, text: read.text, by: a.by });
  return id ? { ok: true, id } : fail("The document couldn't be saved.", 500);
}

export async function addPasted(sql: Db, a: Actor, requestId: string | null, text: string, name: string): Promise<OpResult<{ id: string }>> {
  const clean = text.trim().slice(0, LIMITS.pasteChars);
  if (clean.length < 20) return fail("Paste a little more text.");
  const blocked = await room(sql, a, requestId);
  if (blocked) return fail(blocked, 409);
  const id = await addDoc(sql, { companyId: a.companyId, requestId, name: (name.trim() || "Pasted text").slice(0, 200), kind: "txt", bytes: Buffer.byteLength(clean), text: clean, by: a.by });
  return id ? { ok: true, id } : fail("The text couldn't be saved.", 500);
}

export async function dropDoc(sql: Db, a: Actor, docId: string): Promise<OpResult> {
  return (await removeDoc(sql, a.companyId, docId)) ? { ok: true } : fail("That document can't be removed now.", 409);
}

/** Starts designing the outline; it is written after the response, and the page shows "Designing outline" until then. */
export async function requestOutline(sql: Db, a: Actor, id: string): Promise<OpResult> {
  if (!aiConfigured()) return fail("AI isn't set up here yet. Ask the Klymb team.", 503);
  const r = await getRequest(sql, a.companyId, id);
  if (!r) return NOT_FOUND;
  if (!(await startOutline(sql, a.companyId, id))) return fail("The outline is already being designed, or the course is approved.", 409);
  after(() => runOutline(sql, id));
  return { ok: true };
}

export async function storeOutline(sql: Db, a: Actor, id: string, outline: string): Promise<OpResult> {
  const md = outline.slice(0, 60_000);
  const parsed = parseOutline(md);
  if (!parsed) return fail("Keep at least one lesson as a line starting with \"## \".");
  return (await saveOutline(sql, a.companyId, id, md)) ? { ok: true } : fail("The outline can be edited only before approval.", 409);
}

export async function approveCourse(sql: Db, a: Actor, id: string): Promise<OpResult> {
  const res = await approve(sql, a.companyId, id, a.by);
  if (res === "bad-outline") return fail("The outline has no lessons. Each lesson starts with \"## \".");
  if (res !== "ok") return fail("Only a course with an outline ready can be approved.", 409);
  return { ok: true };
}

/** Writes missing quizzes and the final assessment, after the response. */
export async function assessCourse(sql: Db, a: Actor, id: string, force: boolean): Promise<OpResult> {
  if (!aiConfigured()) return fail("AI isn't set up here yet.", 503);
  const r = await getRequest(sql, a.companyId, id);
  if (!r) return NOT_FOUND;
  if (r.status !== "producing" && r.status !== "delivered") return fail("Quizzes are written once videos are in.", 409);
  after(() => runAssess(sql, id, force));
  return { ok: true };
}

export async function updateProfile(sql: Db, a: Actor, input: Record<string, unknown>): Promise<OpResult> {
  const current = await loadProfile(sql, a.companyId);
  return (await saveProfile(sql, a.companyId, checkProfile(input, current), a.by)) ? { ok: true } : fail("The profile couldn't be saved.", 500);
}
