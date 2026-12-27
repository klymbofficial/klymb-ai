import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { shareTags } from "@/lib/share-card";

const about = {
  title: "AI for Project Managers",
  description: "A free 30-day course for people who already run projects. Find what AI guessed, missed or smoothed over in your plans, dates, budgets and reports.",
};
export const metadata: Metadata = { ...about, ...shareTags("ai-for-project-managers", about), alternates: { canonical: "/learn/ai-for-project-managers" } };

/**
 * AI for Project Managers is taken in its own course app,
 * /learn/ai-for-project-managers. This address sends everyone there, so every
 * link to the course opens the same one.
 */
export default function AiForProjectManagersCoursePage() {
  redirect("/learn/ai-for-project-managers");
}
