import { HIDE_MONEY } from "@/lib/site-status";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Inclusions } from "@/components/home/Inclusions";
import { Pricing } from "@/components/home/Pricing";
import { ButtonLink } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProgramTimeline } from "@/components/program/ProgramTimeline";
import { DayExplorer } from "@/components/program/DayExplorer";
import { trackImages } from "@/data/track-images";
import { tracks } from "@/data/tracks";
import { careerAreaListed, listed } from "@/data/course-cards";

export const metadata: Metadata = {
  title: "How the 30-Day Career Tracks Work",
  description: "Explore the daily projects, weekly checkpoints and interview practice that make up a 30-day career track at Klymb.ai.",
};

export default function ProgramPage() {
  // The 30-day tracks are explained here; none is listed on the live site yet, so go to the course list.
  if (!careerAreaListed) redirect("/courses");
  // Only what the explorer draws crosses to the client, not whole tracks.
  const explorer = listed(tracks).map((t) => ({
    slug: t.slug,
    name: t.name,
    image: trackImages[t.slug].src,
    weeks: t.weeks.map(({ week, title, challenges, assessment }) => ({ week, title, challenges, assessment })),
  }));

  return (
    <>
      <PageHeader eyebrow="How it works" title="A structured 30-day career transformation." intro="Not a video course. A daily rhythm of workplace problems, weekly checkpoints and interview practice for one chosen role.">
        <ButtonLink href="/tracks" soft arrow>Choose your track</ButtonLink>
      </PageHeader>
      <ProgramTimeline />
      <Inclusions />
      <DayExplorer tracks={explorer} />
      {!HIDE_MONEY && <Pricing />}
    </>
  );
}
