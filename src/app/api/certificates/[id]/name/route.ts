import { NextResponse } from "next/server";
import { currentEmail } from "@/auth";
import { certificateIdOf, certificateNameProblem, tidyCertificateName } from "@/lib/certificate";
import { fixCertificateName } from "@/lib/certificates";
import { checkRateLimit } from "@/lib/rate-limit";

/** The owner's one fix of the name on a certificate the team issued for them. */
export async function POST(req: Request, ctx: RouteContext<"/api/certificates/[id]/name">) {
  const id = certificateIdOf((await ctx.params).id);
  const body = (await req.json().catch(() => null)) as { name?: unknown } | null;
  const raw = typeof body?.name === "string" ? body.name : "";
  const problem = certificateNameProblem(raw);
  if (!id) return NextResponse.json({ error: "No such certificate." }, { status: 404 });
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  const email = await currentEmail();
  if (!email) return NextResponse.json({ error: "Sign in with the account the certificate is for." }, { status: 403 });
  const limit = await checkRateLimit("certificate_name_fix", { limit: 10, windowMinutes: 60, identity: email });
  if (!limit.allowed) return NextResponse.json({ error: "Too many tries. Please try again later." }, { status: 429 });

  if (!(await fixCertificateName(email, id, tidyCertificateName(raw)))) {
    return NextResponse.json({ error: "This name has already been corrected once, so it can't be changed again." }, { status: 409 });
  }
  return NextResponse.json({ ok: true });
}
