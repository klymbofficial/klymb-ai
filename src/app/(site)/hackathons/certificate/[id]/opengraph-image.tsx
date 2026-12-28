import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { certificateHeight, certificateImage } from "@/components/hackathon/certificate-image";
import { certificateIdOf } from "@/lib/certificate";
import { certificateById } from "@/lib/certificates";
import { hackathonCertificateOf } from "@/lib/hackathon-certificates";

/** The certificate itself, whole, when its link is shared on LinkedIn, WhatsApp or X. */
export const dynamic = "force-dynamic";
export const alt = "Klymb hackathon certificate";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const id = certificateIdOf((await params).id);
  const cert = id ? await certificateById(id) : null;
  const made = cert && !cert.revokedAt ? await hackathonCertificateOf(cert) : null;
  if (!made) notFound();
  const width = 800;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: made.drawing.look === "night" ? "#fb4828" : "#141412" }}>
        <div style={{ display: "flex", width, height: certificateHeight(width) }}>{await certificateImage(made.drawing, width)}</div>
      </div>
    ),
    size,
  );
}
