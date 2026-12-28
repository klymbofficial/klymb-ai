import type { MetadataRoute } from "next";
import { availablePrograms, industries, programsForIndustry, programsForRole, roles } from "@/data/catalog";
import { site } from "@/data/config";
import { challenges, publicPath, tracks } from "@/data/tracks";
import { careerAreaListed, isListed, listed, roadmapCourses } from "@/data/course-cards";
import { ALL_HACKATHONS } from "@/data/hackathon";
import { openPrograms } from "@/lib/catalog-seo";

/** Canonical public pages only. A build timestamp isn't a content modification date. */
export default function sitemap(): MetadataRoute.Sitemap {
  const careerTracks = listed(tracks);
  const liveChallenges = listed(challenges);
  const paths = [
    "",
    ...(careerAreaListed ? ["/program", "/tracks"] : []),
    ...careerTracks.map(publicPath),
    "/courses",
    ...roles.filter((r) => openPrograms(programsForRole(r.slug)).length).map((r) => `/courses/roles/${r.slug}`),
    ...industries.filter((i) => openPrograms(programsForIndustry(i.slug)).length).map((i) => `/courses/industries/${i.slug}`),
    ...listed(availablePrograms).map((p) => `/courses/${p.slug}`),
    ...listed(roadmapCourses).map((c) => `/courses/${c.slug}`),
    ...["agentic-ai", "ai-cohort", "data-analyst"].filter(isListed).map((slug) => `/courses/${slug}`),
    ...(liveChallenges.length ? ["/challenges"] : []),
    ...liveChallenges.map(publicPath),
    "/hackathons",
    ...ALL_HACKATHONS.map((h) => `/hackathons/${h.slug}`),
    "/hold-on",
    "/system-design",
    "/system-design/english",
    "/learn/system-design",
    ...["ai-for-hr", "ai-for-project-managers", "vibe-code-to-production"].filter(isListed).map((slug) => `/learn/${slug}`),
    "/subscription",
    "/teams",
    "/counseling",
    "/webinar",
    "/internship",
    "/training-solutions",
    "/organizations",
    "/why-klymb",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/refund-policy",
    "/cookies",
  ];

  return paths.map((path) => ({ url: site.url + path }));
}
