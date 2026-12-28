import "server-only";
import { PAGE_H, PAGE_W } from "@/lib/hackathon-certificate/layout";
import { certificateLineSvg, hackathonCertificateSvg } from "@/lib/hackathon-certificate/draw";
import type { HackathonCertificate } from "@/lib/hackathon-certificate/wording";

/**
 * A hackathon certificate as an image for next/og to turn into a PNG, at the
 * given width. It is drawn from the same shapes as the PDF.
 */
export async function certificateImage(c: HackathonCertificate, width: number) {
  return drawn(await hackathonCertificateSvg(c), width, certificateHeight(width));
}

/** A line of words to set beside it, in the same typeface. */
export async function certificateLine(text: string, size: number, fill: string) {
  const { svg, width, height } = await certificateLineSvg(text, size, fill);
  return drawn(svg, width, height);
}

// eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture by next/og, never a page
const drawn = (svg: string, width: number, height: number) => <img src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} width={width} height={height} />;

export const certificateHeight = (width: number) => Math.round((width * PAGE_H) / PAGE_W);
