import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Briefs } from "@/components/hackathon/Briefs";
import { type HackathonConfig, type HackathonPhase } from "@/data/hackathon";
import type { myTeam, publishedResults } from "@/lib/hackathon";
import type { PreviewStage } from "@/lib/hackathon-preview";
import { FaqAccordion } from "./FaqAccordion";
import { Hero } from "./Hero";
import { PreviewStageBar } from "./PreviewStageBar";
import "./hackathon.css";

/** Each timeline card's line drawing, sized as a share of the card's width. */
const TIMELINE_ART = [
  { src: "/hackathon/documents.png", w: 162, h: 141, artW: "36%" },
  { src: "/hackathon/chat.png", w: 112, h: 98, artW: "31.9%" },
  { src: "/hackathon/calendar.png", w: 124, h: 101, artW: "35.1%" },
  { src: "/hackathon/trophy.png", w: 137, h: 133, artW: "39.1%" },
];
/** Where each of the four rail tabs sits under its card. */
const RAIL = ["14.77%", "38.26%", "61.74%", "85.23%"];

type Props = {
  phase: HackathonPhase;
  results: Awaited<ReturnType<typeof publishedResults>>;
  /** The signed-in person's team, if they have one. */
  team: Awaited<ReturnType<typeof myTeam>>;
  /** Inside the learner app (/learn/hackathon), under its sidebar or phone bar. */
  inApp?: boolean;
  /** The person's own part (HackathonMine): registration, or their team. The hero's buttons jump to it. */
  middle: ReactNode;
  hackathon: HackathonConfig;
  /** The preview stage switch, on previews and `next dev` only; null hides it. */
  preview?: { stage: PreviewStage | null } | null;
};

/**
 * The hackathon's designed page, shared by the public /hackathons and the
 * learner's /learn/hackathon. The hero follows the event's phase: coming
 * soon, registration, the live build, judging, then the winners. The
 * problem statements appear at kickoff, straight under the person's team and
 * entry; from then on the page drops what only mattered before it (the
 * timeline, the credit pool), and after the deadline what to submit and the rules.
 */
export function HackathonLanding({ phase, results, team, hackathon: h, inApp = false, middle, preview = null }: Props) {
  const showBriefs = h.briefsVisibleDuringRegistration || phase === "live" || phase === "judging" || phase === "results";
  /** Before the build starts: the timeline and the credit pool still help people decide. */
  const beforeKickoff = phase === "coming-soon" || phase === "registration" || phase === "closed";
  /** Until the deadline: what to submit, and the rules for building it. */
  const building = beforeKickoff || phase === "live";

  const headline = {
    "coming-soon": "is coming soon",
    registration: "registrations are live",
    closed: "registrations have closed",
    live: "is live",
    judging: "is being judged",
    results: "winners are out",
  }[phase];

  const countdown =
    (phase === "registration" || phase === "closed") && h.kickoffUtc ? { targetIso: h.kickoffUtc, label: "Time until kickoff" }
    : phase === "live" && h.deadlineUtc ? { targetIso: h.deadlineUtc, label: "Time until submissions close" }
    : null;

  const cta =
    phase === "registration" ? { href: team ? "#your-team" : "#register", label: team ? "Go to your team" : "Register" }
    : team && (phase === "closed" || phase === "live" || phase === "judging") ? { href: phase === "live" ? "#your-entry" : "#your-team", label: phase === "live" ? "Submit your entry" : "Go to your team" }
    : phase === "results" ? { href: "#winners", label: "See the winners" }
    : phase === "coming-soon" ? { href: "#register", label: "Get notified" }
    : null;

  const more = showBriefs ? { href: "#problems", label: "See the problems" } : beforeKickoff ? { href: "#hk-timeline", label: "Learn more" } : null;

  const message = team ? (
    <p><strong>You&rsquo;re registered</strong><br />Your team, its code and your entry are <a href="#your-team">just below</a>.</p>
  ) : phase === "registration" ? (
    <p><strong>Register to take part</strong><br />Free, no course needed. Solo or a team of up to three. {h.registrationClosesLabel}.</p>
  ) : phase === "coming-soon" ? (
    <p><strong>Dates coming soon</strong><br />Get an email the moment registration opens.</p>
  ) : (
    <p><strong>Registration has closed</strong><br />{phase === "live" ? `Submissions close ${h.deadlineLabel}.` : "Follow along on this page."}</p>
  );

  return (
    <div className={`hk hk--${h.brand}${inApp ? " hk--app" : ""}`}>
      {preview && <PreviewStageBar stage={preview.stage} />}
      <Hero
        name={h.name}
        headline={headline}
        sub={h.brand === "xpectrum"
          ? "Turn a real process into a reliable Xpectrum Workflow in 48 hours, solo or in a team of up to three. Every participant gets $20 of Xpectrum credit."
          : "A 48-hour online hackathon to build real solutions with AI, solo or in a team of up to three."}
        prizePool={h.prizePool}
        credits={h.credits}
        countdown={countdown}
        cta={cta}
        more={more}
        registered={Boolean(team)}
        message={message}
        partner={h.partner}
      />

      {middle}

      {phase === "results" && (
        <section id="winners" aria-labelledby="winners-title" className="hk-section">
          <h2 id="winners-title" className="hk-h2">Winners</h2>
          <ol className="hk-cards md:grid-cols-3">
            {results.map((r) => (
              <li key={r.place} className="hk-card">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-red-deep">#{r.place} · {r.title}</p>
                <p className="mt-2 text-xl font-extrabold text-ink">{r.team}</p>
                <p className="mt-1 text-sm text-muted">{r.members.join(", ")}</p>
                <div className="mt-4 flex flex-wrap gap-4 text-sm font-bold">
                  {r.liveUrl && <a href={r.liveUrl} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-4">See it live</a>}
                  {r.repoUrl && <a href={r.repoUrl} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-4">Code</a>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {showBriefs && (
        <section className="hk-section" id="problems" aria-labelledby="briefs-title">
          <h2 id="briefs-title" className="hk-h2">The problems</h2>
          <p className="hk-lede">Pick one of three{h.brand === "xpectrum" ? " and build it as a Xpectrum Workflow" : ""}.</p>
          <div className="mt-6"><Briefs briefs={h.briefs} /></div>
        </section>
      )}

      {beforeKickoff && h.credits && (
        <section className="hk-section hk-credits" aria-labelledby="hk-credits-title">
          <div className="hk-credits__pool">
            <p className="hk-credits__kicker">Xpectrum credit pool</p>
            <h2 className="hk-credits__total" id="hk-credits-title">up to <b>{h.credits}</b></h2>
            <p className="hk-credits__note">in Xpectrum credits to power what this hackathon builds.</p>
          </div>
          {h.creditsEach && (
            <div className="hk-credits__each">
              <p className="hk-credits__amount">{h.creditsEach}</p>
              <p className="hk-credits__who"><b>for every participant</b><br />Your own Xpectrum credit to build, test and run your workflow.</p>
            </div>
          )}
        </section>
      )}

      {beforeKickoff && (
        <section className="hk-section hk-timeline" id="hk-timeline" aria-labelledby="hk-timeline-title">
          <div className="tl">
            <h2 className="hk-h2 tl__title" id="hk-timeline-title">Timeline</h2>
            <ol className="tl__cards">
              {h.timeline.map((t, i) => {
                const art = TIMELINE_ART[i];
                return (
                  <li key={t.title} className="tl-card">
                    <h3 className="tl-card__title">{t.title}</h3>
                    <p className="tl-card__when">{t.when}</p>
                    <p className="tl-card__text">{t.body}</p>
                    {art && <Image className="tl-card__art" style={{ "--art-w": art.artW } as CSSProperties} src={art.src} alt="" width={art.w} height={art.h} unoptimized />}
                  </li>
                );
              })}
            </ol>
            <div className="tl__rail" aria-hidden="true">
              <span className="tl__line" />
              {RAIL.map((x, i) => <span key={x} className="tl-tab" style={{ "--x": x } as CSSProperties}>{i + 1}</span>)}
            </div>
          </div>
        </section>
      )}

      {building && (
        <section className="hk-section" id="hk-submit" aria-labelledby="hk-submit-title">
          <h2 className="hk-h2" id="hk-submit-title">What you submit</h2>
          <p className="hk-lede">
            {phase === "live"
              ? "Add these links in \u201cYour entry\u201d, under your team."
              : `A \u201cYour entry\u201d form opens under your team at kickoff${h.kickoffLabel ? `, ${h.kickoffLabel}` : ""}.`}
            {` Any teammate can submit, and change it until ${h.deadlineLabel || "the deadline"}.`}
          </p>
          <ol className="hk-cards md:grid-cols-3">
            {h.deliverables.map((d, i) => (
              <li key={d.title} className="hk-card">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-red-deep">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-lg font-extrabold text-ink">{d.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{d.body}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="hk-section" id="hk-judging" aria-labelledby="hk-judging-title">
        <h2 className="hk-h2" id="hk-judging-title">How winners are chosen</h2>
        <p className="hk-lede">{h.scoring} {h.resultsLabel}.</p>
        <ol className="hk-cards md:grid-cols-3">
          {h.criteria.map((c) => (
            <li key={c.key} className="hk-card">
              <h3 className="text-lg font-extrabold text-ink">{c.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{c.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="hk-section hk-faq" aria-labelledby="hk-faq-title">
        <div className="hk-faq__intro">
          <h2 className="hk-h2 hk-faq__title" id="hk-faq-title">Frequently asked<br /><em>questions</em></h2>
          <p className="hk-faq__sub">{showBriefs ? "Everything about the event." : "Common questions before you register."}</p>
        </div>
        <FaqAccordion items={h.faqs} />
      </section>
      {building && (
        <section className="hk-section hk-rules" aria-labelledby="hk-rules-title">
          <h2 className="sr-only" id="hk-rules-title">Rules</h2>
          <div className="rules">
            <span className="rules__word" aria-hidden="true">RULES</span>
            {h.rules.map((r, i) => (
              <article key={r.title} className={`rule rule--${i + 1}`} tabIndex={0}>
                <Image className="rule__pin" src="/hackathon/pin.png" alt="" width={267} height={288} unoptimized />
                <div className="rule__note">
                  <h3 className="rule__title"><b>{String(i + 1).padStart(2, "0")}.</b> {r.title}</h3>
                  <p className="rule__text">{r.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
