import { joinFrom, type CourseTags } from "@/lib/course-attribution";
import type { Metadata } from "next";
import { JoinPanel } from "@/components/join/JoinPanel";
import { ADVANCED_TITLE } from "@/data/system-design/advanced";
import { SD_OFFER, sdOfferOpen } from "@/lib/sd-offer";

/*
 * A link-only page: not in the menu or the sitemap, and search engines are
 * asked not to index it. Shared from Instagram stories, webinars and
 * hackathons as klymb.ai/join?from=ig, ?from=webinar-21nov and so on.
 */
export const metadata: Metadata = {
  title: "Get the System Design details",
  description: "Leave your details and we'll WhatsApp you everything about Klymb.ai's System Design course.",
  robots: { index: false, follow: false },
};

const topics = ["Load balancers", "Caching", "Databases", "Design WhatsApp", "Design Uber"];

type Search = { searchParams: Promise<CourseTags> };

export default async function JoinPage({ searchParams }: Search) {
  const from = joinFrom(await searchParams);
  // Gone by itself when the offer ends, so the page never shows a price that no longer holds.
  const offer = sdOfferOpen()
    ? { price: SD_OFFER.price, full: SD_OFFER.full, ends: SD_OFFER.endsLabel, bonus: `Enroll by then and get the ${ADVANCED_TITLE} course free (launching soon).` }
    : null;
  return <JoinPanel offer={offer} course="system-design" headline="The interview round everyone fears." accent="Made simple." topics={topics} from={from} />;
}
