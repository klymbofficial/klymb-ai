import { joinFrom, type CourseTags } from "@/lib/course-attribution";
import type { Metadata } from "next";
import { JoinPanel } from "@/components/join/JoinPanel";
import { shareTags } from "@/lib/share-card";
import { VIBE_COURSE } from "@/lib/vibe-course";

const about = {
  title: "Get the Vibe Code to Production details",
  description: "Leave your details and we'll WhatsApp you everything about Klymb.ai's Vibe Code to Production course.",
};

/*
 * /join for the vibe coding course. Link-only like /join, and shared the same
 * way: klymb.ai/join/vibe-code?from=ig. A sent form opens the course's page,
 * where they sign in and buy.
 */
export const metadata: Metadata = { ...about, ...shareTags(VIBE_COURSE, about), robots: { index: false, follow: false } };

const topics = ["Security", "Data & secrets", "APIs & payments", "Performance", "Going live"];

export default async function VibeJoinPage({ searchParams }: { searchParams: Promise<CourseTags> }) {
  const from = joinFrom(await searchParams);
  return <JoinPanel course="vibe-code" headline="AI built the app." accent="You make it ready for real users." topics={topics} from={from} />;
}
