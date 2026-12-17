import "server-only";
import { labsForMedia, trustOpsModule } from "@/data/trust-ops/course";
import { labHasFile, mediaKey, mediaOf } from "@/lib/trust-ops/media";

/**
 * Which private file a course address stands for, or null for anything else
 * (user, 15 + 17 Dec). Shared by the company workspace's routes and the
 * preview link's, so both serve exactly the same files. Callers check who is
 * asking first.
 */
export type CourseFile = { key: string; type: string; seconds?: number };

/** A module's video or its thumbnail ("poster"). The video link lasts three hours, long enough to watch with pauses. */
export function moduleFile(module: string, file: string): CourseFile | null {
  const m = /^[1-8]$/.test(module) ? trustOpsModule(Number(module)) : null;
  if (!m) return null;
  if (file === "video") return { key: `trust-ops/videos/module-${m.no}.mp4`, type: "video/mp4", seconds: 3 * 3600 };
  if (file === "poster") return { key: `trust-ops/thumbs/module-${m.no}.jpg`, type: "image/jpeg" };
  return null;
}

/** One media file of a lab case: only a file the lab lists. */
export function labMediaFile(labSlug: string, file: string): CourseFile | null {
  const media = mediaOf(file);
  if (!media || !labsForMedia(labSlug).some((l) => labHasFile(l, file))) return null;
  return { key: mediaKey(labSlug, file), type: media.type };
}
