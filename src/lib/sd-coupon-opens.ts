/**
 * A coupon's share link, and how far each person who opened it got. Shared by
 * Admin › Coupons and an intern's /sales/coupons so both say the same thing.
 */

/** The link for a code. It names only the code: an intern's sale is credited at checkout from who made the code. */
export const couponLink = (siteUrl: string, code: string) => `${siteUrl}/system-design?coupon=${code}`;

/** How far someone got on the offer page, furthest first. */
export const FURTHEST: [string, string][] = [
  ["paid", "Paid"], ["rzp_failed", "Payment failed"], ["rzp_closed", "Closed Razorpay"], ["rzp_open", "Opened Razorpay"], ["order_failed", "Order failed"],
  ["google", "Went to sign in"], ["claim", "Tapped Claim"], ["blocked", "Told to leave Instagram's browser"], ["coupon", "Applied the code"], ["form_start", "Started the form"], ["view", "Opened the page"],
];

export const furthest = (steps: string[]) => FURTHEST.find(([k]) => steps.includes(k))?.[1] ?? "Opened the page";

/** "ro***@gmail.com": enough to recognise someone, without showing their whole address. */
export const maskEmail = (email: string) => { const [u, d] = email.split("@"); return d ? `${u.slice(0, 2)}***@${d}` : "***"; };

/** One person (by browser) who opened a coupon's link. */
export interface CouponOpener { code: string; anon_id: string; email: string | null; first_at: string; last_at: string; steps: string[]; city: string | null; country: string | null; in_app: boolean }
