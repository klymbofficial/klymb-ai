import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { certificateHeight, certificateImage, certificateLine } from "@/components/hackathon/certificate-image";
import { openHackathon } from "@/data/hackathon";
import { certificateIdOf } from "@/lib/certificate";
import { certificateById } from "@/lib/certificates";
import { NEXT_ADDRESS } from "@/lib/hackathon-certificate/wording";
import { hackathonCertificateOf } from "@/lib/hackathon-certificates";

/** The certificate itself, whole, when its link is shared on LinkedIn, WhatsApp or X, with the next hackathon under it while that is open. */
export const dynamic = "force-dynamic";
export const alt = "Klymb hackathon certificate";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const id = certificateIdOf((await params).id);
  const cert = id ? await certificateById(id) : null;
  const made = cert && !cert.revokedAt ? await hackathonCertificateOf(cert) : null;
  if (!made) notFound();
  const next = openHackathon();
  const width = next ? 726 : 800;
  const [back, words] = made.drawing.look === "night" ? ["#fb4828", "#141412"] : ["#141412", "#ffffff"];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, background: back }}>
        <div style={{ display: "flex", width, height: certificateHeight(width) }}>{await certificateImage(made.drawing, width)}</div>
        {next && await certificateLine(`${next.shortName} is open. Register at ${NEXT_ADDRESS}`, 34, words)}
      </div>
    ),
    size,
  );
}
