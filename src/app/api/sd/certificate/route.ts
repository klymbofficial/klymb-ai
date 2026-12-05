import { NextResponse } from "next/server";
import { currentEmail } from "@/auth";
import { hasCourseAccess } from "@/lib/access";
import { certificateNameProblem, tidyCertificateName } from "@/lib/certificate";
import { issueSdCertificate, mailCertificate } from "@/lib/certificates";
import { checkRateLimit } from "@/lib/rate-limit";
import { SD_COURSE } from "@/lib/sd-offer";

/**
 * Issues the System Design certificate under the name the learner confirmed,
 * then emails them its link. The server checks the final from its own record.
 * Pressed again, it returns the certificate already issued.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { name?: unknown } | null;
  const raw = typeof body?.name === "string" ? body.name : "";
  const problem = certificateNameProblem(raw);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  const email = await currentEmail();
  if (!email || !(await hasCourseAccess(email, SD_COURSE))) return NextResponse.json({ error: "Sign in with the account you take the course with." }, { status: 403 });

  const limit = await checkRateLimit("sd_certificate", { limit: 10, windowMinutes: 60, identity: email });
  if (!limit.allowed) return NextResponse.json({ error: "Too many tries. Please try again later." }, { status: 429 });

  const out = await issueSdCertificate(email, tidyCertificateName(raw));
  if (!out.ok) return NextResponse.json({ error: out.error }, { status: out.status });
  await mailCertificate(out.certificate);
  return NextResponse.json({ id: out.certificate.id });
}
