import type { MetadataRoute } from "next";
import { site } from "@/data/config";

/** Index the public site; keep the signed-in areas and the API out of search. */
export default function robots(): MetadataRoute.Robots {
  return {
    // System Design, AI for HR and AI for Project Managers have public outlines. The rest of /learn is signed-in.
    // OpenAI's search, ads and user-fetch bots are named outright so ChatGPT's checks see them allowed; same paths as everyone.
    rules: [{
      userAgent: ["*", "OAI-SearchBot", "OAI-AdsBot", "ChatGPT-User"],
      allow: ["/", "/learn/system-design", "/learn/ai-for-hr", "/learn/ai-for-project-managers", "/learn/vibe-code-to-production"],
      // Match the workspace root and its children without blocking /organizations.
      disallow: ["/admin", "/sales", "/org$", "/org/", "/assessment/", "/course-preview/", "/learn", "/dashboard", "/api/"],
    }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
