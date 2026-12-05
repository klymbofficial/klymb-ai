"use server";

import { revalidatePath } from "next/cache";
import { getAdmin } from "@/lib/admin/auth";
import { logAdmin } from "@/lib/admin/audit";
import { catchupUnmailed, issueCatchupCertificate, mailCertificate, sdCatchupLearners } from "@/lib/certificates";

/** How many go out per press, so one press stays well inside the page's time limit. */
const BATCH = 40;

export type CatchupResult = { ok: true; issued: number; emailed: number; failed: number; left: number } | { ok: false; message: string };

/**
 * Issues certificates, under the name on their account, to learners who
 * passed System Design before certificates existed, and emails each one its
 * link. Owners only. A learner gets one certificate and one email however
 * often this runs: issuing skips anyone who has one, and the email is
 * claimed before it is sent. Certificates already issued whose email
 * failed are sent again first.
 */
export async function sendCatchupCertificates(): Promise<CatchupResult> {
  const admin = await getAdmin();
  if (!admin?.owner) return { ok: false, message: "Only owners can send certificates." };
  const [all, unmailed] = await Promise.all([sdCatchupLearners(), catchupUnmailed()]);
  if (!all || !unmailed) return { ok: false, message: "Couldn't read the list. Please try again." };
  const ready = all.filter((l) => !l.nameProblem);

  let issued = 0, emailed = 0, failed = 0;
  const retries = unmailed.slice(0, BATCH);
  for (const cert of retries) {
    if (await mailCertificate(cert)) emailed++;
    else failed++;
  }
  for (const l of ready.slice(0, BATCH - retries.length)) {
    const cert = await issueCatchupCertificate(l);
    if (!cert) { failed++; continue; }
    issued++;
    if (await mailCertificate(cert)) emailed++;
    else failed++;
  }
  await logAdmin(admin, "sd.certificates_catchup", null, { issued, emailed, failed });
  revalidatePath("/admin/system-design/certificates");
  return { ok: true, issued, emailed, failed, left: Math.max(0, unmailed.length + ready.length - BATCH) };
}
