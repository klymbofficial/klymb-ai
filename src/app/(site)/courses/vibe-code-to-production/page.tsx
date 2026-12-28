import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { shareTags } from "@/lib/share-card";
import { VIBE_COURSE, VIBE_PATH } from "@/lib/vibe-course";

const about = {
  title: "Vibe Code to Production",
  description: "A 21-day course for people who build with AI. Break an AI-built shop, fix it with your AI tool, and prove every fix.",
};
export const metadata: Metadata = { ...about, ...shareTags(VIBE_COURSE, about), alternates: { canonical: VIBE_PATH } };

/** The course is taken in its own app, /learn/vibe-code-to-production; this address sends everyone there. */
export default function VibeCodeCoursePage() {
  redirect(VIBE_PATH);
}
