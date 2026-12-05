import "server-only";
import { site } from "@/data/config";
import { MODULES } from "@/data/system-design/course-app";
import { certificatePath, newCertificateId, sdCertificateBasis, verifyPath } from "@/lib/certificate";
import { db, type Db } from "@/lib/db/client";
import { MAIL_SUPPORT, certificateEmail, sendMail } from "@/lib/mail";
import { SD_COURSE } from "@/lib/sd-offer";
import { FINAL_MARK } from "@/lib/sd-pace";
import { sdProgress } from "@/lib/sd-progress";

/** Postgres: no such table. Code can go live before its migration. */
const UNDEFINED_TABLE = "42P01";

/** What a certificate says about a course: its printed title and what finishing it took. */
export const CERTIFIED_COURSES: Record<string, { title: string; what: string; home: string }> = {
  [SD_COURSE]: {
    title: "System Design Essentials",
    what: `${MODULES.reduce((n, m) => n + m.lessons.length, 0)} daily video lessons, each with a passed check, and the final assessment`,
    home: "/learn/system-design",
  },
};

export interface Certificate {
  id: string;
  email: string;
  course: string;
  name: string;
  score: number;
  passedAt: string;
  issuedAt: string;
  emailedAt: string | null;
  revokedAt: string | null;
}

interface Row { id: string; email: string; course: string; name: string; score: number; passed_at: string; issued_at: string; emailed_at: string | null; revoked_at: string | null }

const iso = (v: string | null) => (v ? new Date(v).toISOString() : null);
const fromRow = (r: Row): Certificate => ({
  id: r.id, email: r.email, course: r.course, name: r.name, score: r.score,
  passedAt: iso(r.passed_at)!, issuedAt: iso(r.issued_at)!, emailedAt: iso(r.emailed_at), revokedAt: iso(r.revoked_at),
});

/** This learner's certificate for a course, if they have one. Null when there is none or it couldn't be read. */
export async function certificateFor(email: string, course: string, sql: Db | null = db()): Promise<Certificate | null> {
  if (!sql) return null;
  const { data, error } = await sql.row<Row>`select * from course.certificates where email = ${email} and course = ${course}`;
  if (error && error.code !== UNDEFINED_TABLE) console.error("certificate read failed:", error.code);
  return data ? fromRow(data) : null;
}

/** A certificate by its reference, for its own page and the public check. */
export async function certificateById(id: string, sql: Db | null = db()): Promise<Certificate | null> {
  if (!sql) return null;
  const { data, error } = await sql.row<Row>`select * from course.certificates where id = ${id}`;
  if (error && error.code !== UNDEFINED_TABLE) console.error("certificate read failed:", error.code);
  return data ? fromRow(data) : null;
}

export type IssueResult =
  | { ok: true; certificate: Certificate }
  | { ok: false; status: 403 | 500; error: string };

/**
 * Issues the System Design certificate under `name`, once. The server checks
 * the final from its own record. A second claim returns the certificate
 * already issued, with the name it was issued under: names don't change.
 */
export async function issueSdCertificate(email: string, name: string, sql: Db | null = db()): Promise<IssueResult> {
  const failed = { ok: false, status: 500, error: "We couldn’t make your certificate right now. Please try again." } as const;
  if (!sql) return failed;
  const existing = await certificateFor(email, SD_COURSE, sql);
  if (existing) return { ok: true, certificate: existing };

  const progress = await sdProgress(email, sql);
  if (!progress) return failed;
  const basis = sdCertificateBasis(progress.finals);
  if (!basis) return { ok: false, status: 403, error: `The certificate is for scoring ${FINAL_MARK}% or higher on the final assessment.` };

  // A new reference can, very rarely, already be taken: draw again.
  for (let i = 0; i < 4; i++) {
    const { error } = await sql.run`
      insert into course.certificates (id, email, course, name, score, passed_at)
      values (${newCertificateId()}, ${email}, ${SD_COURSE}, ${name}, ${basis.score}, ${basis.passedAt})
      on conflict do nothing
    `;
    if (error) {
      console.error("certificate issue failed:", error.code, error.message);
      return failed;
    }
    // Ours, or the one a second press made first.
    const made = await certificateFor(email, SD_COURSE, sql);
    if (made) return { ok: true, certificate: made };
  }
  return failed;
}

/**
 * Sends "your certificate is ready", once. The send is claimed first, so two
 * presses can't both mail; a send that fails gives the claim back, so the
 * next visit to the claim tries again.
 */
export async function mailCertificate(cert: Certificate, sql: Db | null = db()) {
  if (!sql || cert.emailedAt || cert.revokedAt) return;
  const course = CERTIFIED_COURSES[cert.course];
  if (!course) return;
  const { data: claimed } = await sql.row<{ id: string }>`
    update course.certificates set emailed_at = now() where id = ${cert.id} and emailed_at is null returning id
  `;
  if (!claimed) return;
  const out = await sendMail({
    to: { email: cert.email, name: cert.name },
    ...certificateEmail({
      name: cert.name.split(" ")[0],
      courseTitle: course.title,
      id: cert.id,
      certificateUrl: `${site.url}${certificatePath(cert.id)}`,
      verifyUrl: `${site.url}${verifyPath(cert.id)}`,
      siteUrl: site.url,
      supportEmail: MAIL_SUPPORT,
    }),
    kind: "certificate.issued",
    idempotencyKey: `certificate:${cert.id}`,
  });
  if (!out.ok && !out.skipped) {
    console.error("certificate email failed:", out.reason);
    await sql.run`update course.certificates set emailed_at = null where id = ${cert.id}`;
  }
}
