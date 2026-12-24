import type { Metadata } from "next";
import Link from "next/link";
import { assigningCompanyBrand } from "@/lib/company/branding-data";
import { companyCourseEmail } from "@/lib/company/auth";
import { CLAUDE_COURSE } from "@/lib/company/upskill-course";
import { db } from "@/lib/db/client";
import { getTrack } from "@/data/tracks";
import { shareTags } from "@/lib/share-card";

/** A learner sharing their track or day page shares the course: its card and name, on every page under here. */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const track = getTrack((await params).slug);
  return track ? shareTags(track.slug, { title: track.name, description: track.description }) : {};
}

/** On the Claude bootcamp, someone whose company assigned it sees who did, and the way back to that workspace (user, 21 Dec). */
export default async function TrackLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const email = slug === CLAUDE_COURSE ? await companyCourseEmail(CLAUDE_COURSE) : null;
  const sql = email ? db() : null;
  const company = sql && email ? await assigningCompanyBrand(sql, email, CLAUDE_COURSE) : null;
  return (
    <>
      {company && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-ink px-4 py-2 text-sm text-white sm:px-8" style={company.accent ? { backgroundColor: company.accent } : undefined}>
          <span>Assigned by <strong>{company.name}</strong></span>
          <Link href={`/org/${company.slug}/learning/${CLAUDE_COURSE}`} className="font-bold underline underline-offset-2">Back to My Upskill</Link>
        </div>
      )}
      {children}
    </>
  );
}
