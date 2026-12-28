import "server-only";
import { site } from "@/data/config";
import { MODULES } from "@/data/system-design/course-app";
import { certificateNameProblem, certificatePath, newCertificateId, sdCertificateBasis, tidyCertificateName, verifyPath } from "@/lib/certificate";
import { db, type Db } from "@/lib/db/client";
import { MAIL_SUPPORT, certificateCatchupEmail, certificateEmail, sendMail } from "@/lib/mail";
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
  /** Who chose the name: the learner when claiming, or the team's catch-up from the name on their account. */
  issuedVia: "learner" | "catchup";
  /** When the owner used their one fix of a catch-up certificate's name. */
  nameFixedAt: string | null;
}

interface Row { id: string; email: string; course: string; name: string; score: number; passed_at: string; issued_at: string; emailed_at: string | null; revoked_at: string | null; issued_via?: string; name_fixed_at?: string | null }

const iso = (v: string | null) => (v ? new Date(v).toISOString() : null);
const fromRow = (r: Row): Certificate => ({
  id: r.id, email: r.email, course: r.course, name: r.name, score: r.score,
  passedAt: iso(r.passed_at)!, issuedAt: iso(r.issued_at)!, emailedAt: iso(r.emailed_at), revokedAt: iso(r.revoked_at),
  issuedVia: r.issued_via === "catchup" ? "catchup" : "learner", nameFixedAt: iso(r.name_fixed_at ?? null),
});

/** A catch-up certificate's name can be corrected once by its owner. One the learner typed is final. */
export const canFixName = (c: Certificate) => c.issuedVia === "catchup" && !c.nameFixedAt && !c.revokedAt;

/** Uses the owner's one fix of a catch-up certificate's name. False when it isn't theirs or the fix is used. */
export async function fixCertificateName(email: string, id: string, name: string, sql: Db | null = db()): Promise<boolean> {
  if (!sql) return false;
  const { data, error } = await sql.row<{ id: string }>`
    update course.certificates set name = ${name}, name_fixed_at = now()
     where id = ${id} and email = ${email} and issued_via = 'catchup' and name_fixed_at is null and revoked_at is null
    returning id
  `;
  if (error) console.error("certificate name fix failed:", error.code);
  return !!data;
}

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
  if (existing && !existing.revokedAt) return { ok: true, certificate: existing };

  const progress = await sdProgress(email, sql);
  if (!progress) return failed;
  const basis = sdCertificateBasis(progress.finals);
  if (!basis) return { ok: false, status: 403, error: `The certificate is for scoring ${FINAL_MARK}% or higher on the final assessment.` };

  // Revoked when a company admin reset their progress (user, 13 Dec): passing
  // again makes the same certificate valid again, with the new score, date and name.
  if (existing) {
    const { error } = await sql.run`
      update course.certificates
         set revoked_at = null, name = ${name}, score = ${basis.score}, passed_at = ${basis.passedAt}, issued_at = now(), emailed_at = null
       where id = ${existing.id} and revoked_at is not null
    `;
    if (error) {
      console.error("certificate reissue failed:", error.code, error.message);
      return failed;
    }
    const again = await certificateFor(email, SD_COURSE, sql);
    return again && !again.revokedAt ? { ok: true, certificate: again } : failed;
  }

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

/** Someone who passed the System Design final before certificates existed, and has none yet. */
export interface CatchupLearner {
  email: string;
  /** The name on their account, tidied. Null when there is none. */
  name: string | null;
  /** Why that name can't be printed, when it can't: they'll claim the certificate themselves instead. */
  nameProblem: string | null;
  score: number;
  passedAt: string;
}

/**
 * Everyone who reached the mark on the final and has no certificate, with the
 * name on their account (the offer form's, else their learner record's).
 */
export async function sdCatchupLearners(sql: Db | null = db()): Promise<CatchupLearner[] | null> {
  if (!sql) return null;
  const { data, error } = await sql.rows<{ email: string; name: string | null; score: number; passed_at: string }>`
    select f.email,
           coalesce(
             (select nullif(trim(p.name), '') from course.sd_preregistrations p where p.email = f.email limit 1),
             (select nullif(trim(l.name), '') from course.learners l where l.email = f.email order by l.created_at limit 1)
           ) as name,
           max(f.score)::int as score,
           min(f.taken_at) filter (where f.score >= ${FINAL_MARK}) as passed_at
      from course.final_attempts f
     where f.course = ${SD_COURSE}
       and not exists (select 1 from course.certificates c where c.email = f.email and c.course = ${SD_COURSE})
     group by f.email
    having max(f.score) >= ${FINAL_MARK}
     order by passed_at
  `;
  if (error) {
    console.error("catch-up list failed:", error.code, error.message);
    return null;
  }
  return (data ?? []).map((r) => {
    const name = r.name ? tidyCertificateName(r.name) : null;
    return { email: r.email, name, nameProblem: name ? certificateNameProblem(name) : "No name on the account.", score: r.score, passedAt: new Date(r.passed_at).toISOString() };
  });
}

/** System Design catch-up certificates whose email hasn't gone out (a send failed), oldest first, to send again. */
export async function catchupUnmailed(sql: Db | null = db()): Promise<Certificate[] | null> {
  if (!sql) return null;
  const { data, error } = await sql.rows<Row>`
    select * from course.certificates
     where course = ${SD_COURSE} and issued_via = 'catchup' and emailed_at is null and revoked_at is null
     order by issued_at
  `;
  if (error) {
    console.error("unmailed certificates read failed:", error.code);
    return null;
  }
  return (data ?? []).map(fromRow);
}

/** Makes a certificate under a name the team holds. Null when that person already has one for it, or it couldn't be made. */
export async function makeCertificate(c: { email: string; course: string; name: string; score: number; passedAt: string }, sql: Db | null = db()): Promise<Certificate | null> {
  if (!sql) return null;
  for (let i = 0; i < 4; i++) {
    const { data, error } = await sql.row<Row>`
      insert into course.certificates (id, email, course, name, score, passed_at, issued_via)
      values (${newCertificateId()}, ${c.email}, ${c.course}, ${c.name}, ${c.score}, ${c.passedAt}, 'catchup')
      on conflict do nothing
      returning *
    `;
    if (error) {
      console.error("certificate not made:", error.code, error.message);
      return null;
    }
    if (data) return fromRow(data);
    // They claimed one themselves meanwhile: leave theirs alone. Otherwise the ID was taken: draw again.
    if (await certificateFor(c.email, c.course, sql)) return null;
  }
  return null;
}

/** Issues a System Design catch-up certificate under the account name. Null when they already have one or it couldn't be made. */
export async function issueCatchupCertificate(l: CatchupLearner, sql: Db | null = db()): Promise<Certificate | null> {
  if (!l.name || l.nameProblem) return null;
  return makeCertificate({ email: l.email, course: SD_COURSE, name: l.name, score: l.score, passedAt: l.passedAt }, sql);
}

/** Every certificate for one course or event. Null when they couldn't be read. */
export async function certificatesIn(course: string, sql: Db | null = db()): Promise<Certificate[] | null> {
  if (!sql) return null;
  const { data, error } = await sql.rows<Row>`select * from course.certificates where course = ${course}`;
  if (error) {
    console.error("certificates read failed:", error.code);
    return null;
  }
  return (data ?? []).map(fromRow);
}

/**
 * Emails a certificate, once. The send is claimed first, so two presses can't
 * both mail; a send that fails gives the claim back, so the next try sends
 * it. "skipped" is an address the mailer won't write to (it bounced or
 * unsubscribed). Null when there was nothing to send.
 */
export async function mailCertificateOnce(cert: Certificate, mail: { subject: string; html: string; text: string; kind: string }, sql: Db | null = db()): Promise<"sent" | "skipped" | "failed" | null> {
  if (!sql || cert.emailedAt || cert.revokedAt) return null;
  const { data: claimed } = await sql.row<{ id: string }>`
    update course.certificates set emailed_at = now() where id = ${cert.id} and emailed_at is null returning id
  `;
  if (!claimed) return null;
  const out = await sendMail({ to: { email: cert.email, name: cert.name }, ...mail, idempotencyKey: `certificate:${cert.id}` });
  if (out.ok) return "sent";
  if (out.skipped) return "skipped";
  console.error("certificate email failed:", out.reason);
  await sql.run`update course.certificates set emailed_at = null where id = ${cert.id}`;
  return "failed";
}

/** Sends a course's "your certificate is ready", once. A send that fails goes again on the next visit to the claim. */
export async function mailCertificate(cert: Certificate, sql: Db | null = db()): Promise<boolean> {
  const course = CERTIFIED_COURSES[cert.course];
  if (!course) return false;
  const catchup = cert.issuedVia === "catchup";
  const mail = (catchup ? certificateCatchupEmail : certificateEmail)({
    name: cert.name.split(" ")[0],
    courseTitle: course.title,
    id: cert.id,
    certificateUrl: `${site.url}${certificatePath(cert.id)}`,
    verifyUrl: `${site.url}${verifyPath(cert.id)}`,
    siteUrl: site.url,
    supportEmail: MAIL_SUPPORT,
  });
  const out = await mailCertificateOnce(cert, { ...mail, kind: catchup ? "certificate.catchup" : "certificate.issued" }, sql);
  return out === "sent" || out === "skipped";
}
