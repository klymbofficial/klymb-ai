import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Brand, IconArrowDown, IconArrowRight, IconArrowUpRight, IconCheck } from "@/components/landing/parts";
import { OrgEnquiryForm } from "@/components/org/OrgEnquiryForm";
import { CourseCard } from "@/components/teams/CourseCard";
import { CourseOutline } from "@/components/teams/CourseOutline";
import { TeamsMotion } from "@/components/teams/TeamsMotion";
import { PREVIEW_UNITS, TEAM_COURSES } from "@/data/team-courses";
import "@/components/teams/teams.css";

export const metadata: Metadata = {
  title: "Klymb for Teams",
  description: "AI and engineering courses built for companies. Assign them to your people and see who has passed what.",
  alternates: { canonical: "/teams" },
};

/** The hero's picture of a company's Upskill page: made-up people, bars that climb, a toast now and then. */
const BOARD = [
  { i: "PS", name: "Priya S.", done: 8, passed: true },
  { i: "AK", name: "Arjun K.", done: 6 },
  { i: "RM", name: "Riya M.", done: 5 },
  { i: "NJ", name: "Neha J.", done: 3 },
  { i: "DT", name: "Dev T.", done: 1 },
];
const TOTAL = 8;
const TOASTS = ["Priya passed the final", "Arjun finished Evidence Fusion", "3 people joined"];

function TeamBoard() {
  return (
    <figure className="tm-board" aria-label="Illustration: a team's course progress on Klymb">
      <div className="tm-board-head" aria-hidden="true">
        <span className="tm-live" />
        <span>Trust and safety team</span>
        <span className="tm-board-course">AI Content Integrity</span>
      </div>
      <ul className="tm-board-rows" aria-hidden="true">
        {BOARD.map((p, n) => (
          <li key={p.i} style={{ "--w": `${(p.done / TOTAL) * 100}%`, "--d": `${n * 0.14}s` } as CSSProperties}>
            <span className="tm-avatar">{p.i}</span>
            <span className="tm-board-name">{p.name}</span>
            <span className="tm-board-track"><span className="tm-board-fill" /></span>
            {p.passed ? (
              <span className="tm-board-pass"><IconCheck size={12} />Passed</span>
            ) : (
              <span className="tm-board-count">{p.done}/{TOTAL}</span>
            )}
          </li>
        ))}
      </ul>
      <div className="tm-toasts" aria-hidden="true">
        {TOASTS.map((t, n) => (
          <p key={t} className="tm-toast" style={{ "--t": `${n * 3}s` } as CSSProperties}>
            <span className="tm-toast-tick"><IconCheck size={12} /></span>{t}
          </p>
        ))}
      </div>
    </figure>
  );
}

export default function TeamsPage() {
  return (
    <div id="teams-page" className="kl tm">
      <TeamsMotion />

      {/* ── Hero ── */}
      <section className="kl-wrap tm-hero" aria-labelledby="tm-title">
        <div className="tm-hero-text">
          <p className="tm-eyebrow tm-rise"><Brand /> for Teams</p>
          <h1 id="tm-title" className="tm-h1 tm-rise" style={{ "--rise": "80ms" } as CSSProperties}>
            Upskill your team <em>in AI.</em>
          </h1>
          <p className="tm-lede tm-rise" style={{ "--rise": "160ms" } as CSSProperties}>
            Courses built for companies. Assign them to your people, then see who has started, what they passed and who is ready.
          </p>
          <div className="tm-cta-row tm-rise" style={{ "--rise": "240ms" } as CSSProperties}>
            <a href="#talk" className="kl-btn kl-btn-primary tm-cta">
              Talk to our team <IconArrowRight size={20} className="kl-hero-arrow" />
            </a>
            <a href="#courses" className="kl-btn kl-btn-secondary tm-cta-2">
              See the courses <IconArrowDown size={16} />
            </a>
          </div>
          <p className="tm-signin tm-rise" style={{ "--rise": "320ms" } as CSSProperties}>
            Already have a workspace? <Link href="/org/sign-in">Sign in</Link>
          </p>
        </div>
        <div className="tm-rise" style={{ "--rise": "200ms" } as CSSProperties}>
          <TeamBoard />
        </div>
      </section>

      {/* ── Courses ── */}
      <section id="courses" className="kl-wrap tm-courses" aria-labelledby="tm-courses-title">
        <div className="kl-section-head" data-reveal="">
          <div className="tm-courses-title">
            <span className="tm-num">01</span>
            <h2 id="tm-courses-title" className="kl-h2">Courses for <em>teams.</em></h2>
          </div>
          <p className="tm-courses-note">Ready to assign today. Open the first two to see what&apos;s inside.</p>
        </div>

        {TEAM_COURSES.map((c, n) => (
          <CourseCard
            key={c.slug}
            titleId={`tm-c-${c.slug}`}
            overview={
              <>
                <div className="tm-course-top">
                  <span className="tm-course-no">0{n + 1}</span>
                  <span className="tm-course-for">{c.audience}</span>
                </div>
                <h3 id={`tm-c-${c.slug}`} className="tm-course-title">{c.title}</h3>
                <p className="tm-course-summary">{c.summary}</p>
                <dl className="tm-facts">
                  {c.facts.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
                {/* Phones and tablets only: the whole route at a glance, filling the face beside the taller outline. */}
                <ol className="tm-route" aria-label={`${c.units.length} ${c.unitName}`}>
                  {c.units.map((u, i) => (
                    <li key={u.label}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      {u.title}
                    </li>
                  ))}
                </ol>
                <ul className="tm-format">
                  {c.format.map((f) => (
                    <li key={f}><IconCheck size={14} />{f}</li>
                  ))}
                </ul>
              </>
            }
            outline={<CourseOutline units={c.units} preview={PREVIEW_UNITS} unitName={c.unitName} />}
          />
        ))}

        <div className="kl-teams tm-custom" data-reveal="">
          <p>
            <strong>Need something else?</strong> We build courses around your team&apos;s tools and work. Tell us what they do.
          </p>
          <a href="#talk" className="kl-btn kl-teams-btn">Ask for a course</a>
        </div>
      </section>

      {/* ── Talk to us ── */}
      <section id="talk" className="kl-close tm-talk" aria-labelledby="tm-talk-title">
        <div className="kl-close-inner tm-talk-inner">
          <div className="tm-talk-text">
            <div className="kl-close-eyebrow" data-reveal="">Your next step</div>
            <h2 id="tm-talk-title" className="tm-talk-h2" data-reveal="">
              Train your team <em>in AI.</em>
              <IconArrowUpRight className="kl-climb-arrow" />
            </h2>
            <ul className="tm-talk-list" data-reveal="">
              <li><IconCheck size={18} />We set up your company workspace</li>
              <li><IconCheck size={18} />You add people and assign courses</li>
              <li><IconCheck size={18} />You follow every person&apos;s progress</li>
            </ul>
          </div>
          <div className="tm-talk-card" data-reveal="">
            <OrgEnquiryForm />
          </div>
        </div>
      </section>
    </div>
  );
}
