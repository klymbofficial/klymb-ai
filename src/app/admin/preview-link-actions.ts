"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/audit";
import { createPreviewLink, getPreviewLink, renamePreviewLink, setPreviewLinkOn } from "@/lib/trust-ops/preview-links";

/**
 * Admin › Preview links (user, 17 Dec): a private AI Content Integrity
 * preview link per client, by name; renamed, switched off and back on here.
 * Any admin. Every change goes in the admin activity log.
 */
const PATH = "/admin/preview-links";
const clientOf = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "");
const idOf = (v: FormDataEntryValue | null) => (typeof v === "string" && /^[0-9a-f-]{36}$/.test(v) ? v : null);

export async function createPreviewLinkAction(form: FormData) {
  const admin = await requireAdmin();
  const client = clientOf(form.get("client"));
  if (!client || client.length > 80) redirect(`${PATH}?error=name`);
  const made = await createPreviewLink(client, admin.email);
  if (!made) redirect(`${PATH}?error=save`);
  await logAdmin(admin, "preview_link.create", made.id, { client });
  revalidatePath(PATH);
  redirect(`${PATH}/${made.id}?new=1`);
}

export async function renamePreviewLinkAction(form: FormData) {
  const admin = await requireAdmin();
  const id = idOf(form.get("id"));
  const client = clientOf(form.get("client"));
  if (!id) redirect(PATH);
  if (!client || client.length > 80) redirect(`${PATH}/${id}?error=name`);
  const before = await getPreviewLink(id);
  if (!before || !(await renamePreviewLink(id, client))) redirect(`${PATH}/${id}?error=save`);
  await logAdmin(admin, "preview_link.rename", id, { from: before.client, to: client });
  revalidatePath(PATH, "layout");
  redirect(`${PATH}/${id}`);
}

export async function setPreviewLinkAction(form: FormData) {
  const admin = await requireAdmin();
  const id = idOf(form.get("id"));
  const on = form.get("on") === "1";
  if (!id) redirect(PATH);
  const link = await getPreviewLink(id);
  if (!link || !(await setPreviewLinkOn(id, on))) redirect(`${PATH}/${id}?error=save`);
  await logAdmin(admin, on ? "preview_link.on" : "preview_link.off", id, { client: link.client });
  revalidatePath(PATH, "layout");
  redirect(`${PATH}/${id}`);
}
