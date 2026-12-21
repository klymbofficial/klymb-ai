import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AiEngDayPage } from "@/components/company/learn/AiEngPages";
import { ClaudeDayPage } from "@/components/company/learn/ClaudePages";
import { requireCompany } from "@/lib/company/auth";
import { AI_ENGINEERING_COURSE, CLAUDE_COURSE } from "@/lib/company/upskill-course";

export const metadata: Metadata = { title: "Day", robots: { index: false, follow: false } };

/** One day of a course checked from GitHub (user, 12 Dec): AI Engineering for Beginners, and the Claude bootcamp (user, 21 Dec: Day 0 is its set-up). */
export default async function CourseDayPage({ params, searchParams }: { params: Promise<{ slug: string; course: string; day: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { slug, course, day } = await params;
  const member = await requireCompany(slug);
  if (!/^\d{1,2}$/.test(day)) notFound();
  if (course === AI_ENGINEERING_COURSE) return <AiEngDayPage member={member} dayNo={Number(day)} sp={await searchParams} />;
  if (course === CLAUDE_COURSE) return <ClaudeDayPage member={member} dayNo={Number(day)} sp={await searchParams} />;
  notFound();
}
