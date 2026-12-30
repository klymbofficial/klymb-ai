import { courseCampaign, type CourseTags } from "@/lib/course-attribution";
import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth, verifiedEmailFrom } from "@/auth";
import { JsonLd } from "@/components/JsonLd";
import { CookieBanner } from "@/components/legal/CookieBanner";
import { priceIn, type Market } from "@/lib/pricing";
import { organization } from "@/lib/seo";
import { hasCourseAccess } from "@/lib/access";
import { db } from "@/lib/db/client";
import { inviterFor } from "@/lib/referrals";
import { couponOf, couponProblem, findCoupon, withCoupon } from "@/lib/sd-coupons";
import { findInternCode } from "@/lib/intern-codes";
import { internCodeOf } from "@/lib/internship";
import { findPartner } from "@/lib/partner-db";
import { PARTNER_COOKIE, partnerCodes, withPartner } from "@/lib/partners";
import { marketOf, visitorCountry } from "@/lib/local-price";
import { MODULES } from "@/data/system-design/course-app";
import { site } from "@/data/config";
import { ENGLISH_CAMPAIGN, SD_COURSE, courseHome, inAppBrowser, offerPage, refOf, sdOfferState, type SdRole } from "@/lib/sd-offer";
import { OfferView } from "./OfferView";

const description = "Prepare for system design interviews in 15 minutes a day. Practice designing chat apps, ticket booking systems and AI assistants with short Hinglish lessons.";
const englishDescription = "Learn system design in English through 21 short lessons. Practice caching, load balancing and common interview problems with real examples.";

export type OfferParams = CourseTags & { signin?: string; claim?: string; ref?: string; coupon?: string; country?: string; by?: string; p?: string };

/** Who sent this link. The preview and the page both ask, so it's one query. */
const invitedByOf = cache(async (ref: string | null) => (ref ? inviterFor(ref) : null));

/** What a shared link says before it's opened: who sent it, and the course. */
export async function offerMetadata(searchParams: Promise<OfferParams>, english = false): Promise<Metadata> {
  const invitedBy = await invitedByOf(refOf((await searchParams).ref));
  const title = invitedBy ? `${invitedBy} invited you to System Design` : english ? "System Design Interview Course in English" : "System Design Interview Course in Hinglish";
  const about = english ? englishDescription : description;
  // One URL for search, whatever ?ref or ?utm_campaign the link carried.
  const canonical = offerPage(english);
  return {
    title,
    description: about,
    alternates: { canonical },
    // Each language has a dedicated opengraph-image route.
    openGraph: { type: "website", siteName: "Klymb.ai", locale: "en_IN", url: canonical, title, description: about },
  };
}

/**
 * The offer. Anyone can read it. Tapping Claim is what signs them in with
 * Google, which is where the email comes from, and `?claim=1` is the return
 * from that trip: the form picks up where it left off and goes on to Razorpay.
 *
 * `english` is /system-design/english: the same course, price and checkout, in
 * English only, and the lessons open with the English voice.
 */
export async function OfferPage({ searchParams, english = false }: { searchParams: Promise<OfferParams>; english?: boolean }) {
  const params = await searchParams;
  const session = await auth();
  const email = verifiedEmailFrom(session);

  if (email && (await hasCourseAccess(email, SD_COURSE))) redirect(courseHome(english));

  const sql = db();
  const lead = email && sql
    ? (await sql.row<{ name: string; phone: string; linkedin: string | null; status: SdRole; locked_price: number }>`
        select name, phone, linkedin, status, locked_price from course.sd_preregistrations where email = ${email}
      `).data
    : null;

  // A code that leads nobody isn't kept, so the form never shows a dead one.
  const ref = refOf(params.ref);
  const invitedBy = await invitedByOf(ref);
  // A code from the link is filled in; it's applied only if it works today.
  // An intern's link (?by=CODE): kept only if it's a live code, so a typo credits nobody.
  const byCode = internCodeOf(params.by);
  const intern = byCode && sql ? ((await findInternCode(sql, byCode)).data?.code ?? null) : null;
  const couponCode = couponOf(params.coupon);
  const found = couponCode && sql ? (await findCoupon(sql, couponCode)).data : null;
  // A creator's code typed as a coupon (and carried back from Google sign-in) counts as their link.
  const typedPartner = couponCode && !found && sql ? (await findPartner(sql, couponCode).catch(() => null))?.data ?? null : null;
  const coupon = couponCode && !typedPartner ? { code: couponCode, price: found && !couponProblem(found) ? found.price : null } : null;
  // A creator's or faculty link (?p=CODE, from klymb.ai/p/CODE): their name and price, kept only if they're active.
  // The cookie that link left never fills in the coupon; it only says who to credit.
  const { applied: partnerCode, credited } = partnerCodes(typedPartner?.code ?? params.p, (await cookies()).get(PARTNER_COOKIE)?.value);
  const partnerRow = partnerCode && sql ? (await findPartner(sql, partnerCode).catch(() => null))?.data ?? null : null;
  const partner = partnerRow ? { code: partnerRow.code, name: partnerRow.name, price: partnerRow.price } : null;

  // Prices in the visitor's own currency, as the order will charge them. `?country=` is for trying it on a local machine.
  const h = await headers();
  const market = await marketOf(await visitorCountry(params.country));

  const offer = sdOfferState(lead?.locked_price);
  const price = withPartner(withCoupon(offer.price, coupon?.price != null ? { price: coupon.price } : null), partner);

  return (
    <>
      <OfferView
        offer={offer}
        email={email}
        name={lead?.name ?? session?.user?.name ?? ""}
        phone={lead?.phone ?? ""}
        linkedin={lead?.linkedin ?? ""}
        role={lead?.status ?? ""}
        english={english}
        campaign={courseCampaign(params) ?? (english ? ENGLISH_CAMPAIGN : null)}
        referral={invitedBy ? { code: ref!, invitedBy } : null}
        coupon={coupon}
        intern={intern}
        partner={partner}
        sentBy={partner?.code ?? credited}
        market={market}
        resume={params.claim === "1"}
        signInFailed={params.signin === "failed"}
        inApp={inAppBrowser(h.get("user-agent") ?? "")}
      />
      <CookieBanner />
      <JsonLd data={courseJsonLd(english, market, price)} />
    </>
  );
}

/** The course as structured data, for search engines and AI assistants. The price is today's, as on the page. */
function courseJsonLd(english: boolean, market: Market, price: number) {
  const url = `${site.url}${offerPage(english)}`;
  let day = 0;
  return {
    "@type": "Course",
    name: "System Design Essentials",
    description: `21 days, 15 minutes a day, in ${english ? "English" : "Hinglish"}: from what system design is to designing a chat app, a ticket booking system and an AI assistant, with daily practice and a final assessment.`,
    url,
    inLanguage: english ? ["en"] : ["hi", "en"],
    provider: organization,
    offers: { "@type": "Offer", category: "Paid", price: priceIn(market, price), priceCurrency: market.currency, url },
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: "PT15M" },
    syllabusSections: MODULES.flatMap((m) => m.lessons.map(([name]) => ({ "@type": "Syllabus", name: `Day ${++day}: ${name}` }))),
  };
}
