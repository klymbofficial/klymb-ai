/**
 * Which ad or link brought each person, worked out from what the site already saves.
 *
 * A link carries a tag: klymb.ai/join?from=meta-sd-dec26. The tag is written
 * on the lead ("Join form · meta-sd-dec26", and a dated line in its notes every
 * time the form is sent), and goes on to the course page and the payment as
 * the campaign "join-meta-sd-dec26". A link straight to a course page carries
 * utm_campaign instead, which is saved on the payment. Pure, so it is unit-tested.
 *
 * A "link" here is lib/join's label: "ig" is System Design, "Vibe Code · ig"
 * the vibe coding course, "" the System Design form with no tag.
 *
 * A new ad shows by itself when its tag starts with "meta-". Adding it to
 * META_ADS gives it a readable name.
 */
import { JOIN_COURSES, joinLabel, joinLink, joinSource } from "@/lib/join";
import { labelOf, SOURCES } from "@/lib/sales";
import { ENGLISH_CAMPAIGN } from "@/lib/sd-offer";
import { VIBE_COURSE, VIBE_PATH } from "@/lib/vibe-course";

interface Ad {
  name: string;
  /** Set when the ad links straight to the course page: visits and forms can't be counted, only payments. */
  page?: string;
  /** Listed even with nobody yet, so a zero can be seen. */
  running?: boolean;
}

/** Meta ads by tag. */
export const META_ADS: Readonly<Record<string, Ad>> = {
  "meta-sd-dec26": { name: "System Design ad · interview skit video", running: true },
  "vibe-dec26": { name: "Vibe Code ad · 42 second video", page: VIBE_PATH, running: true },
  system_design_dec26: { name: "System Design ad · straight to the course", page: "/system-design" },
};

/** People who paid with no tag and never filled a form. Not a tag a link could carry: tags have no spaces. */
export const DIRECT = "no mark";

const VIBE_LABEL = joinLabel("vibe-code", "");
const isVibe = (link: string) => link === VIBE_LABEL || link.startsWith(`${VIBE_LABEL} · `);
/** The tag alone, without the course in front of it. */
const bare = (link: string) => (isVibe(link) ? link.slice(VIBE_LABEL.length + 3) : link);

export function isMetaAd(link: string): boolean {
  const tag = bare(link);
  return tag.startsWith("meta-") || Object.hasOwn(META_ADS, tag);
}

/** What kind of link this is, for the table. */
export function linkKind(link: string): string {
  if (link === DIRECT || !bare(link)) return "Not marked";
  if (isMetaAd(link)) return "Meta ad";
  if (/^(wa|whatsapp)/.test(bare(link))) return "WhatsApp";
  const { source } = joinSource(bare(link));
  return source === "website" ? "Other link" : labelOf(SOURCES, source);
}

/** The link's name as the team should read it. */
export function linkName(link: string): string {
  if (link === DIRECT) return "Straight to a course, link not marked";
  const tag = bare(link);
  if (Object.hasOwn(META_ADS, tag)) return META_ADS[tag].name;
  const course = isVibe(link) ? "Vibe Code" : "System Design";
  if (!tag) return `${course} form, link not marked`;
  if (tag === ENGLISH_CAMPAIGN) return "System Design · English page";
  const name = tag === "ig" ? "Instagram" : tag === "whatsapp" ? "WhatsApp" : tag;
  return `${name} · ${course}`;
}

/** The address people were given, when it is known. */
export function linkUrl(link: string): string | null {
  if (link === DIRECT) return null;
  const tag = bare(link);
  const page = Object.hasOwn(META_ADS, tag) ? META_ADS[tag].page : undefined;
  return page ? `${page}?utm_campaign=${tag}` : joinLink(link);
}

/** The link in a payment's campaign, or null when it carries none. */
export function linkOfCampaign(campaign: string | null | undefined, track: string): string | null {
  const c = (campaign ?? "").trim().toLowerCase();
  if (!c) return null;
  return joinLabel(track === VIBE_COURSE ? "vibe-code" : "system-design", c === "join" ? "" : c.replace(/^join-/, ""));
}

export interface SourceLead {
  id: string; created_at: string; name: string; phone: string | null; email: string | null; org: string | null;
  stage: string; source_detail: string | null; notes: string | null;
  /** Every address this person is known by: the lead's own, and any registered with the same number. */
  emails: string[];
}
export interface SourcePayment {
  email: string; campaign: string | null; status: string; created_at: string; track: string;
  /** Rupee paise, or 0 when it isn't known. */
  amount: number;
}
export interface SourceVisit { tag: string; visitors: number }

export interface SourcePerson {
  key: string; link: string; name: string; email: string | null; phone: string | null; org: string | null;
  /** The lead in Sales, when they filled a form. */
  leadId: string | null; stage: string | null;
  /** When the link brought them in: the form, or the payment for someone who skipped it. */
  at: string;
  filled: boolean; reachedPayment: boolean;
  paid: "paid" | "refunded" | null; amount: number;
  /** They paid after the form, but not through the same link. */
  paidLater: boolean;
}

export interface SourceRow {
  link: string; name: string; kind: string; url: string | null; ad: boolean;
  /** Null when Google Analytics didn't answer, or can't see this link's visits. */
  visitors: number | null;
  /** Null for an ad that skips the form. */
  forms: number | null;
  reached: number; paid: number; refunded: number;
  /** Rupee paise kept: refunds are left out. */
  earned: number;
}

const istDay = (iso: string) => new Date(Date.parse(iso) + 5.5 * 36e5).toISOString().slice(0, 10);

/**
 * Each time this lead sent a join form: the link and the day (IST). The dated
 * notes line is what records someone who was already a lead; the source detail
 * covers a new lead whose notes were since rewritten. Older notes say "Join
 * form 2026-12-10 (ig)", newer ones name the course first.
 */
export function formFills(lead: Pick<SourceLead, "created_at" | "source_detail" | "notes">): { link: string; day: string }[] {
  const fills: { link: string; day: string }[] = [];
  for (const m of (lead.notes ?? "").matchAll(/^(.*?) ?join form (\d{4}-\d{2}-\d{2})(?: \(([a-z0-9-]+)\))?\s*$/gim)) {
    fills.push({ link: joinLabel(m[1] === JOIN_COURSES["vibe-code"].name ? "vibe-code" : "system-design", m[3] ?? ""), day: m[2] });
  }
  const first = /^Join form(?: · (.+))?$/.exec((lead.source_detail ?? "").trim());
  if (first && !fills.some((f) => f.link === (first[1] ?? ""))) fills.push({ link: first[1] ?? "", day: istDay(lead.created_at) });
  return fills.sort((a, b) => a.day.localeCompare(b.day));
}

/** A lead's source for the Leads pages: the ad when one brought them, else the usual label. */
export function leadOrigin(lead: { created_at: string; source: string; source_detail: string | null; notes: string | null }): { label: string; detail: string | null } {
  const ad = formFills(lead).find((f) => isMetaAd(f.link));
  if (ad) return { label: "Meta ad", detail: linkName(ad.link) };
  const detail = lead.source_detail?.trim() || null;
  return { label: labelOf(SOURCES, lead.source), detail: detail === "Join form" ? "Join form, link not marked" : detail };
}

/**
 * Everyone each link brought between two IST days, and what they did next.
 *
 * One person counts once per link. A sale is a link's when the payment carries
 * its tag, or when someone who filled its form paid after sending it; if they
 * filled two links' forms, the later one before the payment gets it.
 */
export function sourceReport(input: { from: string; to: string; leads: SourceLead[]; payments: SourcePayment[]; visits: SourceVisit[] | null }): { links: SourceRow[]; people: SourcePerson[] } {
  const inside = (day: string) => day >= input.from && day <= input.to;
  const people = new Map<string, SourcePerson>();
  // Every form fill, in the window or not, so a payment finds the right link and lead.
  const fills = input.leads.flatMap((lead) => formFills(lead).map((f) => ({
    ...f, lead,
    // The exact time is known only for the fill that made the lead; otherwise the start of that day.
    at: istDay(lead.created_at) === f.day ? lead.created_at : new Date(`${f.day}T00:00:00+05:30`).toISOString(),
  })));

  for (const { link, day, at, lead } of fills) {
    const key = `${link}|${lead.id}`;
    if (!inside(day) || people.has(key)) continue;
    people.set(key, {
      key, link, name: lead.name, email: lead.email, phone: lead.phone, org: lead.org, leadId: lead.id, stage: lead.stage, at,
      filled: true, reachedPayment: false, paid: null, amount: 0, paidLater: false,
    });
  }

  for (const p of input.payments) {
    const day = istDay(p.created_at);
    const email = p.email.toLowerCase();
    const own = linkOfCampaign(p.campaign, p.track);
    const money = p.status === "paid" || p.status === "refunded";
    const fill = fills
      .filter((f) => f.lead.emails.includes(email) && (own !== null ? f.link === own : Date.parse(f.at) <= Date.parse(p.created_at)))
      .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))[0];
    const link = own ?? fill?.link ?? DIRECT;
    let person = fill && people.get(`${link}|${fill.lead.id}`);
    if (!person) {
      if (!inside(day)) continue;
      const key = `${link}|${fill?.lead.id ?? email}`;
      person = people.get(key) ?? {
        key, link, name: fill?.lead.name ?? email, email: fill?.lead.email ?? email, phone: fill?.lead.phone ?? null, org: fill?.lead.org ?? null,
        leadId: fill?.lead.id ?? null, stage: fill?.lead.stage ?? null, at: p.created_at,
        filled: false, reachedPayment: false, paid: null, amount: 0, paidLater: false,
      };
      people.set(key, person);
    }
    person.reachedPayment = true;
    if (!money) continue;
    if (p.status === "paid") { person.amount += p.amount; person.paid = "paid"; }
    else person.paid ??= "refunded";
    if (own === null && fill) person.paidLater = true;
  }

  const list = [...people.values()].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const visited = new Map((input.visits ?? []).map((v) => [v.tag, v.visitors]));
  const running = Object.entries(META_ADS).filter(([, a]) => a.running).map(([tag, a]) => joinLabel(a.page === VIBE_PATH ? "vibe-code" : "system-design", tag));

  const links = [...new Set([...running, ...visited.keys(), ...list.map((p) => p.link)])].map((link): SourceRow => {
    const mine = list.filter((p) => p.link === link);
    const forms = mine.filter((p) => p.filled).length;
    const skipsForm = Boolean(META_ADS[bare(link)]?.page) || link === DIRECT;
    // Seen only on a payment: the link went to a course page, so its form visits and address aren't known.
    const unseen = !isMetaAd(link) && !visited.has(link) && !forms;
    return {
      link, name: linkName(link), kind: linkKind(link), url: unseen ? null : linkUrl(link), ad: isMetaAd(link),
      visitors: !input.visits || skipsForm || unseen ? null : visited.get(link) ?? 0,
      forms: skipsForm && !forms ? null : forms,
      reached: mine.filter((p) => p.reachedPayment).length,
      paid: mine.filter((p) => p.paid === "paid").length,
      refunded: mine.filter((p) => p.paid === "refunded").length,
      earned: mine.reduce((sum, p) => sum + p.amount, 0),
    };
  }).sort((a, b) => Number(b.ad) - Number(a.ad) || b.paid - a.paid || (b.forms ?? 0) - (a.forms ?? 0) || (b.visitors ?? 0) - (a.visitors ?? 0) || a.link.localeCompare(b.link));

  return { links, people: list };
}

/** Marked links to share, so every sign-up says where it came from. */
export const SHARE_LINKS = (["system-design", "vibe-code"] as const).map((course) => ({
  course: JOIN_COURSES[course].name,
  links: [["Instagram", "ig"], ["WhatsApp", "whatsapp"], ["LinkedIn", "linkedin"], ["YouTube", "youtube"]].map(([place, tag]) => ({ place, path: joinLink(joinLabel(course, tag)) })),
}));
