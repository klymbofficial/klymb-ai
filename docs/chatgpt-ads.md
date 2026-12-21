# ChatGPT Ads dashboard

`/admin/chatgpt-ads`, for klymbofficial@gmail.com only. It reads our own database. It cannot start, change or pay for an ad, and it sends nothing to OpenAI.

## Link tags

```
https://www.klymb.ai/system-design?utm_source=chatgpt&utm_medium=paid&utm_campaign=klymb_in_courses&utm_content=system-design&ad_id={ad_id}
https://www.klymb.ai/subscription?utm_source=chatgpt&utm_medium=paid&utm_campaign=klymb_in_courses&utm_content=subscription&ad_id={ad_id}
```

A tagged visit saves a random browser ID and the tags, and sets the first-party `klymb_ad` cookie for 30 days. The cookie survives Google sign-in, so the form and the Razorpay order are credited to the last ad opened. Nothing is saved for someone who turned analytics off.

## Spend

There is no ChatGPT Ads integration in this codebase, so spend is typed or imported. The import needs these columns (the last two may be blank or absent):

```
date,ad_id,offer,spend_inr,impressions,clicks
2026-12-24,AD_ID,system-design,412.50,1800,24
```

Enter 0 for a day an ad cost nothing. While any day is missing, cost per customer, return, ROI and ROAS are not shown. The ₹2,900 cap and the ₹1,800 and ₹1,100 targets are never used as spend.

## Formulas

| Figure | Formula |
| --- | --- |
| Net revenue | gross revenue − refunds processed on those payments |
| Cost per paying customer | actual spend ÷ distinct paying customers |
| Return after spend | net revenue − actual spend |
| Overall ROI | (net revenue − actual spend) ÷ actual spend |
| ROAS | gross revenue ÷ actual spend |

Not included: Razorpay fees, tax not in the spend entered, teaching, mentoring and staff.

## Sample reconciliation (synthetic, 21 Dec 2026, local database)

| Case | Ad | Paid | Refunded | Counted |
| --- | --- | ---: | ---: | --- |
| A, callbacks repeated 4 times | SD | 499 | 0 | once |
| B, registered, never paid | SD | 0 | 0 | registration only |
| C, partial refund, webhook sent twice | Subscription | 2,000 | 500 | refund once |
| D, full refund, then payment replayed | SD | 499 | 499 | stays refunded |
| H, paid two separate orders | SD | 998 | 0 | 2 payments, 1 customer |
| X, opened both ads, bought System Design | Subscription (last) | 499 | 0 | subscription ad |
| Browser test, bought both | SD, then Subscription | 499 + 2,000 | 0 | one sale each |
| F, `{ad_id}` never filled in | Unassigned | 2,000 | 0 | totals only |
| **ChatGPT Ads total** | | **8,994** | **999** | **net 7,995** |
| E organic, G opted out | none | 998 | 0 | left out |

With spend of ₹412.50 (SD) and ₹287.50 (subscription), ₹700 in all, and 7 customers: cost per customer ₹100, return after spend ₹7,295, ROI 1042.1%, ROAS 12.85x.

## OpenAI Pixel: assessment only, not enabled

Main contains no OpenAI Pixel code, and the Content-Security-Policy in `next.config.ts` does not allow its addresses. Either one is enough to explain a pixel with no data. This dashboard does not depend on it. From [OpenAI's pixel guide](https://developers.openai.com/ads/measurement-pixel), adding it would need:

1. CSP: `script-src https://bzrcdn.openai.com`; `connect-src https://bzr.openai.com https://bzrcdn.openai.com`; `img-src https://bzr.openai.com`.
2. Consent: the pixel's own default is consent **on**. Load it only after OK on the cookie notice, as Meta Pixel does. The Cookie Policy also promises to ask everyone again before a new ad tool is used, so `CONSENT_VERSION` must change.
3. Automatic advanced matching switched **off** in Ads Manager. It hashes and sends customer details it finds on the page, which our policy says we never do.
4. `order_created` only after our server verifies the payment, with the Razorpay payment ID as `event_id` so a repeat counts once.

## Known issue, not changed here: a partial refund ends access

This predates the dashboard. When Razorpay sends `refund.processed`, `recordRefund` in `src/lib/payments.ts` marks the whole payment `refunded` and the buyer's enrollment `refunded`, whatever the amount. Refunding ₹150 of a ₹2,000 subscription therefore ends that buyer's subscription access. The exceptions are the existing ones: seats already earned by finishing or by referrals.

- **ChatGPT Ads page: correct.** It adds up each refund's own amount, so that sale shows ₹150 refunded and ₹1,850 net. Later partial refunds are added to it.
- **Payments & refunds and Overview: overstated.** They read the payment's status, so they show the full ₹2,000 as refunded. Admin also refuses a further refund on that payment, so the rest has to be refunded in Razorpay.
- **Until this is decided,** don't issue a partial refund to someone who should keep access.
- **Decision needed:** should access end only when the whole payment has been refunded? Nothing was changed, because that is a live access policy.

`tests/chatgpt-ads-refunds-db.test.ts` covers partial, repeated, cumulative and full refunds, and pins this access behaviour so any change to it is deliberate.
