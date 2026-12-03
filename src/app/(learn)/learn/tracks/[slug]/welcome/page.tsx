import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ClaudeWelcome } from "@/components/challenge/claude-welcome/ClaudeWelcome";
import { KlymbLogo } from "@/components/layout/KlymbLogo";
import { CLAUDE_WHATSAPP_GROUP } from "@/lib/claude-community";
import { claudeWelcomeOf, welcomeNext } from "@/lib/claude-setup";
import { requireLearner } from "@/lib/learner/data";
import { splitPhone } from "@/lib/sd-offer";

export const metadata: Metadata = { title: "Welcome to the bootcamp", robots: { index: false, follow: false } };

const TRACK = "claude";

/**
 * Right after enrolling on the Claude bootcamp, and before Day 0 for anyone
 * enrolled earlier (user, 3 Dec): phone, LinkedIn (optional), then the
 * WhatsApp group (join or skip), one question a screen. Done once; after that
 * this page only sends them on to `next`.
 */
export default async function ClaudeWelcomePage({
  params, searchParams,
}: { params: Promise<{ slug: string }>; searchParams: Promise<{ next?: string }> }) {
  const { slug } = await params;
  if (slug !== TRACK) notFound();
  const next = welcomeNext((await searchParams).next);

  const state = await requireLearner(TRACK);
  if (state.state === "not-enrolled") redirect(`/challenges/${TRACK}`);
  const welcome = await claudeWelcomeOf(state.learner.id);
  if (welcome.done) redirect(next);

  const saved = splitPhone(welcome.phone);
  return (
    <div className="flex min-h-svh flex-col bg-[#f5f5f7]">
      <header className="flex h-16 items-center justify-center">
        <KlymbLogo href="/dashboard" label="Klymb.ai dashboard" />
      </header>
      <main className="flex flex-1 flex-col items-center px-4 pt-4 pb-16 sm:pt-10">
        <ClaudeWelcome
          firstName={state.learner.name.split(" ")[0] || "there"}
          phone={welcome.phone ? saved : null}
          linkedin={welcome.linkedinSlug ? `linkedin.com/in/${welcome.linkedinSlug}` : ""}
          group={CLAUDE_WHATSAPP_GROUP}
          next={next}
        />
      </main>
    </div>
  );
}
