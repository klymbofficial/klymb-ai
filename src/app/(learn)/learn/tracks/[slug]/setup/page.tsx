import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { ClaudeShareKit } from "@/components/challenge/ClaudeShareKit";
import { ClaudeDayView } from "@/components/challenge/claude-day/ClaudeDayView";
import { CLAUDE_TOTAL_DAYS } from "@/components/challenge/claude-days";
import { ContentGuard } from "@/components/learner/ContentGuard";
import { LearnerTopBar } from "@/components/learner/LearnerTopBar";
import { CLAUDE_DAY0, CLAUDE_DAY0_DOWNLOADS } from "@/data/challenges/claude-day0";
import { getCurriculum } from "@/data/curricula";
import { getAdmin } from "@/lib/admin/auth";
import { CLAUDE_WHATSAPP_GROUP } from "@/lib/claude-community";
import { requireClaudeWelcome } from "@/lib/claude-setup";
import { requireLearner } from "@/lib/learner/data";

export const metadata: Metadata = { title: "Day 0 · Welcome & Setup", robots: { index: false, follow: false } };

const TRACK = "claude";

/**
 * Day 0 of the Claude bootcamp: the setup video and the starter kit. Open to
 * everyone enrolled from the day they enroll, before the course itself opens
 * (user, 3 Dec), and to admins with ?preview=1. Nothing to submit: the
 * starter kit's `python check.py day0` is the check.
 */
export default async function ClaudeSetupPage({
  params, searchParams,
}: { params: Promise<{ slug: string }>; searchParams: Promise<{ preview?: string }> }) {
  const { slug } = await params;
  if (slug !== TRACK) notFound();

  const preview = (await searchParams).preview === "1" && !!(await getAdmin());
  let viewer: { name: string; email: string };
  if (preview) {
    const admin = (await getAdmin())!;
    viewer = { name: admin.name ?? "Admin", email: admin.email };
  } else {
    const state = await requireLearner(TRACK);
    if (state.state === "not-enrolled") redirect("/learn");
    // Phone, LinkedIn and the WhatsApp group come first (user, 3 Dec).
    await requireClaudeWelcome(state.learner.id, `/learn/tracks/${TRACK}/setup`);
    viewer = state.learner;
  }

  const session = await auth();
  const q = preview ? "?preview=1" : "";
  const base = `/learn/tracks/${TRACK}`;
  const day1 = getCurriculum(TRACK)?.days.find((d) => d.day === 1);

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <LearnerTopBar name={viewer.name} image={session?.user?.image} compact />
      {preview && (
        <div className="border-b border-line/30 bg-ink px-6 py-2.5 text-sm font-bold text-white">Admin preview · Day 0 is open to every enrolled Claude learner</div>
      )}
      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-8 sm:py-10">
        <Link href={preview ? "/admin/courses" : base} className="group mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink/80 underline underline-offset-4 hover:text-[#03535F]">
          <ArrowLeft aria-hidden="true" className="size-3.5 transition-transform group-hover:-translate-x-0.5" /> Back to the bootcamp
        </Link>
        <ContentGuard email={viewer.email} watermark={false}>
          <ClaudeDayView
            entry={CLAUDE_DAY0}
            totalDays={CLAUDE_TOTAL_DAYS}
            submitted={false}
            downloads={CLAUDE_DAY0_DOWNLOADS.map((d) => ({ label: d.label, note: d.note, primary: d.primary, href: `/api/claude-kit/${d.file}` }))}
            community={<ClaudeShareKit group={CLAUDE_WHATSAPP_GROUP} bare />}
            nav={{ prev: null, next: day1 ? { href: `${base}/day/1${q}`, day: 1, title: day1.title } : null }}
          />
        </ContentGuard>
      </main>
    </div>
  );
}
