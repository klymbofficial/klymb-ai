import "server-only";
import { site } from "@/data/config";
import { HACKATHONS, NEXT_PATH, openHackathon, type HackathonConfig } from "@/data/hackathon";
import { announcementFor } from "@/data/hackathon/winners";
import { leaderboard } from "@/lib/admin/hackathon-eval-data";
import { certificateNameProblem, hackathonCertificatePath, tidyCertificateName, verifyPath } from "@/lib/certificate";
import { certificateFor, certificatesIn, mailCertificateOnce, makeCertificate, type Certificate } from "@/lib/certificates";
import { db, type Db } from "@/lib/db/client";
import { hackathonCertificateEmail } from "@/lib/hackathon-certificate/email";
import { CERTIFICATE_EVENTS, awardsFor, certificateWords, placeOf, type Award, type HackathonCertificate } from "@/lib/hackathon-certificate/wording";
import { displayName } from "@/lib/hackathon-results";
import { MAIL_SUPPORT, sendMail } from "@/lib/mail";

/**
 * The hackathons' certificates (user, 28 Dec): one for everyone on a team
 * that submitted, with the winners' worded by their place. An issued one is a
 * row in course.certificates like a course's, with the event's id as its
 * `course`. Its `score` holds the place, 1 to 3, or 0 for taking part, fixed
 * when it is made: marking a team again later can't change one already sent.
 */

/** Someone who gets a certificate for an event. */
export interface CertificatePerson {
  /** Their row in course.hackathon_members. */
  id: string;
  email: string;
  /** The name they registered with, as it will be printed. */
  name: string;
  /** Why that name can't be printed, when it can't. */
  nameProblem: string | null;
  team: string;
  award: Award;
  /** Their certificate, once it is made. */
  certificate: Certificate | null;
}

/** Everyone who gets one: winners first, by problem and place, then by name. Null when it couldn't be read. */
export async function certificatePeople(h: HackathonConfig, sql: Db | null = db()): Promise<CertificatePerson[] | null> {
  const event = CERTIFICATE_EVENTS[h.eventId];
  if (!sql || !event) return null;
  const [{ rows }, made, members] = await Promise.all([
    leaderboard(h),
    certificatesIn(h.eventId, sql),
    sql.rows<{ id: string; team_id: string; name: string; email: string }>`
      select m.id, m.team_id, m.name, m.email from course.hackathon_members m
       where m.event_id = ${h.eventId} and exists (select 1 from course.hackathon_entries e where e.team_id = m.team_id)
       order by m.is_leader desc, m.created_at
    `,
  ]);
  if (members.error) console.error("certificate people read failed:", members.error.code);
  if (members.error || !made) return null;
  const awards = awardsFor(
    rows.map((r) => ({ teamId: r.teamId, code: r.code, briefId: r.briefId, total: r.total, marked: Boolean(r.tests) || r.judgePoints != null, place: r.place })),
    event.placesIn, (id) => h.briefs.find((b) => b.id === id)?.title ?? id, announcementFor(h.eventId)?.notCounted,
  );
  const teams = new Map(rows.map((r) => [r.teamId, r.label]));
  const certificates = new Map(made.map((c) => [c.email, c]));
  const people = (members.data ?? []).flatMap((m): CertificatePerson[] => {
    const award = awards.get(m.team_id);
    if (!award) return [];
    const name = tidyCertificateName(displayName(m.name));
    return [{ id: m.id, email: m.email, name, nameProblem: certificateNameProblem(name), team: teams.get(m.team_id) ?? "", award, certificate: certificates.get(m.email) ?? null }];
  });
  const key = (p: CertificatePerson) => (p.award.place ? `0${p.award.problem ?? ""}${p.award.place}${p.team}` : `1${p.name.toLowerCase()}`);
  return people.sort((a, b) => key(a).localeCompare(key(b)));
}

/** The next hackathon's page, noting which link brought someone there. */
export const nextHackathonUrl = (source: string) => `${site.url}${NEXT_PATH}?utm_source=${source}`;

/** The invitation in the certificate email. Null when no event is taking registrations. */
export function nextInvitation() {
  const next = openHackathon();
  return next && { name: next.name, url: `${nextHackathonUrl("certificate-email")}&utm_medium=email#register` };
}

/** What to draw for one name and award. */
export function hackathonCertificate(h: HackathonConfig, award: Award, name: string, id: string): HackathonCertificate {
  return { look: CERTIFICATE_EVENTS[h.eventId]?.look ?? "night", name, id, words: certificateWords(h, award), link: `${site.url}${hackathonCertificatePath(id)}` };
}

export interface IssuedHackathonCertificate { hackathon: HackathonConfig; award: Award; drawing: HackathonCertificate }

/** The hackathon certificate a row stands for, or null when it is for a course. */
export async function hackathonCertificateOf(cert: Certificate, sql: Db | null = db()): Promise<IssuedHackathonCertificate | null> {
  const hackathon = HACKATHONS.find((h) => h.eventId === cert.course);
  if (!hackathon || !sql) return null;
  const place = placeOf(cert.score);
  let problem: string | null = null;
  if (place && CERTIFICATE_EVENTS[hackathon.eventId]?.placesIn === "problem") {
    const { data, error } = await sql.row<{ brief_id: string }>`
      select e.brief_id from course.hackathon_entries e join course.hackathon_members m on m.team_id = e.team_id
       where m.event_id = ${hackathon.eventId} and m.email = ${cert.email}
    `;
    // Never a winner's certificate that leaves out what it was won for.
    if (error || !data) {
      console.error("certificate problem read failed:", error?.code ?? "no entry");
      return null;
    }
    problem = hackathon.briefs.find((b) => b.id === data.brief_id)?.title ?? null;
  }
  const award = { place, problem };
  return { hackathon, award, drawing: hackathonCertificate(hackathon, award, cert.name, cert.id) };
}

/** Someone's certificate, made now under `name` if they have none yet. Null when it couldn't be made. */
export async function issueHackathonCertificate(h: HackathonConfig, person: CertificatePerson, name: string, sql: Db | null = db()): Promise<Certificate | null> {
  if (person.certificate || !h.deadlineUtc) return person.certificate;
  const made = await makeCertificate({ email: person.email, course: h.eventId, name, score: person.award.place ?? 0, passedAt: h.deadlineUtc }, sql);
  return made ?? certificateFor(person.email, h.eventId, sql);
}

async function emailOf(cert: Certificate, sql: Db | null) {
  const made = await hackathonCertificateOf(cert, sql);
  if (!made) return null;
  const url = made.drawing.link;
  return {
    ...hackathonCertificateEmail({ certificate: made.drawing, award: made.award, url, pictureUrl: `${url}/picture?for=email`, verifyUrl: `${site.url}${verifyPath(cert.id)}`, siteUrl: site.url, supportEmail: MAIL_SUPPORT, next: nextInvitation() }),
    kind: "hackathon.certificate",
  };
}

/** Emails someone their certificate, once. */
export async function mailHackathonCertificate(cert: Certificate, sql: Db | null = db()) {
  const mail = await emailOf(cert, sql);
  return mail ? mailCertificateOnce(cert, mail, sql) : "failed";
}

/** Sends an admin a copy of someone's email, links and all. It doesn't count as theirs. */
export async function testHackathonCertificate(cert: Certificate, to: string, sql: Db | null = db()): Promise<boolean> {
  const mail = await emailOf(cert, sql);
  return !!mail && (await sendMail({ to: { email: to }, ...mail, subject: `Test: ${mail.subject}` })).ok;
}
