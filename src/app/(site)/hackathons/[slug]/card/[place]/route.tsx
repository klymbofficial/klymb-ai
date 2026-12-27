import { ImageResponse } from "next/og";
import { hackathonBySlug } from "@/data/hackathon";
import { storyFor } from "@/data/hackathon/winners";
import { shareFonts, winnerImage } from "@/components/hackathon/share-images";
import { publishedResults } from "@/lib/hackathon";

/**
 * A winner's card to post (user, 27 Dec): /hackathons/<event>/card/<place>,
 * a 1200 × 1200 PNG. Only for a published place; anything else is a 404.
 */
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: RouteContext<"/hackathons/[slug]/card/[place]">) {
  const { slug, place } = await params;
  const h = hackathonBySlug(slug);
  const n = Number(place);
  if (!h || !Number.isInteger(n) || n < 1 || n > 3) return new Response("Not found", { status: 404 });
  const result = (await publishedResults(h)).find((r) => r.place === n);
  if (!result) return new Response("Not found", { status: 404 });
  return new ImageResponse(winnerImage(h, result, storyFor(h.eventId, result.code)), {
    width: 1200,
    height: 1200,
    fonts: await shareFonts(),
    // Short, so a change of places shows within minutes.
    headers: { "Cache-Control": "public, max-age=300, s-maxage=300" },
  });
}
