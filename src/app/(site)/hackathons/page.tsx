import type { Metadata } from "next";
import { auth, verifiedEmailFrom } from "@/auth";
import { HackathonHub } from "@/components/hackathon/landing/HackathonHub";
import { HACKATHONS, hackathonPhase } from "@/data/hackathon";
import { myTeam, publishedResults } from "@/lib/hackathon";

export const metadata: Metadata = {
  title: "Hackathons",
  description: "Choose a live Klymb build sprint or the Klymb × Xpectrum workflow collaboration, then enroll solo or with a team.",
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
      phase: hackathonPhase(results.length > 0, undefined, hackathon),
      enrolled: Boolean(team),
    };
  }));

  return <HackathonHub items={items} />;
}
