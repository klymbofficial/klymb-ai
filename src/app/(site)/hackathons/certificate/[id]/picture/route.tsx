import { ImageResponse } from "next/og";
import { certificateHeight, certificateImage } from "@/components/hackathon/certificate-image";
import { certificateIdOf } from "@/lib/certificate";
import { certificateById } from "@/lib/certificates";
import { hackathonCertificateOf } from "@/lib/hackathon-certificates";

/** Twice the width it is laid out at, so it stays sharp when shared. An email shows it smaller, and has to load fast. */
const WIDTH = 2246, EMAIL_WIDTH = 1200;

/** A hackathon certificate as a PNG, for its page, its email (`?for=email`) and to post. */
export async function GET(req: Request, ctx: RouteContext<"/hackathons/certificate/[id]/picture">) {
  const id = certificateIdOf((await ctx.params).id);
  const cert = id ? await certificateById(id) : null;
  const made = cert && !cert.revokedAt ? await hackathonCertificateOf(cert) : null;
  if (!made) return new Response("No such certificate.", { status: 404 });
  const width = new URL(req.url).searchParams.get("for") === "email" ? EMAIL_WIDTH : WIDTH;
  return new ImageResponse(await certificateImage(made.drawing, width), {
    width,
    height: certificateHeight(width),
    // Its page asks for it with ?v=, which changes when the name is corrected.
    headers: { "Cache-Control": "public, max-age=300, s-maxage=300" },
  });
}
