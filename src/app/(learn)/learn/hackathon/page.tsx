import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { HackathonLanding } from "@/components/hackathon/landing/HackathonLanding";
import { HackathonMine } from "@/components/hackathon/landing/HackathonMine";
import { HackathonSwitcher } from "@/components/hackathon/landing/HackathonSwitcher";
import { loadHackathonPage } from "@/components/hackathon/landing/load";
import { LearnerTopBar } from "@/components/learner/LearnerTopBar";
import { HACKATHON, HACKATHONS, hackathonBySlug } from "@/data/hackathon";
import { myTeam } from "@/lib/hackathon";
import { currentEmail } from "@/auth";

export const metadata: Metadata = { title: "Hackathon", robots: { index: false, follow: false } };

/**
 * The hackathons inside the learner app: the same designed page as the public
 * /hackathons, under the sidebar, with the person's own part under the hero.
 * A switcher on top moves between the hackathons; with no `?event=` it opens
 * the one they're enrolled in (the first, if both).
 */
export default async function MyHackathonPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const email = await currentEmail();
  const asked = hackathonBySlug((await searchParams).event ?? "");
  // Signed out, the public page has the sign-in and comes back to registration:
  // that event's own page when the link names one, else the page that lists both.
  if (!email) redirect(asked ? `/hackathons/${asked.slug}#register` : "/hackathons#register");

  const enrolledIn = await Promise.all(HACKATHONS.map(async (hackathon) => ({ hackathon, enrolled: Boolean(await myTeam(email, hackathon)) })));
  const hackathon = asked ?? enrolledIn.find((i) => i.enrolled)?.hackathon ?? HACKATHON;

  const { session, name, landing, mine } = await loadHackathonPage(undefined, hackathon);
  return (
    <>
      <LearnerTopBar name={name} image={session?.user?.image} />
      <HackathonSwitcher items={enrolledIn} current={hackathon.slug} hrefFor={(slug) => `/learn/hackathon?event=${slug}`} />
      <HackathonLanding {...landing} inApp middle={<HackathonMine {...mine} />} />
    </>
  );
}
