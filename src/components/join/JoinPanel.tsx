import Image from "next/image";
import codePhoto from "@/assets/tracks/junior-developer.jpg";
import { JoinForm } from "@/components/join/JoinForm";
import { CookieBanner } from "@/components/legal/CookieBanner";
import { JOIN_COURSES, type JoinCourse } from "@/lib/join";

/** What the course costs today, so the page repeats what the ad or link promised. */
export type JoinOffer = { price: number; full: number; ends: string; bonus: string };

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** A join page: what the course is on one side, the details form on the other. */
export function JoinPanel({ course, headline, accent, topics, from, offer }: { course: JoinCourse; headline: string; accent: string; topics: readonly string[]; from: string; offer?: JoinOffer | null }) {
  return (
    <div className="group grid min-h-dvh grid-cols-[minmax(0,1fr)] lg:grid-cols-[2fr_3fr]">
      <section className="relative isolate overflow-hidden bg-red-muted px-5 pb-14 pt-6 text-white sm:px-10 lg:flex lg:flex-col lg:justify-center lg:pb-10">
        {/* A code photo behind the panel, tinted brand maroon so the type stays readable, as on /register. */}
        <Image src={codePhoto} alt="" aria-hidden="true" fill priority placeholder="blur" sizes="(min-width: 1024px) 40vw, 100vw" className="pointer-events-none -z-20 object-cover" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-red-muted/80 via-red-muted/90 to-red-muted-deep/97" />
        <p className="display text-lg">KLYMB<span className="text-red-soft">.AI</span></p>
        <p className="mt-8 text-xs font-extrabold uppercase tracking-[0.16em] text-white/60 lg:mt-12">{JOIN_COURSES[course].name}</p>
        <h1 className="display display-soft mt-2 max-w-md text-[clamp(1.9rem,6vw,2.75rem)] leading-[1.05]">
          {headline} <span className="text-red-soft">{accent}</span>
        </h1>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/75">
          {offer ? "Fill in your details and the course page opens straight away." : "Fill in your details and we'll share everything about the course with you."}
        </p>
        {offer && (
          <div className="mt-4 max-w-md rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/20">
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="display text-2xl">{inr(offer.price)}</span>
              <s className="text-sm text-white/70"><span className="sr-only">Full price </span>{inr(offer.full)}</s>
              <span className="text-sm font-bold">till {offer.ends}</span>
            </p>
            <p className="mt-1 text-sm leading-snug text-white/85">{offer.bonus}</p>
          </div>
        )}
        <ul className={`mt-5 max-w-md flex-wrap gap-2 ${offer ? "hidden lg:flex" : "flex"}`} aria-label="What the course covers">
          {topics.map((t) => (
            <li key={t} className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/15">{t}</li>
          ))}
        </ul>
      </section>

      <section className="relative -mt-8 rounded-t-3xl bg-card px-5 pb-28 pt-7 sm:px-10 lg:mt-0 lg:pb-10 lg:flex lg:items-center lg:rounded-none lg:px-16">
        <div className="mx-auto w-full max-w-lg">
          <JoinForm from={from} course={course} />
        </div>
      </section>
      {/* Without it a first-time visitor is never asked, so Meta never hears of the sign-up. */}
      <CookieBanner compact />
    </div>
  );
}
