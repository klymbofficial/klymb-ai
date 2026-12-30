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
import { KLYMB_ACCOUNT } from "@/lib/admin/access";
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
  // The same ads when their link carries Meta's campaign number (lib/course-attribution). Kept apart
  // from the names above on purpose: two ad accounts can run an ad under one name.
  "meta-120257832037900583": { name: "System Design ad · campaign ending 0583" },
  "meta-120257837134200583": { name: "Vibe Code ad · campaign ending 4200583", page: VIBE_PATH },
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
  if (/^meta-\d+$/.test(tag)) return `Meta ad ${tag.slice(5)} · ${course}`;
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

/** Our own check links, such as ?from=test or internal_test. */
export const isTestLink = (link: string) => /(^|[^a-z])test([^a-z]|$)/i.test(link);
const isOurs = (email: string | null) => email !== null && (email === KLYMB_ACCOUNT || email.endsWith("@klymb.ai"));

/** A link from outside the join forms: a webinar ad, a college's hackathon link, a partner's or an intern's link. */
export interface OtherLink {
  /** Holds a colon, so it can never clash with a join tag. */
  key: string;
  name: string; kind: string; url: string | null;
}

/** For sign-ups whose form keeps no link, so "unknown" is never mistaken for "typed the address". */
export const notSaved = (what: string): OtherLink => ({ key: `unsaved:${what}`, name: `${what}, link not saved`, kind: "Not saved", url: null });

/** A webinar sign-up's link, from the utm tags on its address. */
/** Enrolling on a challenge from its own page. Null: enrolled before the page kept its link (30 Dec 2026). */
export function challengeSource(slug: string, what: string, tag: string | null): OtherLink {
  if (tag === null) return notSaved(what);
  const path = `/challenges/${slug}`;
  if (!tag) return { key: `challenge:${slug}/`, name: `${what}, link not marked`, kind: "Not marked", url: path };
  const place = SHARE_PLACES.find(([, t]) => t === tag)?.[0] ?? tag;
  return { key: `challenge:${slug}/${tag}`, name: tag.startsWith("meta-") ? `Meta ad ${tag.slice(5)} · ${what}` : `${place} · ${what}`, kind: linkKind(tag), url: `${path}?from=${tag}` };
}

export function webinarLink(source: string | null, campaign: string | null): OtherLink {
  const [s, c] = [source, campaign].map((v) => (v ?? "").trim().toLowerCase());
  if ((!s || s === "unknown") && !c) return { key: "webinar:", name: "Webinar, link not marked", kind: "Not marked", url: "/webinar" };
  const meta = ["meta", "facebook", "fb", "ig_ad"].includes(s);
  return {
    key: `webinar:${s}/${c}`, name: `${meta ? "Webinar ad" : "Webinar"} · ${c || s}`,
    kind: meta ? "Meta ad" : /^(wa|whatsapp)/.test(s) ? "WhatsApp" : /^(ig|insta|linkedin|yt|youtube|x$)/.test(s) ? "Socials" : "Other link",
    url: `/webinar?${new URLSearchParams({ ...(s ? { utm_source: s } : {}), ...(c ? { utm_campaign: c } : {}) })}`,
  };
}

/** A hackathon sign-up's link: a college's or community's klymb.ai/h/ address. */
export const hackathonLink = (slug: string | null, label: string | null): OtherLink => slug
  ? { key: `hackathon:${slug}`, name: `${label || slug} · Hackathon`, kind: "Hackathon", url: `/h/${slug}` }
  : { key: "hackathon:", name: "Hackathon, link not marked", kind: "Not marked", url: null };

/** Whose link a payment came through, when it wasn't a campaign tag. */
export function paymentLink(p: { partner_code: string | null; partner_name: string | null; intern_code: string | null; intern_name: string | null; referred: boolean; by_hand: boolean }): OtherLink | null {
  if (p.partner_code) return { key: `partner:${p.partner_code}`, name: `${p.partner_name || p.partner_code} · partner link`, kind: "Partner", url: `/p/${p.partner_code}` };
  if (p.intern_code) return { key: `intern:${p.intern_code}`, name: `${p.intern_name || p.intern_code} · intern link`, kind: "Intern", url: `/i/${p.intern_code}` };
  if (p.referred) return { key: "referral:", name: "A friend's referral link", kind: "Referral", url: null };
  if (p.by_hand) return { key: "hand:", name: "Payment added by hand", kind: "By hand", url: null };
  return null;
}

/** A registration that isn't a join form: webinar, hackathon, bootcamp, internship and the rest. */
export interface OtherSignup {
  id: string; created_at: string; name: string; email: string | null; phone: string | null; org: string | null;
  /** What they registered for. */
  what: string;
  link: OtherLink;
  leadId?: string | null; stage?: string | null;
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
  /** The course's name, and the buyer's own, when known. */
  course?: string; name?: string | null; phone?: string | null;
  /** Whose link they came through: see paymentLink. */
  link?: OtherLink | null;
  coupon?: string | null;
}
export interface SourceVisit { tag: string; visitors: number }

export interface SourcePerson {
  key: string; link: string; name: string; email: string | null; phone: string | null; org: string | null;
  /** What they registered for, where from, and that link's address when known. */
  what: string; from: string; kind: string; url: string | null;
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
 * Everyone who registered between two IST days, the link that brought them,
 * and what they did next; then the same people added up link by link.
 *
 * One person counts once per link and thing they registered for. A sale is a
 * link's when the payment carries it, or when someone who filled a join form
 * paid after sending it; if they filled two links' forms, the later one before
 * the payment gets it. Our own test links and accounts are left out.
 */
export function sourceReport(input: { from: string; to: string; leads: SourceLead[]; payments: SourcePayment[]; others?: OtherSignup[]; visits: SourceVisit[] | null }): { links: SourceRow[]; people: SourcePerson[] } {
  const inside = (day: string) => day >= input.from && day <= input.to;
  const named = new Map<string, OtherLink>();
  const about = (link: string) => {
    const n = named.get(link);
    return n ? { from: n.name, kind: n.kind, url: n.url } : { from: linkName(link), kind: linkKind(link), url: linkUrl(link) };
  };
  const people = new Map<string, SourcePerson>();
  // Every form fill, in the window or not, so a payment finds the right link and lead.
  const fills = input.leads.flatMap((lead) => formFills(lead).map((f) => ({
    ...f, lead,
    // The exact time is known only for the fill that made the lead; otherwise the start of that day.
    at: istDay(lead.created_at) === f.day ? lead.created_at : new Date(`${f.day}T00:00:00+05:30`).toISOString(),
  })));

  for (const { link, day, at, lead } of fills) {
    const key = `${link}|${lead.id}`;
    if (!inside(day) || people.has(key) || isTestLink(link) || isOurs(lead.email)) continue;
    people.set(key, {
      key, link, ...about(link), what: `${isVibe(link) ? JOIN_COURSES["vibe-code"].name : JOIN_COURSES["system-design"].name} form`,
      name: lead.name, email: lead.email, phone: lead.phone, org: lead.org, leadId: lead.id, stage: lead.stage, at,
      filled: true, reachedPayment: false, paid: null, amount: 0, paidLater: false,
    });
  }

  for (const o of input.others ?? []) {
    const email = o.email?.toLowerCase() ?? null;
    const key = `${o.link.key}|${o.what}|${o.id}`;
    if (!inside(istDay(o.created_at)) || isTestLink(o.link.key) || isOurs(email)) continue;
    named.set(o.link.key, o.link);
    people.set(key, {
      key, link: o.link.key, ...about(o.link.key), what: o.what, name: o.name, email, phone: o.phone, org: o.org, leadId: o.leadId ?? null, stage: o.stage ?? null, at: o.created_at,
      filled: true, reachedPayment: false, paid: null, amount: 0, paidLater: false,
    });
  }

  for (const p of input.payments) {
    const day = istDay(p.created_at);
    const email = p.email.toLowerCase();
    const money = p.status === "paid" || p.status === "refunded";
    const campaign = linkOfCampaign(p.campaign, p.track);
    // A real sale is always shown, whatever its link was called.
    if (isOurs(email) || (!money && campaign !== null && isTestLink(campaign))) continue;
    // An ad's own tag first, then the person whose link it was, then any other tag.
    const via = p.link && !(campaign !== null && isMetaAd(campaign)) ? p.link : null;
    const own = via?.key ?? campaign;
    if (via) named.set(via.key, via);
    const theirs = fills.filter((f) => f.lead.emails.includes(email)).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
    const fill = theirs.find((f) => (own !== null ? f.link === own : Date.parse(f.at) <= Date.parse(p.created_at) && !isTestLink(f.link)));
    const lead = (fill ?? theirs[0])?.lead;
    const coupon: OtherLink | null = p.coupon ? { key: `coupon:${p.coupon}`, name: `Link not marked · coupon ${p.coupon}`, kind: "Coupon", url: null } : null;
    const link = own ?? fill?.link ?? coupon?.key ?? DIRECT;
    if (coupon && link === coupon.key) named.set(coupon.key, coupon);
    let person = fill && people.get(`${link}|${fill.lead.id}`);
    if (!person) {
      if (!inside(day)) continue;
      const key = `${link}|${p.track}|${lead?.id ?? email}`;
      person = people.get(key) ?? {
        key, link, ...about(link), what: p.course ?? p.track, name: lead?.name ?? p.name ?? email, email: lead?.email ?? email, phone: lead?.phone ?? p.phone ?? null, org: lead?.org ?? null,
        leadId: lead?.id ?? null, stage: lead?.stage ?? null, at: p.created_at,
        filled: false, reachedPayment: false, paid: null, amount: 0, paidLater: false,
      };
      people.set(key, person);
    }
    // Payments arrive in any order: the first try is when they came.
    if (!person.filled && Date.parse(p.created_at) < Date.parse(person.at)) person.at = p.created_at;
    person.reachedPayment = true;
    if (!money) continue;
    if (p.status === "paid") { person.amount += p.amount; person.paid = "paid"; }
    else person.paid ??= "refunded";
    if (own === null && fill) person.paidLater = true;
  }

  const visited = new Map((input.visits ?? []).filter((v) => !isTestLink(v.tag)).map((v) => [v.tag, v.visitors]));
  const running = Object.entries(META_ADS).filter(([, a]) => a.running).map(([tag, a]) => joinLabel(a.page === VIBE_PATH ? "vibe-code" : "system-design", tag));
  // The address of a link seen only on a payment isn't known: it went to a course page, not its form.
  const unseen = (link: string, forms: number) => !named.has(link) && !isMetaAd(link) && !visited.has(link) && !forms;
  const all = [...people.values()].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));

  const links = [...new Set([...running, ...visited.keys(), ...all.map((p) => p.link)])].map((link): SourceRow => {
    const mine = all.filter((p) => p.link === link);
    const forms = mine.filter((p) => p.filled).length;
    const other = named.has(link);
    const { from, kind, url } = about(link);
    const skipsForm = other ? !forms : Boolean(META_ADS[bare(link)]?.page) || link === DIRECT;
    const lost = unseen(link, forms);
    return {
      link, name: from, kind, url: lost ? null : url, ad: kind === "Meta ad",
      visitors: !input.visits || other || skipsForm || lost ? null : visited.get(link) ?? 0,
      forms: skipsForm && !forms ? null : forms,
      reached: mine.filter((p) => p.reachedPayment).length,
      paid: mine.filter((p) => p.paid === "paid").length,
      refunded: mine.filter((p) => p.paid === "refunded").length,
      earned: mine.reduce((sum, p) => sum + p.amount, 0),
    };
  }).sort((a, b) => Number(b.ad) - Number(a.ad) || b.paid - a.paid || (b.forms ?? 0) - (a.forms ?? 0) || (b.visitors ?? 0) - (a.visitors ?? 0) || a.link.localeCompare(b.link));

  const urls = new Map(links.map((l) => [l.link, l.url]));
  return { links, people: all.map((p) => ({ ...p, url: urls.get(p.link) ?? null })) };
}

/** Marked links to share, so every sign-up says where it came from. */
const SHARE_PLACES = [["Instagram", "ig"], ["WhatsApp", "whatsapp"], ["LinkedIn", "linkedin"], ["YouTube", "youtube"]] as const;

export const SHARE_LINKS = [...(["system-design", "vibe-code"] as const).map((course) => ({
  course: JOIN_COURSES[course].name,
  links: SHARE_PLACES.map(([place, tag]) => ({ place, path: joinLink(joinLabel(course, tag)) })),
})), { course: "Claude bootcamp", links: SHARE_PLACES.map(([place, tag]) => ({ place, path: `/challenges/claude?from=${tag}` })) }];
