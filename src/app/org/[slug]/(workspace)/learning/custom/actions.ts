"use server";

import { revalidatePath } from "next/cache";
import { adminFor } from "@/lib/company/auth";
import { db } from "@/lib/db/client";
import {
  addPasted, approveCourse, assessCourse, createCourse, dropDoc, removeCourse, requestOutline, storeOutline,
  updateCourse, updateProfile, type Actor,
} from "@/lib/custom-course/ops";

/**
 * The workspace's custom-course actions. Only a company admin may change
 * anything; the company always comes from their membership, never the form.
 */

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

async function actor(slug: unknown): Promise<{ sql: NonNullable<ReturnType<typeof db>>; a: Actor; base: string } | null> {
  const member = await adminFor(slug);
  const sql = db();
  if (!member || !sql) return null;
  return { sql, a: { companyId: member.companyId, by: member.email }, base: `/org/${member.companySlug}/learning/custom` };
}

const DENIED: ActionResult = { ok: false, error: "Only your company's admins can do this." };
const out = (r: { ok: boolean; error?: string; id?: string }): ActionResult => (r.ok ? { ok: true, ...(r.id ? { id: r.id } : {}) } : { ok: false, error: r.error ?? "Something went wrong." });

export async function createCourseAction(slug: string, input: Record<string, unknown>): Promise<ActionResult> {
  const c = await actor(slug);
  if (!c) return DENIED;
  const r = await createCourse(c.sql, c.a, input);
  revalidatePath(c.base);
  return out(r);
}

export async function updateCourseAction(slug: string, id: string, input: Record<string, unknown>): Promise<ActionResult> {
  const c = await actor(slug);
  if (!c) return DENIED;
  const r = await updateCourse(c.sql, c.a, id, input);
  revalidatePath(`${c.base}/${id}`);
  return out(r);
}

export async function removeCourseAction(slug: string, id: string): Promise<ActionResult> {
  const c = await actor(slug);
  if (!c) return DENIED;
  const r = await removeCourse(c.sql, c.a, id);
  revalidatePath(c.base);
  return out(r);
}

export async function pasteTextAction(slug: string, requestId: string | null, name: string, text: string): Promise<ActionResult> {
  const c = await actor(slug);
  if (!c) return DENIED;
  const r = await addPasted(c.sql, c.a, requestId, text, name);
  revalidatePath(requestId ? `${c.base}/${requestId}` : `${c.base}/library`);
  return out(r);
}

export async function removeDocAction(slug: string, docId: string, requestId: string | null): Promise<ActionResult> {
  const c = await actor(slug);
  if (!c) return DENIED;
  const r = await dropDoc(c.sql, c.a, docId);
  revalidatePath(requestId ? `${c.base}/${requestId}` : `${c.base}/library`);
  return out(r);
}

export async function outlineAction(slug: string, id: string): Promise<ActionResult> {
  const c = await actor(slug);
  if (!c) return DENIED;
  const r = await requestOutline(c.sql, c.a, id);
  revalidatePath(`${c.base}/${id}`);
  return out(r);
}

export async function saveOutlineAction(slug: string, id: string, outline: string): Promise<ActionResult> {
  const c = await actor(slug);
  if (!c) return DENIED;
  const r = await storeOutline(c.sql, c.a, id, outline);
  revalidatePath(`${c.base}/${id}`);
  return out(r);
}

export async function approveAction(slug: string, id: string): Promise<ActionResult> {
  const c = await actor(slug);
  if (!c) return DENIED;
  const r = await approveCourse(c.sql, c.a, id);
  revalidatePath(`${c.base}/${id}`);
  return out(r);
}

export async function assessAction(slug: string, id: string, force: boolean): Promise<ActionResult> {
  const c = await actor(slug);
  if (!c) return DENIED;
  const r = await assessCourse(c.sql, c.a, id, force);
  revalidatePath(`${c.base}/${id}`);
  return out(r);
}

export async function saveProfileAction(slug: string, input: Record<string, unknown>): Promise<ActionResult> {
  const c = await actor(slug);
  if (!c) return DENIED;
  const r = await updateProfile(c.sql, c.a, input);
  revalidatePath(`${c.base}/profile`);
  return out(r);
}
