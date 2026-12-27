import "@/components/course-app/course-app.css";
import "./overview.css";
import clsx from "clsx";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { hrSignIn } from "@/app/(course)/learn/ai-for-hr/actions";
import { KlymbLogo } from "@/components/layout/KlymbLogo";
import type { Course } from "@/data/courses/types";
import { quizOf, videoOf } from "../model";
import { FOLDERS } from "./content";
import { DeskGame } from "./DeskGame";
import { EnrollButton, StickyEnroll } from "./EnrollButton";
import { Scene } from "./Scene";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const WRAP = "mx-auto w-full max-w-[1240px] px-5 lg:px-10";
const H2 = "m-0 max-w-[18ch] text-[36px] leading-[1] tracking-[-0.04em] text-balance lg:text-[60px]";

/**
 * The AI for HR course overview: what every shared link opens, signed in or
 * not, until this person enrolls (user, 24 Dec). The promises come later, when
 * Day 1 is started. Everything is read from the course, so a new day shows
 * here once it's added there. A server component: it reads without JavaScript.
 */
export function HrOverview({ course, name }: { course: Course; name: string | null }) {
  const days = [...course.modules.map((m) => ({ title: m.title, open: true })), ...(course.upcoming ?? []).map((title) => ({ title, open: false }))];
  const first = course.modules[0];
  const video = first ? videoOf(first) : null;
  const quiz = first ? quizOf(first) : null;
  const openTo = course.modules.length;
  const signedIn = name !== null;

  return (
    <div className="sd-app hro min-h-dvh">
      <header className={clsx(WRAP, "flex min-h-[68px] items-center justify-between gap-4")}>
        <KlymbLogo href="/" label="Klymb.ai home" className="min-h-11" />
        {signedIn
          ? <Link href="/dashboard" className="inline-flex min-h-11 items-center text-[15px] font-bold underline-offset-4 hover:underline">Dashboard</Link>
          : <form action={hrSignIn}><button type="submit" className="min-h-11 cursor-pointer text-[15px] font-bold underline-offset-4 hover:underline">Sign in</button></form>}
      </header>

      <main>
        <section className="hro-hero">
          <div className={clsx(WRAP, "grid grid-cols-1 gap-10 pt-9 pb-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center lg:gap-14 lg:pt-14 lg:pb-16")}>
            <div className="flex flex-col gap-6 lg:gap-8">
              <h1 className="m-0 flex flex-col gap-4 lg:gap-6">
                <span className="text-[17px] leading-tight font-bold tracking-normal lg:text-[20px]">{course.title}</span>
                <span className="hro-headline"><span>Give AI the paperwork.</span> <span className="text-sd-accent-400">Keep the people decisions.</span></span>
              </h1>
              <p className="m-0 max-w-[50ch] text-[17px] leading-[1.5] text-pretty lg:text-[19px]">
                A free {days.length}-day course for HR coordinators and generalists. Each day you watch a short video, try the skill on a work situation, and pass a quiz.
              </p>
              <div id="hro-cta" className="flex flex-col items-start gap-3">
                <EnrollButton className="hro-enroll-paper" />
                <span className="text-[14px] text-white/80">{signedIn ? `Day 1 is open now and takes about ${first?.minutes} minutes.` : "You’ll sign in with Google, then come straight back here."}</span>
              </div>
            </div>
            <DeskGame />
          </div>
        </section>

        <section aria-labelledby="hro-rule" className={clsx(WRAP, "flex flex-col gap-8 pt-16 lg:gap-12 lg:pt-28")}>
          <h2 id="hro-rule" className={clsx(H2, "lg:max-w-[22ch]")}>AI drafts, sorts and summarizes. A person approves.</h2>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
            <Panel title="Draft" body="AI writes the first version. You edit it and decide whether it goes out."><Draft /></Panel>
            <Panel title="Sort" body="AI puts items in order, or in groups, by a rule you give it."><Sort /></Panel>
            <Panel title="Summarize" body="AI turns forty comments into five themes. You check them against the originals."><Summarize /></Panel>
            <Scene className="hro-approve lg:col-span-3">
              <div className="flex flex-col gap-3">
                <h3 className="m-0 text-[32px] tracking-[-0.03em] lg:text-[44px]">Approve</h3>
                <p className="m-0 max-w-[44ch] text-[16px] leading-[1.5] lg:text-[18px]">This one stays with you. When a decision is questioned, a named person has to explain it and stand behind it. An AI tool can’t do that.</p>
              </div>
              <Approve />
            </Scene>
          </div>
        </section>

        <section aria-labelledby="hro-days" className={clsx(WRAP, "grid grid-cols-1 gap-8 pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] lg:gap-14 lg:pt-28")}>
          <div className="flex flex-col gap-4 lg:sticky lg:top-10 lg:self-start">
            <h2 id="hro-days" className={H2}>{days.length} days, filed by the work you do.</h2>
            <p className="m-0 max-w-[40ch] text-[16px] text-sd-n-800">
              {openTo === 1 ? "Day 1 is open now." : `Days 1 to ${openTo} are open now.`} {openTo < days.length && "The other days open here as each one is ready."}
            </p>
          </div>
          <div className="hro-cabinet">
            {FOLDERS.map((f, i) => (
              <article key={f.tab} className={`hro-folder hro-folder-${i}`} style={vars({ "--i": i })} aria-labelledby={`hro-f${i}`}>
                <span className="hro-tab" aria-hidden="true">{f.tab}</span>
                <div className="hro-folder-body">
                  <div className="flex flex-col gap-2 lg:gap-3">
                    <h3 id={`hro-f${i}`} className="m-0 text-[24px] leading-[1.05] tracking-[-0.03em] lg:text-[32px]">{f.title}</h3>
                    <p className={clsx("m-0 leading-[1.45] text-pretty", f.from === f.to ? "max-w-[30ch] text-[19px] lg:text-[24px] lg:leading-[1.35]" : "max-w-[52ch] text-[15px] lg:text-[16px]")}>{f.about}</p>
                  </div>
                  <ol className="m-0 flex list-none flex-col p-0" start={f.from}>
                    {days.slice(f.from - 1, f.to).map((d, k) => (
                      <li key={d.title} className="hro-day">
                        <span className="text-[15px] font-extrabold tabular-nums">Day {f.from + k}</span>
                        <span className="text-[15px] leading-[1.3] lg:text-[17px]">{d.title}</span>
                        <span className={clsx("text-[13px]", d.open ? "font-extrabold" : "opacity-75")}>{d.open ? "Open now" : "Soon"}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </article>
            ))}
          </div>
        </section>

        {first && video && (
          <section aria-labelledby="hro-day1" className={clsx(WRAP, "flex flex-col gap-8 pt-16 lg:gap-12 lg:pt-28")}>
            <div className="grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-14">
              <h2 id="hro-day1" className={H2}>Day 1 takes about {first.minutes} minutes.</h2>
              <p className="m-0 max-w-[54ch] text-[17px] leading-[1.5] text-pretty">
                Mina is an HR coordinator with interview slots to sort and policy questions waiting. Her team has an AI tool. By the end you’ll know which job she should hand over, and why.
              </p>
            </div>
            <Scene replay={false} className="flex flex-col gap-4">
              <div className="hro-minutes" aria-hidden="true">
                {Array.from({ length: first.minutes }, (_, m) => <span key={m} className={m < video.minutes ? "is-video" : undefined} style={vars({ "--i": m })} />)}
              </div>
              <div className="grid gap-6 sm:grid-cols-[var(--a)_var(--b)] sm:gap-0" style={vars({ "--a": `${(video.minutes / first.minutes) * 100}%`, "--b": `${100 - (video.minutes / first.minutes) * 100}%` })}>
                <Minutes n={video.minutes} title="Watch" body="A video with subtitles, narrated by an AI voice. It pauses at each quick check so you can decide before the answer." red />
                <Minutes n={first.minutes - video.minutes} title="Practice, then the quiz" body={`Sort six HR tasks yourself, then answer ${quiz?.questions.length} questions. Get ${quiz?.passMark} right to finish the day.`} />
              </div>
            </Scene>
          </section>
        )}

        <section id="hro-end" aria-labelledby="hro-after" className={clsx(WRAP, "grid grid-cols-1 gap-5 py-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:py-28")}>
          <Scene replay={false} className="hro-form">
            <h2 id="hro-after" className="m-0 text-[30px] leading-[1] tracking-[-0.04em] lg:text-[44px]">Your performance review</h2>
            <dl className="hro-fields">
              <div><dt>Name</dt><dd>{name || "You"}</dd></div>
              <div><dt>Role</dt><dd>HR practitioner</dd></div>
              <div><dt>Technical background</dt><dd>None needed</dd></div>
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
              <EnrollButton className="hro-enroll-paper" />
            </div>
          </div>
        </section>
      </main>
      <StickyEnroll />
    </div>
  );
}

export function Panel({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <Scene className="hro-panel">
      <div className="hro-stage" aria-hidden="true">{children}</div>
      <div className="flex flex-col gap-1.5">
        <h3 className="m-0 text-[26px] tracking-[-0.03em]">{title}</h3>
        <p className="m-0 text-[15px] leading-[1.5] text-sd-n-800">{body}</p>
      </div>
    </Scene>
  );
}

export function Minutes({ n, title, body, red }: { n: number; title: string; body: string; red?: boolean }) {
  return (
    <div className="flex flex-col gap-1 pr-8">
      <span className={clsx("text-[28px] leading-none font-extrabold tracking-[-0.03em] lg:text-[36px]", red && "text-sd-accent")}>{n} min</span>
      <span className="mt-1 text-[17px] font-extrabold">{title}</span>
      <span className="max-w-[44ch] text-[15px] leading-[1.5] text-sd-n-800">{body}</span>
    </div>
  );
}

/** AI types an invitation; a person's red pen changes the greeting. */
function Draft() {
  const lines = ["Thank you for applying.", "We’d like to invite you to", "an interview next week.", "Which times suit you?"];
  return (
    <div className="hro-letter">
      <span className="relative self-start"><span className="hro-type" style={vars({ "--i": 0 })}>Dear candidate,</span><span className="hro-strike" /><span className="hro-pen">Hi Asha,</span></span>
      {lines.map((l, i) => <span key={l} className="hro-type self-start" style={vars({ "--i": i + 1 })}>{l}</span>)}
    </div>
  );
}

/** Applications fall into date order. `at` is where each one starts. */
function Sort() {
  const rows = [{ d: "2 Mar", at: 3 }, { d: "3 Mar", at: 0 }, { d: "5 Mar", at: 4 }, { d: "8 Mar", at: 1 }, { d: "9 Mar", at: 2 }];
  return (
    <div className="hro-rows">
      {rows.map((r, i) => (
        <span key={r.d} className="hro-row" style={vars({ "--to": i, "--at": r.at, "--w": `${[62, 48, 70, 54, 44][i]}%` })}>
          <b>{r.d}</b><i />
        </span>
      ))}
    </div>
  );
}

/** Forty comments gather into five themes. */
function Summarize() {
  const themes = [["Workload", 11], ["Training", 9], ["Manager", 8], ["Tools", 7], ["Team", 5]] as const;
  const dots = themes.flatMap(([, n], row) => Array.from({ length: n }, (_, k) => ({ row, k })));
  return (
    <svg viewBox="0 0 300 180" className="hro-dots">
      {themes.map(([t], row) => <text key={t} x="0" y={row * 34 + 26} style={vars({ "--i": row })}>{t}</text>)}
      {dots.map((d, i) => {
        // A fixed shuffle, so the server and the browser draw the same scatter.
        const s = (i * 17 + 5) % dots.length;
        return <rect key={i} width="14" height="20" rx="3" className={`hro-t${d.row}`} style={vars({ "--x1": `${86 + d.k * 19}px`, "--y1": `${d.row * 34 + 11}px`, "--x0": `${6 + (s % 10) * 30}px`, "--y0": `${8 + Math.floor(s / 10) * 44}px`, "--r0": `${((i * 37) % 50) - 25}deg`, "--i": i })} />;
      })}
    </svg>
  );
}

/** A request, signed and stamped by a person. */
function Approve() {
  return (
    <div className="hro-request" aria-hidden="true">
      <span className="text-[17px] font-extrabold">Request: new remote-work schedule</span>
      <span className="hro-greek" style={{ width: "92%" }} /><span className="hro-greek" style={{ width: "78%" }} /><span className="hro-greek" style={{ width: "85%" }} />
      <div className="mt-3 flex items-end justify-between gap-4">
        <span className="flex flex-col gap-1">
          <svg viewBox="0 0 170 52" className="hro-sign"><path pathLength={1} d="M6 38C14 14 24 4 27 9c4 7-13 35-7 35 7 0 13-24 20-24 5 0-4 20 2 20 7 0 10-19 16-19 5 0-3 18 3 18 8 0 13-30 20-30 5 0-9 30-2 30 9 0 14-17 21-17 5 0-2 14 4 14 9 0 22-14 58-18" /></svg>
          <span className="border-t border-sd-ink/40 pt-1 text-[12px] text-sd-n-700">HR manager</span>
        </span>
        <span className="hro-stamp hro-stamp-person hro-stamp-scene">Approved by a person</span>
      </div>
    </div>
  );
}
