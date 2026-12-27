import { ImageResponse } from "next/og";
import { hackathonBySlug, HACKATHON } from "@/data/hackathon";
import { eventImage, shareFonts } from "@/components/hackathon/share-images";
import { publishedResults } from "@/lib/hackathon";

/**
 * The card shown when a hackathon's page is shared on LinkedIn, WhatsApp or
 * X (user, 27 Dec): the winners once they are published, else the event's
 * line. Drawn on each request, so it changes the moment winners go live.
 */
export const dynamic = "force-dynamic";
export const alt = "Klymb hackathon";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const h = hackathonBySlug((await params).slug) ?? HACKATHON;
  const [results, fonts] = await Promise.all([publishedResults(h), shareFonts()]);
  return new ImageResponse(eventImage(h, results), { ...size, fonts });
}
