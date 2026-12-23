import { redirect } from "next/navigation";

/**
 * AI for HR Practitioners is taken in its own course app, /learn/ai-for-hr, in
 * the System Design look. This older outline page sends everyone there, so
 * every link to the course opens the same one (user, 24 Dec).
 */
export default function AiForHrOverviewPage() {
  redirect("/learn/ai-for-hr");
}
