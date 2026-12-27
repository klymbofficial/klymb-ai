/**
 * Partners: creators and faculty who share the System Design course through
 * their own link, klymb.ai/p/PRATHAM. The link carries the price set for them
 * (no coupon to type) and every sale through it earns them their own
 * percentage of what the buyer paid. Pure, so it is unit-tested and usable in
 * the browser; the queries are in lib/partner-db.ts.
 */

export const PARTNER_KINDS = [
  { key: "creator", label: "Creator" },
  { key: "faculty", label: "Faculty" },
] as const;
export type PartnerKind = (typeof PARTNER_KINDS)[number]["key"];
export const isPartnerKind = (v: unknown): v is PartnerKind => PARTNER_KINDS.some((k) => k.key === v);

/** How long a link keeps counting after it was opened in a browser, like intern links. */
export const PARTNER_KEEP_DAYS = 30;
export const PARTNER_DEFAULT_PCT = 20;
/** The cookie the link sets, holding the partner code. */
export const PARTNER_COOKIE = "klymb_p";

/** A partner code, cleaned: 3 to 20 letters and digits, upper case. Anything else is no code. */
export function partnerCodeOf(value: unknown) {
  const code = typeof value === "string" ? value.trim().toUpperCase() : "";
  return /^[A-Z0-9]{3,20}$/.test(code) ? code : null;
}

export const partnerLink = (siteUrl: string, code: string) => `${siteUrl}/p/${code}`;

/**
 * Whose price a visitor gets, and who a sale counts for. Only the link they
 * are on, or a code they typed, fills in the coupon and sets the price. The
 * cookie an earlier visit left only says who sent them, so the partner still
 * earns their commission on a normal-price sale.
 */
export function partnerCodes(now: unknown, cookie: unknown) {
  const applied = partnerCodeOf(now);
  return { applied, credited: applied ?? partnerCodeOf(cookie) };
}

/** What a partner looks like to the buyer's page: enough to show "Pratham's price". */
export interface PartnerOffer { code: string; name: string; price: number | null }

/** What they pay through a partner's link: its price, never more than they'd pay without it. */
export const withPartner = (price: number, partner: { price: number | null } | null) =>
  partner?.price ? Math.min(price, partner.price) : price;

/** "Pratham's price", or "Pratham Singh's price" — the name as the owner typed it. */
export const partnerPriceLabel = (name: string) => `${name.trim()}${/s$/i.test(name.trim()) ? "'" : "'s"} price`;

/** A partner's commission on one sale, in paise, rounded to the rupee. */
export const partnerCommissionOf = (amountPaise: number, pct: number) => Math.round((amountPaise * pct) / 100 / 100) * 100;

/** Only paid sales earn: a refunded sale earns nothing, so commission is paid after the refund window. */
export const partnerSaleCounts = (status: string) => status === "paid";

export interface PartnerInput { name: string; kind: string; code: string; price: string; pct: string; contact: string; note: string; fee?: string }

/** What's wrong with the admin's form, if anything. `full` is the course's full price. */
export function partnerProblem(i: PartnerInput, full: number): string | null {
  if (!i.name.trim()) return "Add their name.";
  if (i.name.trim().length > 120) return "The name is too long.";
  if (!isPartnerKind(i.kind)) return "Pick creator or faculty.";
  if (!partnerCodeOf(i.code)) return "The link code needs 3 to 20 letters or digits, no spaces.";
  if (i.price.trim()) {
    const price = Number(i.price);
    if (!Number.isInteger(price) || price < 1 || price > full) return `The price must be a whole number of rupees from 1 to ${full}, or blank for the normal price.`;
  }
  const pct = Number(i.pct);
  if (!i.pct.trim() || !Number.isInteger(pct) || pct < 0 || pct > 100) return "Commission must be a whole number from 0 to 100.";
  if (i.fee?.trim()) {
    const fee = Number(i.fee);
    if (!Number.isInteger(fee) || fee < 0 || fee > 10_000_000) return "The fixed fee must be a whole number of rupees, or blank for none.";
  }
  if (i.contact.trim().length > 200) return "The contact is too long.";
  if (i.note.trim().length > 500) return "The note is too long.";
  return null;
}

/** One step of the page, as tracked: who reached it through this partner's link. */
export interface PartnerFunnel {
  /** Times the link was opened, counted on the server. */
  clicks: number;
  /** Distinct browsers that saw the course page (only those who allowed analytics). */
  viewed: number;
  /** Clicked "Continue with Google". */
  signIn: number;
  /** Started filling in their details. */
  form: number;
  /** Opened the payment window. */
  checkout: number;
}

export interface PartnerSale { partner_id: string; amount: number; pct: number; status: string; created_at: string; email: string }
export interface PartnerPayout { partner_id: string; month: string; amount: number; method: string; reference: string | null; paid_at: string }

/** The month an ISO time falls in, in India: "2026-12". */
export function monthOfIST(iso: string | Date) {
  const d = new Date(typeof iso === "string" ? iso : iso.getTime());
  return new Date(d.getTime() + 5.5 * 3600e3).toISOString().slice(0, 7);
}

/** One partner's sales, earnings and payouts, overall and for one month (paise). */
export function partnerTotals(sales: PartnerSale[], payouts: PartnerPayout[], month: string) {
  const paid = sales.filter((s) => partnerSaleCounts(s.status));
  const inMonth = paid.filter((s) => monthOfIST(s.created_at) === month);
  const earn = (list: PartnerSale[]) => list.reduce((a, s) => a + partnerCommissionOf(s.amount, s.pct), 0);
  const earned = earn(paid);
  const paidOut = payouts.reduce((a, p) => a + p.amount, 0);
  return {
    sales: paid.length,
    revenue: paid.reduce((a, s) => a + s.amount, 0),
    earned,
    paid: paidOut,
    owed: Math.max(0, earned - paidOut),
    refunded: sales.filter((s) => s.status === "refunded").length,
    monthSales: inMonth.length,
    monthRevenue: inMonth.reduce((a, s) => a + s.amount, 0),
    monthCommission: earn(inMonth),
    monthPaid: payouts.filter((p) => p.month.slice(0, 7) === month).reduce((a, p) => a + p.amount, 0),
  };
}

/** Share of one step against the step before, as a whole percent, or null with nothing before it. */
export const stepRate = (n: number, of: number) => (of > 0 ? Math.round((n / of) * 100) : null);

/** Link previews and crawlers: they open a link to draw its card, not because a person tapped it. */
export function isLinkBot(ua: string) {
  return /bot|crawl|spider|facebookexternalhit|whatsapp\/|telegrambot|slackbot|discordbot|linkedinbot|twitterbot|embedly|preview|headless/i.test(ua);
}

/** Where a person opened a partner's link from, as far as the browser tells us. */
export function clickSourceOf(ua: string, referer: string | null) {
  if (/Instagram/i.test(ua)) return "Instagram";
  if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua)) return "Facebook";
  if (/LinkedInApp/i.test(ua)) return "LinkedIn";
  if (/Snapchat/i.test(ua)) return "Snapchat";
  if (/Telegram/i.test(ua)) return "Telegram";
  let host = "";
  try { host = referer ? new URL(referer).hostname.replace(/^www\./, "") : ""; } catch { host = referer ?? ""; }
  if (/instagram\.com/.test(host)) return "Instagram";
  if (/youtube\.com|youtu\.be/.test(host)) return "YouTube";
  if (/linkedin\.com|lnkd\.in/.test(host)) return "LinkedIn";
  if (/whatsapp/.test(host)) return "WhatsApp";
  if (/t\.co$|twitter\.com|x\.com/.test(host)) return "X (Twitter)";
  if (/facebook\.com|fb\.me/.test(host)) return "Facebook";
  if (/telegram|t\.me/.test(host)) return "Telegram";
  if (/google\./.test(host)) return "Google search";
  if (host) return host;
  return "Direct (no app or site told us)";
}

export const clickDeviceOf = (ua: string) => (/Mobi|Android|iPhone|iPad/i.test(ua) ? "phone" : "desktop");

/** What a partner cost against what they brought in, in paise. `fee` is in rupees. */
export function partnerReturn(fee: number | null, revenue: number, commission: number, sales: number) {
  const feePaise = (fee ?? 0) * 100;
  const spent = feePaise + commission;
  return {
    fee: feePaise,
    spent,
    net: revenue - spent,
    perSale: sales > 0 ? Math.round(spent / sales) : null,
    /** How much of the fixed fee sales have earned back, as a whole percent; null with no fee. */
    recovered: feePaise > 0 ? Math.round((revenue / feePaise) * 100) : null,
  };
}
