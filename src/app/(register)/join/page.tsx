import type { Metadata } from "next";
import { JoinPanel } from "@/components/join/JoinPanel";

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

type Search = { searchParams: Promise<{ from?: string | string[] }> };

export default async function JoinPage({ searchParams }: Search) {
  const { from } = await searchParams;
  return <JoinPanel course="system-design" headline="The interview round everyone fears." accent="Made simple." topics={topics} from={String(from ?? "")} />;
}
