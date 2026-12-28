"use server";

import { revalidatePath } from "next/cache";
import { hackathonBySlug } from "@/data/hackathon";
import { logAdmin } from "@/lib/admin/audit";
import { getAdmin } from "@/lib/admin/auth";
import { certificateNameProblem, tidyCertificateName } from "@/lib/certificate";
import type { Certificate } from "@/lib/certificates";
import { certificatePeople, issueHackathonCertificate, mailHackathonCertificate, testHackathonCertificate, type CertificatePerson } from "@/lib/hackathon-certificates";
import { mailReady } from "@/lib/mail";

/** How many go out side by side. */
const AT_ONCE = 10;
/** No more start after this, so a press always finishes inside the page's five minutes. */
const TIME_MS = 200_000;

export type CertificateSendResult =
  | { ok: true; emailed: number; failed: number; /** Names of people whose address bounced or unsubscribed. */ skipped: string[]; left: number }
  | { ok: false; message: string };

async function eventFor(slug: string) {
  const admin = await getAdmin();
  if (!admin?.owner) return { ok: false as const, message: "Only owners can send certificates." };
  if (!mailReady()) return { ok: false as const, message: "Email isn't set up here, so nothing was sent." };
  const h = hackathonBySlug(slug);
  const people = h && (await certificatePeople(h));
  return h && people ? { ok: true as const, admin, h, people } : { ok: false as const, message: "Couldn't read the list, so nothing was sent. Please try again." };
}

/**
 * Makes and emails the certificate of everyone who hasn't had theirs. Owners
 * only. `names` holds the owner's spelling, by member, for each registered
 * name that can't be printed; without one of those nothing is sent. However
 * often this runs, a person gets one certificate and one email.
 */
export async function sendHackathonCertificates(slug: string, names: Record<string, string>): Promise<CertificateSendResult> {
  const event = await eventFor(slug);
  if (!event.ok) return event;
  const { admin, h, people } = event;

  const todo: { person: CertificatePerson; name: string }[] = [];
  for (const person of people) {
    if (person.certificate?.emailedAt || person.certificate?.revokedAt) continue;
    const name = person.certificate?.name ?? (person.nameProblem ? tidyCertificateName(String(names?.[person.id] ?? "")) : person.name);
    if (certificateNameProblem(name)) return { ok: false, message: `Nothing was sent. Type a name we can print for ${person.name}: letters only.` };
    todo.push({ person, name });
  }

  const until = Date.now() + TIME_MS;
  const undelivered: Certificate[] = [];
  let emailed = 0, failed = 0, started = 0;
  while (started < todo.length && Date.now() < until) {
    const batch = todo.slice(started, started + AT_ONCE);
    started += batch.length;
    await Promise.all(batch.map(async ({ person, name }) => {
      const cert = await issueHackathonCertificate(h, person, name);
      const out = cert ? await mailHackathonCertificate(cert) : "failed";
      if (out === "sent") emailed++;
      else if (out === "failed") failed++;
      else if (out === "skipped" && cert) undelivered.push(cert);
    }));
  }
  await logAdmin(admin, "hackathon.certificates", h.eventId, { emailed, failed, skipped: undelivered.map((c) => c.id) });
  revalidatePath("/admin/hackathon/certificates");
  return { ok: true, emailed, failed, skipped: undelivered.map((c) => c.name), left: todo.length - started };
}

/** Emails the signed-in owner two people's certificates, a winner's and a participant's, exactly as they will get them. */
export async function testHackathonCertificates(slug: string): Promise<{ ok: boolean; message: string }> {
  const event = await eventFor(slug);
  if (!event.ok) return event;
  const { admin, h, people } = event;
  const usable = people.filter((p) => !p.certificate?.revokedAt && (p.certificate || !p.nameProblem));
  const picks = [usable.find((p) => p.award.place), usable.find((p) => !p.award.place)].filter((p) => p !== undefined);
  const sent = await Promise.all(picks.map(async (p) => {
    const cert = await issueHackathonCertificate(h, p, p.name);
    return !!cert && testHackathonCertificate(cert, admin.email);
  }));
  const n = sent.filter(Boolean).length;
  await logAdmin(admin, "hackathon.certificates-test", h.eventId, { sent: n });
  revalidatePath("/admin/hackathon/certificates");
  if (!n || n < picks.length) return { ok: false, message: "A test didn't go out. Please try again." };
  return { ok: true, message: `Sent ${n} test${n === 1 ? "" : "s"} to ${admin.email}: ${picks.map((p) => `${p.name}'s`).join(" and ")}. Nobody else was emailed.` };
}
