import { currentEmail } from "@/auth";
import { getAdmin } from "@/lib/admin/auth";
import { certificateIdOf } from "@/lib/certificate";
import { certificateFileName, certificatePdf } from "@/lib/certificate-pdf";
import { CERTIFIED_COURSES, certificateById } from "@/lib/certificates";

/** The certificate as a PDF file, for its owner (or an admin checking it). */
export async function GET(_req: Request, ctx: RouteContext<"/learn/certificates/[id]/pdf">) {
  const id = certificateIdOf((await ctx.params).id);
  const email = await currentEmail();
  if (!email) return new Response("Sign in to download your certificate.", { status: 401 });
  const cert = id ? await certificateById(id) : null;
  const course = cert && CERTIFIED_COURSES[cert.course];
  if (!cert || !course || cert.revokedAt) return new Response("No such certificate.", { status: 404 });
  if (cert.email !== email && !(await getAdmin())) return new Response("No such certificate.", { status: 404 });

  const pdf = await certificatePdf({ name: cert.name, courseTitle: course.title, what: course.what, passedAt: cert.passedAt, id: cert.id, score: cert.score });
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${certificateFileName(cert.name)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
