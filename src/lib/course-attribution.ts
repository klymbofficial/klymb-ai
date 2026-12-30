import { campaignOf } from "@/lib/sd-offer";

export type CourseTags = {
  from?: string | string[];
  utm_campaign?: string | string[];
  join_from?: string | string[];
  utm_source?: string | string[];
  utm_medium?: string | string[];
  utm_id?: string | string[];
};

// Shared creative names can span ad accounts. A resolved Meta campaign ID
// is more specific. Ignore placeholders and IDs from other ad networks.
function metaTag(tags: CourseTags) {
  if (typeof tags.utm_id !== "string" || !/^\d{12,22}$/.test(tags.utm_id)) return null;
  if (tags.utm_source !== "meta" || !["paid", "paid_social"].includes(String(tags.utm_medium))) return null;
  return "meta-" + tags.utm_id;
}

/** Keep the join form, sales report and GA visit parser on the same label. */
export function joinFrom(tags: CourseTags): string {
  const id = metaTag(tags);
  if (id) return id;
  if (typeof tags.from === "string" && tags.from.trim()) return tags.from;
  const campaign = campaignOf(tags.utm_campaign);
  // The live System Design creative uses different GA and CRM names.
  if (campaign === "system_design_dec26") return "meta-sd-dec26";
  return campaign?.replace(/^join-/, "").replace(/[_.]/g, "-") ?? "";
}

/** A join tag identifies the form in Sales. GA continues to see the original UTM. */
export function courseCampaign(tags: CourseTags) {
  const campaign = campaignOf(tags.utm_campaign);
  if (campaign && typeof tags.join_from === "string" && /^[a-z0-9-]{1,40}$/.test(tags.join_from)) {
    return "join-" + tags.join_from;
  }
  return metaTag(tags) ?? campaign;
}

/** Only augment paths built by the course, never accept a redirect from a visitor. */
export function carryCourseTags(path: string, source: URLSearchParams, allowClickId: boolean) {
  const target = new URL(path, "https://www.klymb.ai");
  const out = target.searchParams;
  const original = campaignOf(source.get("utm_campaign"));
  const payment = out.get("utm_campaign");
  if (original && payment?.startsWith("join-") && payment !== original) {
    out.set("join_from", payment.slice(5));
    out.set("utm_campaign", original);
  }
  if (original && payment && payment === metaTag(Object.fromEntries(source))) out.set("utm_campaign", original);
  for (const key of ["utm_source", "utm_medium", "utm_content", "utm_term", "utm_id"]) {
    const value = source.get(key);
    if (value && /^[A-Za-z0-9_. -]{1,100}$/.test(value)) out.set(key, value);
  }
  // The external browser will not share the Instagram webview's pixel cookies.
  // Never put a click ID into the Google callback, analytics payload or payment.
  const click = source.get("fbclid");
  if (allowClickId && click && /^[A-Za-z0-9_-]{1,512}$/.test(click)) out.set("fbclid", click);
  return target.pathname + target.search;
}

/** A missing or cross-origin Referer must never displace the form's own campaign. */
export function courseReturn(path: string, headers: Pick<Headers, "get">) {
  try {
    const page = new URL(headers.get("referer") ?? "");
    if (page.origin !== headers.get("origin") || page.pathname !== path.split("?")[0]) return path;
    const source = page.searchParams;
    const campaign = courseCampaign(Object.fromEntries(source));
    if (!campaign || campaign !== new URL(path, page.origin).searchParams.get("utm_campaign")) return path;
    return carryCourseTags(path, source, false);
  } catch {
    return path;
  }
}
