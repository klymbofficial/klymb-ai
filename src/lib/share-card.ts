import type { Metadata } from "next";
import { getIndustry, getRole, industries, roles } from "@/data/catalog";
import { libraryCourses } from "@/data/course-cards";
import { allTracks, getTrack } from "@/data/tracks";

/**
 * What a course link shows when it is shared on WhatsApp, LinkedIn or X: that
 * course's own name and picture, never the site's "Job-Ready in 30 Days" card.
 *
 * Every course page spreads `shareTags(<slug>, …)` into its metadata. A page
 * without it silently inherits the root layout's card, which is how new course
 * links kept showing the wrong one; scripts/check-share-cards.mjs stops the
 * build when a course page has neither this nor an opengraph-image of its own.
 *
 * The picture is drawn by app/share-card/[slug]/route.tsx.
 */
export interface ShareCard { label: string; name: string; facts: string[] }

const LIBRARY = "courses";
const CHALLENGES = "challenges";

/** Page keys beside the course slugs: the lists people also share. */
export const roleKey = (slug: string) => `role-${slug}`;
export const industryKey = (slug: string) => `industry-${slug}`;

export function shareCard(slug: string): ShareCard | null {
  if (slug === LIBRARY) return { label: "Courses", name: "Klymb courses", facts: ["AI", "Data", "Engineering", "Product"] };
  if (slug === CHALLENGES) return { label: "Challenges", name: "Klymb challenges", facts: ["A task a day", "Built in public"] };

  const course = libraryCourses.find((c) => c.slug === slug);
  if (course) {
    const { card } = course;
    // "30-day challenge" already says the length; "Self-paced course" needs its "8 modules". The invented hours, ratings and learner counts stay off.
    const length = card && !/^\d/.test(course.kind) ? [`${card.lessons} ${card.unit ?? "lessons"}`] : [];
    return { label: course.category, name: course.name, facts: [course.kind.split(" · ")[0], ...length, ...(card ? [card.level] : [])] };
  }

  const track = getTrack(slug);
  if (track) return { label: track.kind === "challenge" ? "Challenge" : "Career track", name: track.name, facts: [track.kind === "challenge" ? "60-day challenge" : "30-day career track"] };

  const role = slug.startsWith("role-") ? getRole(slug.slice(5)) : undefined;
  if (role) return { label: "Courses by role", name: `${role.name} courses`, facts: ["Learn by doing the work"] };
  const industry = slug.startsWith("industry-") ? getIndustry(slug.slice(9)) : undefined;
  if (industry) return { label: "Courses by industry", name: `${industry.name} courses`, facts: ["Learn by doing the work"] };
  return null;
}

/** Every slug with a card, each drawn once at build time. */
export const shareCardSlugs = (): string[] => [...new Set([
  LIBRARY, CHALLENGES,
  ...libraryCourses.map((c) => c.slug),
  ...allTracks.map((t) => t.slug),
  ...roles.map((r) => roleKey(r.slug)),
  ...industries.map((i) => industryKey(i.slug)),
])];

/** The share part of a course page's metadata. Throws on an unknown slug, so a typo fails the build instead of showing the site's card. */
export function shareTags(slug: string, { title, description }: { title: string; description: string }): Pick<Metadata, "openGraph" | "twitter"> {
  if (!shareCard(slug)) throw new Error(`No share card for "${slug}" (src/lib/share-card.ts)`);
  const full = `${title} | Klymb.ai`;
  const images = [{ url: `/share-card/${slug}`, width: 1200, height: 630, type: "image/png", alt: full }];
  return {
    openGraph: { type: "website", siteName: "Klymb.ai", locale: "en_IN", url: "./", title: full, description, images },
    twitter: { card: "summary_large_image", site: "@KlymbAI", title: full, description, images },
  };
}
