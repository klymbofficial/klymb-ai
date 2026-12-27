import "server-only";
import { headers } from "next/headers";
import { auth, verifiedEmailFrom } from "@/auth";
import { HACKATHON, type HackathonConfig } from "@/data/hackathon";
import { currentPhase, hasInterest, myTeam, previewStage, publishedResults } from "@/lib/hackathon";
import { previewStageAllowed } from "@/lib/hackathon-preview";
import { teamScorecard } from "@/lib/hackathon-scorecard";
import { readProfile } from "@/lib/profile";
import { inAppBrowser } from "@/lib/sd-offer";

/**
 * Everything the hackathon page needs for one visitor, signed in or not:
 * the event's phase and winners, and for a signed-in person their team,
 * whether they asked to be notified, and the form's prefill; once the winners
 * are published, their team's own scorecard. Shared by the public /hackathons
 * and the learner app's /learn/hackathon.
 */
export async function loadHackathonPage(signin?: string, hackathon: HackathonConfig = HACKATHON) {
  const session = await auth();
  const email = verifiedEmailFrom(session);
  const results = await publishedResults(hackathon);
  const phase = await currentPhase(hackathon, results.length > 0);
  /** The preview stage switch: drawn on previews and `next dev` only. */
  const preview = previewStageAllowed() ? { stage: await previewStage() } : null;
  const [team, interested, profile] = email
    ? await Promise.all([myTeam(email, hackathon), hasInterest(email, hackathon), readProfile(email, session?.user?.name).then((r) => r.profile)])
    : [null, false, null];
  const name = profile?.name || session?.user?.name || (email ? email.split("@")[0] : "");
  // Only the signed-in member's own team, and only once the winners are out.
  const scorecard = team?.entry && phase === "results" && results.length > 0 ? await teamScorecard(team.id, hackathon) : null;
  return {
    session,
    email,
    name,
    landing: { phase, results, team, hackathon, preview, scorecard: Boolean(scorecard) },
    mine: {
      phase,
      results,
      team,
      hackathon,
      email,
      interested,
      scorecard,
      defaults: {
        name,
        phone: profile?.phone ?? "",
        college: profile?.institution ?? "",
        graduationYear: profile?.graduationYear ? String(profile.graduationYear) : "",
      },
      inAppBrowser: inAppBrowser((await headers()).get("user-agent") ?? ""),
      signInFailed: signin === "failed",
    },
  };
}
