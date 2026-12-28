import { site } from "@/data/config";
import { hackathonBySlug } from "@/data/hackathon";
import { getAdmin } from "@/lib/admin/auth";
import { verifyPath } from "@/lib/certificate";
import { hackathonCertificatePdf, hackathonCertificateSvg } from "@/lib/hackathon-certificate/draw";
import { hackathonCertificateEmail } from "@/lib/hackathon-certificate/email";
import { CERTIFICATE_EVENTS, placeOf, type Award } from "@/lib/hackathon-certificate/wording";
import { certificatePeople, hackathonCertificate, nextHackathonUrl, nextInvitation } from "@/lib/hackathon-certificates";
import { MAIL_SUPPORT } from "@/lib/mail";

/** The real number is drawn when the certificate is made. */
const SAMPLE_ID = "KLY-XXXX-XXXX";

/**
 * A hackathon certificate before any is made. Admins only. `person` is one
 * member's own, as the exact PDF they would get. `sample` is a version with a
 * made-up name: 0 for taking part, 1 to 3 for a place, as a picture or, with
 * `as=pdf` or `as=email`, the PDF or the email that brings it. There is no
 * certificate to open yet, so the QR code on these opens the hackathon's page.
 */
export async function GET(req: Request) {
  if (!(await getAdmin())) return new Response("Not found.", { status: 404 });
  const q = new URL(req.url).searchParams;
  const h = hackathonBySlug(q.get("event") ?? "");
  if (!h) return new Response("No such hackathon.", { status: 404 });

  const draft = (award: Award, name: string) => ({ ...hackathonCertificate(h, award, name, SAMPLE_ID), link: `${site.url}/hackathons/${h.slug}` });
  let drawing;
  if (q.has("sample")) {
    const place = placeOf(Number(q.get("sample")));
    const problem = place && CERTIFICATE_EVENTS[h.eventId]?.placesIn === "problem" ? h.briefs[0].title : null;
    drawing = draft({ place, problem }, "Participant Name");
    if (q.get("as") === "email") {
      const { html } = hackathonCertificateEmail({
        certificate: drawing, award: { place, problem }, url: `${site.url}/hackathons`, verifyUrl: `${site.url}${verifyPath(SAMPLE_ID)}`,
        pictureUrl: `/admin/hackathon/certificates/preview?event=${h.slug}&sample=${place ?? 0}`, siteUrl: site.url, supportEmail: MAIL_SUPPORT, next: nextInvitation(),
      });
      return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store" } });
    }
    if (q.get("as") !== "pdf") {
      return new Response(await hackathonCertificateSvg(drawing), { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "private, max-age=60" } });
    }
  } else {
    const person = (await certificatePeople(h))?.find((p) => p.id === q.get("person"));
    if (!person || person.nameProblem) return new Response("That person has no certificate to preview.", { status: 404 });
    drawing = draft(person.award, person.name);
  }
  const pdf = await hackathonCertificatePdf(drawing, nextHackathonUrl("certificate-pdf"));
  return new Response(new Uint8Array(pdf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": "inline", "Cache-Control": "private, no-store" } });
}
