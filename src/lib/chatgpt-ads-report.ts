import { AD_OFFERS, CHATGPT_CAMPAIGN, type AdOffer, type SpendRow } from "@/lib/chatgpt-ads";

/**
 * The ChatGPT Ads numbers, worked out from plain rows. Pure and unit-tested.
 * Money is INR paise and days are calendar days in India.
 *
 *   gross revenue      = verified Razorpay payments credited to ChatGPT Ads
 *   net revenue        = gross revenue − refunds Razorpay processed on those payments, whenever they happened
 *   cost per customer  = actual ad spend ÷ distinct people who paid
 *   return after spend = net revenue − actual ad spend
 *   ROI                = (net revenue − actual ad spend) ÷ actual ad spend
 *   ROAS               = gross revenue ÷ actual ad spend
 *
 * While any day's spend is missing, every figure that divides by or subtracts
 * spend is null: a part of the cost would make the ads look better than they are.
 */

export interface AdKey { offer: AdOffer | null; ad_id: string | null }
export interface TouchFact extends AdKey { day: string; visitor_id: string }
export interface RegistrationFact extends AdKey { day: string; email: string; registered: AdOffer }
export interface PaymentFact extends AdKey {
  day: string; email: string; track: AdOffer; payment_id: string;
  /** Came from a ChatGPT Ads visit; the key says which ad, if known. */
  from_ad: boolean;
  /** In the currency charged, smallest unit. */
  amount: number; currency: string;
  /** Worth in INR paise; null when a foreign payment has no INR value yet. */
  amount_inr: number | null;
  status: "paid" | "refunded";
  /** Sum of the processed refunds, in the currency charged; null when none were recorded with an amount. */
  refunded: number | null;
}
export type SpendFact = SpendRow;
export interface Facts { touches: TouchFact[]; registrations: RegistrationFact[]; payments: PaymentFact[]; spend: SpendFact[] }

/** What was given back on one payment, in INR paise. A refund recorded before amounts were kept was always the full one. */
export function refundInr(p: Pick<PaymentFact, "amount" | "amount_inr" | "status" | "refunded">) {
  if (p.amount_inr === null) return 0;
  if (p.refunded === null) return p.status === "refunded" ? p.amount_inr : 0;
  return Math.round((p.amount_inr * Math.min(p.refunded, p.amount)) / p.amount);
}

export interface Totals {
  visitors: number; registrations: number;
  payments: number; customers: number;
  gross: number; refunds: number; fullRefunds: number; partialRefunds: number; net: number;
  /** Actual spend entered so far; null when nothing has been entered. */
  spend: number | null;
  /** Days whose spend still has to be entered. */
  missing: string[];
  /** As ChatGPT Ads reported them with the spend; null when not entered. */
  clicks: number | null; impressions: number | null;
  costPerCustomer: number | null; returnAfterSpend: number | null; roi: number | null; roas: number | null;
}
export interface AdRow extends Totals { key: string; offer: AdOffer | null; adId: string | null }
export interface MissingSpend { day: string; offer: AdOffer; adId: string | null }

export const keyOf = (k: AdKey) => `${k.offer ?? ""}|${k.ad_id ?? ""}`;
/** Only a known offer and an ad ID say which ad it was. */
export const isAssigned = (k: AdKey) => !!k.offer && !!k.ad_id;

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
const known = (list: (number | null)[]) => { const v = list.filter((n) => n !== null); return v.length ? sum(v) : null; };

function totalsOf(f: Facts, missing: string[]): Totals {
  const valued = f.payments.filter((p) => p.amount_inr !== null);
  const gross = sum(valued.map((p) => p.amount_inr!));
  const back = valued.map((p) => ({ back: refundInr(p), all: p.amount_inr! })).filter((r) => r.back > 0);
  const refunds = sum(back.map((r) => r.back));
  const net = gross - refunds;
  const spend = f.spend.length ? sum(f.spend.map((s) => s.amount_paise)) : null;
  const customers = new Set(f.payments.map((p) => p.email.toLowerCase())).size;
  // A payment whose rupee value is unknown leaves revenue incomplete, just as a missing day leaves cost incomplete.
  const cost = spend !== null && !missing.length ? spend : null;
  const complete = cost !== null && valued.length === f.payments.length;
  return {
    visitors: new Set(f.touches.map((t) => t.visitor_id)).size,
    registrations: f.registrations.length,
    payments: f.payments.length, customers,
    gross, refunds, net,
    fullRefunds: back.filter((r) => r.back === r.all).length,
    partialRefunds: back.filter((r) => r.back < r.all).length,
    spend, missing,
    clicks: known(f.spend.map((s) => s.clicks)), impressions: known(f.spend.map((s) => s.impressions)),
    costPerCustomer: cost !== null && customers ? Math.round(cost / customers) : null,
    returnAfterSpend: complete ? net - cost : null,
    roi: complete && cost > 0 ? (net - cost) / cost : null,
    roas: complete && cost > 0 ? gross / cost : null,
  };
}

/** Every day from `from` to `to`, both included. */
export function daysBetween(from: string, to: string) {
  const out: string[] = [];
  for (let t = Date.parse(`${from}T00:00:00Z`); t <= Date.parse(`${to}T00:00:00Z`); t += 864e5) out.push(new Date(t).toISOString().slice(0, 10));
  return out;
}

/**
 * Days that need spend entered: any day an ad brought a visit, and every
 * campaign day so far on which an offer has no spend at all (ads can cost
 * money and bring nobody). An explicit 0 counts as entered. Sales often come
 * days after the click, so a sale alone never asks for spend.
 */
export function missingSpend(f: Facts, { from, to, today }: { from: string; to: string; today: string }): MissingSpend[] {
  const has = new Set(f.spend.map((s) => `${s.day}|${s.ad_id}`));
  const out = new Map<string, MissingSpend>();
  for (const t of f.touches) {
    if (t.offer && t.ad_id && t.day <= today && !has.has(`${t.day}|${t.ad_id}`)) out.set(`${t.day}|${keyOf(t)}`, { day: t.day, offer: t.offer, adId: t.ad_id });
  }
  const start = from > CHATGPT_CAMPAIGN.from ? from : CHATGPT_CAMPAIGN.from;
  const end = [to, today, CHATGPT_CAMPAIGN.to].sort()[0];
  for (const day of daysBetween(start, end)) {
    for (const offer of AD_OFFERS) {
      if (f.spend.some((s) => s.day === day && s.offer === offer)) continue;
      if ([...out.values()].some((m) => m.day === day && m.offer === offer)) continue;
      out.set(`${day}|${offer}`, { day, offer, adId: null });
    }
  }
  return [...out.values()].sort((a, b) => a.day.localeCompare(b.day) || a.offer.localeCompare(b.offer) || (a.adId ?? "").localeCompare(b.adId ?? ""));
}

const uniq = (list: string[]) => [...new Set(list)].sort();

/** `f` holds only rows inside the range already. */
export function buildReport(f: Facts, range: { from: string; to: string; today: string }) {
  const fromAds: Facts = { ...f, payments: f.payments.filter((p) => p.from_ad) };
  const missing = missingSpend(fromAds, range);
  const only = (g: Facts, keep: (k: AdKey) => boolean): Facts => ({
    touches: g.touches.filter(keep), registrations: g.registrations.filter(keep), payments: g.payments.filter(keep), spend: g.spend.filter(keep),
  });

  const keys = new Map<string, AdKey>();
  for (const k of [...fromAds.touches, ...fromAds.registrations, ...fromAds.payments, ...fromAds.spend]) if (isAssigned(k)) keys.set(keyOf(k), k);
  const ads: AdRow[] = [...keys].map(([key, k]) => ({
    key, offer: k.offer, adId: k.ad_id,
    ...totalsOf(only(fromAds, (x) => keyOf(x) === key), uniq(missing.filter((m) => m.offer === k.offer && (m.adId === k.ad_id || m.adId === null)).map((m) => m.day))),
  })).sort((a, b) => AD_OFFERS.indexOf(a.offer!) - AD_OFFERS.indexOf(b.offer!) || a.adId!.localeCompare(b.adId!));

  const days = daysBetween(range.from, range.to < range.today ? range.to : range.today).map((day) => {
    const on = <T extends { day: string }>(list: T[]) => list.filter((x) => x.day === day);
    const g: Facts = { touches: on(fromAds.touches), registrations: on(fromAds.registrations), payments: on(fromAds.payments), spend: on(fromAds.spend) };
    return { day, ...totalsOf(g, missing.some((m) => m.day === day) ? [day] : []) };
  }).filter((d) => d.visitors || d.registrations || d.payments || d.spend !== null || d.missing.length);

  const offers = AD_OFFERS.map((offer) => ({
    offer, ...totalsOf(only(fromAds, (k) => k.offer === offer), uniq(missing.filter((m) => m.offer === offer).map((m) => m.day))),
  }));

  return {
    total: totalsOf(fromAds, uniq(missing.map((m) => m.day))),
    offers, ads, days, missing,
    unassigned: totalsOf(only(fromAds, (k) => !isAssigned(k)), []),
    /** Verified sales of the same two offers with no ChatGPT Ads visit behind them. Never in the totals. */
    others: totalsOf({ touches: [], registrations: [], spend: [], payments: f.payments.filter((p) => !p.from_ad) }, []),
    /** Payments left out of revenue until Razorpay sends their rupee value. */
    unvalued: fromAds.payments.filter((p) => p.amount_inr === null).length,
  };
}
export type Report = ReturnType<typeof buildReport>;
