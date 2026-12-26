import type { Metadata } from "next";
import { auth, verifiedEmailFrom } from "@/auth";
import { HackathonHub } from "@/components/hackathon/landing/HackathonHub";
import { HACKATHONS } from "@/data/hackathon";
import { currentPhase, myTeam, publishedResults } from "@/lib/hackathon";

export const metadata: Metadata = {
  title: "AI Hackathons & Coding Challenges",
  description: "Explore Klymb hackathons, from the Vibe Code competition to the Xpectrum workflow challenge. Find event dates, team rules and submission requirements.",
};

/**
 * The hackathon's public page, where anyone registers: sign in with Google
 * under the hero, then the form, then their team. No course is needed.
 * Learners get the same page inside their app at /learn/hackathon.
 */
export default async function HackathonsPage() {
  const email = verifiedEmailFrom(await auth());
  const items = await Promise.all(HACKATHONS.map(async (hackathon) => {
    const [results, team] = await Promise.all([
      publishedResults(hackathon),
      email ? myTeam(email, hackathon) : Promise.resolve(null),
    ]);
    return {
      hackathon,
      phase: await currentPhase(hackathon, results.length > 0),
      enrolled: Boolean(team),
    };
  }));

  return <HackathonHub items={items} />;
}
