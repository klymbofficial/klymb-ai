import { joinFrom } from "@/lib/course-attribution";

const MAX = 60;

/** A link's tag as it is kept: small letters, digits and dashes, or empty for none. Used on both sides, as the browser is never trusted. */
export function linkTag(value: unknown): string {
  return typeof value === "string" ? value.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, MAX).replace(/^-+|-+$/g, "") : "";
}

/**
 * Which link opened a challenge page, from its address: ?from=ig, or the utm
 * tags our emails and ads carry. A Meta ad always starts with "meta-", which
 * is how Sales › Ads & sources knows it is one.
 */
export function challengeLink(search: string): string {
  const tags = Object.fromEntries(new URLSearchParams(search));
  const by = linkTag(joinFrom(tags));
  if (by.startsWith("meta-") || linkTag(tags.from)) return by;
  const source = linkTag(tags.utm_source);
  return linkTag([source, by].filter((v, i, all) => v && all.indexOf(v) === i).join("-"));
}
