import { site } from "@/data/config";
import { getAdmin } from "@/lib/admin/auth";
import { certificatePath, verifyPath } from "@/lib/certificate";
import { certificatePdf } from "@/lib/certificate-pdf";
import { CERTIFIED_COURSES, sdCatchupLearners } from "@/lib/certificates";
import { MAIL_SUPPORT, certificateCatchupEmail } from "@/lib/mail";
import { SD_COURSE } from "@/lib/sd-offer";

/** The real ID is drawn when the certificate is sent. */
const SAMPLE_ID = "KLY-XXXX-XXXX";

/**
 * Exactly what one past finisher would get, before anything is sent: the
 * certificate PDF (`kind=pdf`) or the email (`kind=email`). Admins only.
 */
export async function GET(req: Request) {
  if (!(await getAdmin())) return new Response("Not found.", { status: 404 });
  const params = new URL(req.url).searchParams;
  const email = params.get("email")?.toLowerCase() ?? "";
  const l = (await sdCatchupLearners())?.find((x) => x.email === email);
  if (!l || !l.name || l.nameProblem) return new Response("That learner isn't waiting for a certificate.", { status: 404 });
  const course = CERTIFIED_COURSES[SD_COURSE];

  if (params.get("kind") === "email") {
    const mail = certificateCatchupEmail({
      name: l.name.split(" ")[0], courseTitle: course.title, id: SAMPLE_ID,
      certificateUrl: `${site.url}${certificatePath(SAMPLE_ID)}`, verifyUrl: `${site.url}${verifyPath(SAMPLE_ID)}`,
      siteUrl: site.url, supportEmail: MAIL_SUPPORT,
    });
    return new Response(mail.html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store" } });
  }
  const pdf = await certificatePdf({ name: l.name, courseTitle: course.title, what: course.what, passedAt: l.passedAt, id: SAMPLE_ID, score: l.score });
  return new Response(new Uint8Array(pdf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": "inline", "Cache-Control": "private, no-store" } });
}
