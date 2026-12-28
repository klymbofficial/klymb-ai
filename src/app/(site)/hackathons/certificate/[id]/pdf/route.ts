import { site } from "@/data/config";
import { certificateIdOf } from "@/lib/certificate";
import { certificateFileName } from "@/lib/certificate-pdf";
import { certificateById } from "@/lib/certificates";
import { hackathonCertificatePdf } from "@/lib/hackathon-certificate/draw";
import { hackathonCertificateOf } from "@/lib/hackathon-certificates";

/** A hackathon certificate as a PDF file, for anyone with its link. */
export async function GET(_req: Request, ctx: RouteContext<"/hackathons/certificate/[id]/pdf">) {
  const id = certificateIdOf((await ctx.params).id);
  const cert = id ? await certificateById(id) : null;
  const made = cert && !cert.revokedAt ? await hackathonCertificateOf(cert) : null;
  if (!cert || !made) return new Response("No such certificate.", { status: 404 });
  const pdf = await hackathonCertificatePdf(made.drawing, `${site.url}/hackathons`);
  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${certificateFileName(cert.name)}"`, "Cache-Control": "private, no-store" },
  });
}
