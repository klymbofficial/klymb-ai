import type { Lab } from "@/data/trust-ops/types";
import { courseHome, type CourseWhere } from "@/lib/trust-ops/where";

/**
 * Media files on lab cases (user, 15 Dec): kind by extension, and the only
 * names that may be served. Pure, so the browser can use it too.
 */
export type MediaKind = "image" | "video" | "audio";

const KINDS: Record<string, { kind: MediaKind; type: string }> = {
  jpg: { kind: "image", type: "image/jpeg" },
  jpeg: { kind: "image", type: "image/jpeg" },
  png: { kind: "image", type: "image/png" },
  webp: { kind: "image", type: "image/webp" },
  mp4: { kind: "video", type: "video/mp4" },
  webm: { kind: "video", type: "video/webm" },
  mp3: { kind: "audio", type: "audio/mpeg" },
  m4a: { kind: "audio", type: "audio/mp4" },
  wav: { kind: "audio", type: "audio/wav" },
  ogg: { kind: "audio", type: "audio/ogg" },
};

const NAME = /^[a-z0-9][a-z0-9_-]{0,60}\.([a-z0-9]{3,4})$/;

/** The file's kind and content type, or null for a name that isn't a media file we serve. */
export function mediaOf(name: string): { kind: MediaKind; type: string } | null {
  const m = NAME.exec(name);
  return m ? KINDS[m[1]] ?? null : null;
}

/** Whether a lab lists this file on one of its cases: nothing else is ever served. */
export function labHasFile(lab: Lab, name: string): boolean {
  return lab.sections.some((s) =>
    s.cases?.some((c) => c.files?.some((f) => f.name === name) || c.inputs?.some((i) => i.files.some((f) => f.name === name))) ||
    s.tasks.some((t) => t.kind === "sort" && t.items.some((it) => it.files?.some((f) => f.name === name) || it.variants?.some((v) => v.some((f) => f.name === name)))),
  );
}

/** Where the file sits in the bucket (or under .data/ locally). */
export const mediaKey = (labSlug: string, name: string) => `trust-ops/${labSlug}/${name}`;

/** The page address the browser asks for; the route checks who is asking. */
export const mediaHref = (w: CourseWhere, labSlug: string, name: string) =>
  `${courseHome(w)}/labs/${labSlug}/media/${name}`;
