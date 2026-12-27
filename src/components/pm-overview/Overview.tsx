import "@/components/course-app/course-app.css";
import "@/components/hr-app/overview/overview.css";
import "./pm-overview.css";
import clsx from "clsx";
import Link from "next/link";
import type { CSSProperties } from "react";
import { enrollPm, pmSignIn } from "@/app/(course)/learn/ai-for-project-managers/actions";
import { Icon } from "@/components/course-app/icons";
import { quizOf, videoOf } from "@/components/hr-app/model";
import { EnrollButton, StickyEnroll } from "@/components/hr-app/overview/EnrollButton";
import { Minutes, Panel } from "@/components/hr-app/overview/Overview";
import { Scene } from "@/components/hr-app/overview/Scene";
import { KlymbLogo } from "@/components/layout/KlymbLogo";
import type { Course } from "@/data/courses/types";
import { FOLDERS } from "./content";
import { PlanGame } from "./PlanGame";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const WRAP = "mx-auto w-full max-w-[1240px] px-5 lg:px-10";
const H2 = "m-0 max-w-[18ch] text-[36px] leading-[1] tracking-[-0.04em] text-balance lg:text-[60px]";

/**
 * The AI for Project Managers overview: what every shared link opens, signed in
 * or not, until this person enrolls. AI for HR's overview with a project
 * manager's desk on it: a plan to check, and three numbers that look fine.
 * A server component: it reads without JavaScript.
 */
export function PmOverview({ course, name }: { course: Course; name: string | null }) {
  const days = course.modules;
  const first = days[0];
  const video = videoOf(first);
  const quiz = quizOf(first);
  const signedIn = name !== null;

  return (
    <div className="sd-app hro pmo min-h-dvh">
      <header className={clsx(WRAP, "flex min-h-[68px] items-center justify-between gap-4")}>
        <KlymbLogo href="/" label="Klymb.ai home" className="min-h-11" />
        {signedIn
          ? <Link href="/dashboard" className="inline-flex min-h-11 items-center text-[15px] font-bold underline-offset-4 hover:underline">Dashboard</Link>
          : <form action={pmSignIn}><button type="submit" className="min-h-11 cursor-pointer text-[15px] font-bold underline-offset-4 hover:underline">Sign in</button></form>}
      </header>

      <main>
        <section className="hro-hero">
          <div className={clsx(WRAP, "grid grid-cols-1 gap-10 pt-9 pb-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:gap-14 lg:pt-14 lg:pb-16")}>
            <div className="flex flex-col gap-6 lg:gap-8">
              <h1 className="m-0 flex flex-col gap-4 lg:gap-6">
                <span className="text-[17px] leading-tight font-bold tracking-normal lg:text-[20px]">{course.title}</span>
                <span className="hro-headline"><span>AI writes the plan.</span> <span className="text-sd-accent-400">You find what it guessed.</span></span>
              </h1>
              <p className="m-0 max-w-[50ch] text-[17px] leading-[1.5] text-pretty lg:text-[19px]">
                A free {days.length}-day course for people who already run projects. Each day you face one hard moment, decide what you’d do, and see how it plays out.
              </p>
              <div id="hro-cta" className="flex flex-col items-start gap-3">
                <EnrollButton action={enrollPm} className="hro-enroll-paper" />
                <span className="text-[14px] text-white/80">{signedIn ? `Day 1 is open now and takes about ${first.minutes} minutes.` : "You’ll sign in with Google, then come straight back here."}</span>
              </div>
            </div>
            <PlanGame />
          </div>
        </section>

        <section aria-labelledby="pmo-rule" className={clsx(WRAP, "flex flex-col gap-8 pt-16 lg:gap-12 lg:pt-28")}>
          <h2 id="pmo-rule" className={clsx(H2, "lg:max-w-[20ch]")}>Three reports that looked fine.</h2>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
            <Panel title="“Every team is 90% sure.”" body="Four teams must all be ready on one day. Together, that’s about two chances in three. You learn to work it out on Day 6."><Odds /></Panel>
            <Panel title="“We’re 80% done.”" body="All twenty reports are started, and eight are accepted. Day 4 shows you which number to give your sponsor."><Tiles /></Panel>
            <Panel title="“$10,000 under budget.”" body="Less was spent because less was finished. Day 16 shows you why this project is in trouble."><Money /></Panel>
            <Scene className="hro-approve lg:col-span-3">
              <div className="flex flex-col gap-3">
                <h3 className="m-0 text-[32px] tracking-[-0.03em] lg:text-[44px]">You make the call</h3>
                <p className="m-0 max-w-[44ch] text-[16px] leading-[1.5] lg:text-[18px]">AI can add up the reports. It can’t see where they don’t meet, and it can’t answer for the date. By Day 30 you’ll go from a pile of them to one clear request.</p>
              </div>
              <Request />
            </Scene>
          </div>
        </section>

        <section aria-labelledby="pmo-days" className={clsx(WRAP, "grid grid-cols-1 gap-8 pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] lg:gap-14 lg:pt-28")}>
          <div className="flex flex-col gap-4 lg:sticky lg:top-10 lg:self-start">
            <h2 id="pmo-days" className={H2}>{days.length} days, one hard moment each.</h2>
            <p className="m-0 max-w-[40ch] text-[16px] text-sd-n-800">Day 1 is open now. Pass a day’s quiz, and the next one opens the day after.</p>
          </div>
          <div className="hro-cabinet">
            {FOLDERS.map((f, i) => (
              <article key={f.tab} className={`hro-folder hro-folder-${i}`} style={vars({ "--i": i })} aria-labelledby={`pmo-f${i}`}>
                <span className="hro-tab" aria-hidden="true">{f.tab}</span>
                <div className="hro-folder-body">
                  <div className="flex flex-col gap-2 lg:gap-3">
                    <h3 id={`pmo-f${i}`} className="m-0 text-[24px] leading-[1.05] tracking-[-0.03em] lg:text-[32px]">{f.title}</h3>
                    <p className="m-0 max-w-[52ch] text-[15px] leading-[1.45] text-pretty lg:text-[16px]">{f.about}</p>
                  </div>
                  <ol className="m-0 flex list-none flex-col p-0" start={f.from}>
                    {days.slice(f.from - 1, f.to).map((d) => (
                      <li key={d.slug} className="hro-day">
                        <span className="text-[15px] font-extrabold tabular-nums">Day {d.number}</span>
                        <span className="text-[15px] leading-[1.3] lg:text-[17px]">{d.title}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </article>
            ))}
          </div>
        </section>

        {video && (
          <section aria-labelledby="pmo-day1" className={clsx(WRAP, "flex flex-col gap-8 pt-16 lg:gap-12 lg:pt-28")}>
            <div className="grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-14">
              <h2 id="pmo-day1" className={H2}>Day 1 takes about {first.minutes} minutes.</h2>
              <p className="m-0 max-w-[54ch] text-[17px] leading-[1.5] text-pretty">
                A clinic group is replacing its booking system. AI writes forty sensible tasks, and your sponsor wants to approve them today. One date in there can’t happen. By the end you’ll know how to find it.
              </p>
            </div>
            <Scene replay={false} className="flex flex-col gap-4">
              <div className="hro-minutes" aria-hidden="true">
                {Array.from({ length: first.minutes }, (_, m) => <span key={m} className={m < video.minutes ? "is-video" : undefined} style={vars({ "--i": m })} />)}
              </div>
              <div className="grid gap-6 sm:grid-cols-[var(--a)_var(--b)] sm:gap-0" style={vars({ "--a": `${(video.minutes / first.minutes) * 100}%`, "--b": `${100 - (video.minutes / first.minutes) * 100}%` })}>
                <Minutes n={video.minutes} title="Watch" body="A video with subtitles, narrated by an AI voice. It holds at each question so you can decide before the answer." red />
                <Minutes n={first.minutes - video.minutes} title="Practice, then the quiz" body={`Work through a new case and sort six guesses, then answer ${quiz?.questions.length} questions. Get ${quiz?.passMark} right to finish the day.`} />
              </div>
            </Scene>
          </section>
        )}

        <section id="hro-end" aria-labelledby="pmo-after" className={clsx(WRAP, "grid grid-cols-1 gap-5 py-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:py-28")}>
          <Scene replay={false} className="hro-form">
            <h2 id="pmo-after" className="m-0 text-[30px] leading-[1] tracking-[-0.04em] lg:text-[44px]">Your handover sheet</h2>
            <dl className="hro-fields">
              <div><dt>Name</dt><dd>{name || "You"}</dd></div>
              <div><dt>Role</dt><dd>Project manager</dd></div>
              <div><dt>Level</dt><dd>Advanced</dd></div>
            </dl>
            <h3 className="m-0 text-[17px] tracking-normal">What you’ll be able to do</h3>
            <ul className="m-0 flex list-none flex-col p-0">
              {course.outcomes.map((o, i) => (
                <li key={o} className="hro-goal" style={vars({ "--i": i })}>
                  <svg viewBox="0 0 28 28" aria-hidden="true"><rect x="2" y="6" width="20" height="20" /><path d="M6 15l6 7L26 2" pathLength={1} /></svg>
                  <span>{o}</span>
                </li>
              ))}
            </ul>
          </Scene>
          <div className="hro-close">
            <p className="m-0 text-[36px] leading-[1] font-extrabold tracking-[-0.04em] text-balance lg:text-[52px]">Day 1 is ready when you are.</p>
            <div className="flex flex-col items-start gap-4">
              <p className="m-0 max-w-[36ch] text-[16px] leading-[1.5]">The course is free. Your progress is saved to your account, so you can carry on from any device.</p>
              <EnrollButton action={enrollPm} className="hro-enroll-paper" />
            </div>
          </div>
        </section>
      </main>
      <StickyEnroll action={enrollPm} />
    </div>
  );
}

/** Four teams, each 90% sure: the odds that everyone so far is ready (Day 6). */
function Odds() {
  const teams = [["App", 90], ["Call center", 81], ["Legal", 73], ["Printing", 66]] as const;
  return (
    <div className="pmo-odds">
      {teams.map(([t, v], i) => <span key={t} style={vars({ "--v": v, "--i": i })}><b>{v}%</b><i />{t}</span>)}
    </div>
  );
}

/** Twenty reports, eight accepted (Day 4). */
function Tiles() {
  return (
    <div className="pmo-tiles">
      {Array.from({ length: 20 }, (_, i) => <span key={i} className={i < 8 ? "is-done" : undefined} style={vars({ "--i": i })}>{i < 8 && <Icon name="check" size={18} stroke={3.5} />}</span>)}
    </div>
  );
}

/** Planned money, real money, and what the finished rooms are worth (Day 16). */
function Money() {
  const rows = [["Planned by today", 100, "is-plan"], ["Spent", 90, "is-spent"], ["Work finished", 70, "is-work"]] as const;
  return (
    <div className="pmo-money">
      {rows.map(([t, v, c], i) => <div key={t} className={c} style={vars({ "--w": `${v}%`, "--i": i })}><span>{t}<b>${v},000</b></span><i /></div>)}
    </div>
  );
}

/** One request to the sponsor, signed by a person. */
function Request() {
  return (
    <div className="hro-request" aria-hidden="true">
      <span className="text-[17px] leading-[1.35] font-extrabold">We open on September 1 only if the wall plan is final today.</span>
      <span className="text-[15px] leading-[1.45] text-sd-n-800">Please stop all design changes now.</span>
      <div className="mt-3 flex items-end justify-between gap-4">
        <span className="flex flex-col gap-1">
          <svg viewBox="0 0 170 52" className="hro-sign"><path pathLength={1} d="M6 38C14 14 24 4 27 9c4 7-13 35-7 35 7 0 13-24 20-24 5 0-4 20 2 20 7 0 10-19 16-19 5 0-3 18 3 18 8 0 13-30 20-30 5 0-9 30-2 30 9 0 14-17 21-17 5 0-2 14 4 14 9 0 22-14 58-18" /></svg>
          <span className="border-t border-sd-ink/40 pt-1 text-[12px] text-sd-n-700">Project manager</span>
        </span>
        <span className="hro-stamp hro-stamp-person hro-stamp-scene">Decide today</span>
      </div>
    </div>
  );
}
