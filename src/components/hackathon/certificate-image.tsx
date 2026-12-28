import "server-only";
import { PAGE_H, PAGE_W } from "@/lib/hackathon-certificate/layout";
import { hackathonCertificateSvg } from "@/lib/hackathon-certificate/draw";
import type { HackathonCertificate } from "@/lib/hackathon-certificate/wording";

/**
 * A hackathon certificate as an image for next/og to turn into a PNG, at the
 * given width. It is drawn from the same shapes as the PDF.
 */
export async function certificateImage(c: HackathonCertificate, width: number) {
  const svg = await hackathonCertificateSvg(c);
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture by next/og, never a page
  return <img src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} width={width} height={certificateHeight(width)} />;
}

export const certificateHeight = (width: number) => Math.round((width * PAGE_H) / PAGE_W);
