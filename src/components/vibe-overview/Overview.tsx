import "@/components/course-app/course-app.css";
import "@/components/hr-app/overview/overview.css";
import "./vibe-overview.css";
import clsx from "clsx";
import Link from "next/link";
import type { CSSProperties } from "react";
import { CookieBanner } from "@/components/legal/CookieBanner";
import { vibeSignIn } from "@/app/(course)/learn/vibe-code-to-production/actions";
import { Icon } from "@/components/course-app/icons";
import { quizOf, videoMinutes } from "@/components/hr-app/model";
import { Minutes } from "@/components/hr-app/overview/Overview";
import { Scene } from "@/components/hr-app/overview/Scene";
import { KlymbLogo } from "@/components/layout/KlymbLogo";
import type { Course } from "@/data/courses/types";
import { formatINR } from "@/lib/format";
import { VIBE_COURSE, VIBE_INTRO, VIBE_LIST_PRICE, VIBE_PRICE } from "@/lib/vibe-course";
import { BuyButton } from "./BuyButton";
import { OpenOutside } from "./OpenOutside";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const WRAP = "mx-auto w-full max-w-[1240px] px-5 lg:px-10";
const H2 = "m-0 max-w-[18ch] text-[36px] leading-[1] tracking-[-0.04em] text-balance lg:text-[60px]";

/** One attack, one fix, one proof: what a day on VibeKart looks like in the terminal. */
const TERMINAL: [string, string, string?][] = [
  ["attack", "curl /api/orders/1042", "is-dim"],
  ["result", "200 OK · someone else's order, address and phone", "is-bad"],
  ["prompt", "Only return an order to the user who placed it. Show me the diff.", "is-dim"],
  ["check", "npm run check:day5", "is-dim"],
  ["result", "✓ a stranger's order now answers 404", "is-good"],
];

/**
 * The Vibe Code to Production overview: what every link opens until this
 * person has the course. Paid (₹499, with ₹2,999 struck through): "Buy"
 * signs in with Google first when nobody is signed in, then opens Razorpay.
 * The introduction plays here before sign-in. Day 0 starts with setup.
 */
export function VibeOverview({ course, name, inApp, campaign }: { course: Course; name: string | null; inApp: boolean; campaign: string | null }) {
  const days = course.modules;
  const first = days[0];
  const quiz = quizOf(days[1]);
  const watch = videoMinutes(days[1]);
  const signedIn = name !== null;
  const groups = course.groups ?? [];
  const tests = groups.filter((g) => g.assessment).length;
  const hero = course.hero?.kind === "orbit" ? course.hero.nodes : [];

  const price = (dark?: boolean) => (
    <div className={clsx("vco-price", dark && "vco-price-dark")}>
      <s aria-label={`Was ${formatINR(VIBE_LIST_PRICE)}`}>{formatINR(VIBE_LIST_PRICE)}</s>
      <b>{formatINR(VIBE_PRICE)}</b>
      <span>{Math.round((1 - VIBE_PRICE / VIBE_LIST_PRICE) * 100)}% off</span>
    </div>
  );

  return (
    <div className="sd-app hro vco min-h-dvh">
      <CookieBanner compact />
      <header className={clsx(WRAP, "flex min-h-[68px] items-center justify-between gap-4")}>
        <KlymbLogo href="/" label="Klymb.ai home" className="min-h-11" />
        {signedIn
          ? <Link href="/dashboard" className="inline-flex min-h-11 items-center text-[15px] font-bold underline-offset-4 hover:underline">Dashboard</Link>
          : inApp ? <OpenOutside className="min-h-11 cursor-pointer text-[15px] font-bold underline-offset-4 hover:underline">Sign in</OpenOutside>
          : <form action={vibeSignIn}><input type="hidden" name="campaign" value={campaign ?? ""} /><button type="submit" className="min-h-11 cursor-pointer text-[15px] font-bold underline-offset-4 hover:underline">Sign in</button></form>}
      </header>

      <main>
        <section className="hro-hero">
          <div className={clsx(WRAP, "grid grid-cols-1 gap-10 pt-9 pb-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center lg:gap-14 lg:pt-14 lg:pb-16")}>
            <div className="flex flex-col gap-6 lg:gap-8">
              <h1 className="m-0 flex flex-col gap-4 lg:gap-6">
                <span className="text-[17px] leading-tight font-bold tracking-normal lg:text-[20px]">{course.title}</span>
                <span className="hro-headline"><span>AI built the app.</span> <span className="text-sd-accent-400">You make it ready for real users.</span></span>
              </h1>
              <p className="m-0 max-w-[52ch] text-[17px] leading-[1.5] text-pretty lg:text-[19px]">
                A {days.length - 1}-day course, from Day 0 to Day {days[days.length - 1].number}, for people who build with AI. Each day you break VibeKart, a small shop built with AI, fix it with your own AI tool, and prove the fix with a check.
              </p>
              <div id="hro-cta" className="flex flex-col items-start gap-4">
                {price()}
                <BuyButton signedIn={signedIn} inApp={inApp} campaign={campaign} className="hro-enroll-paper" />
                <span className="text-[14px] text-white/80">{signedIn ? "One payment. Day 0 opens as soon as it goes through." : inApp ? "This opens in Chrome or Safari, because Google sign-in doesn’t work inside this app. Then tap Buy again." : "You’ll sign in with Google, then pay. Day 0 opens straight away."}</span>
              </div>
            </div>
            <figure className="m-0 min-w-0 overflow-hidden rounded-2xl bg-sd-ink text-white shadow-xl">
              <video
                aria-label={VIBE_INTRO.title}
                className="block aspect-video w-full bg-black"
                controls controlsList="nodownload" playsInline preload="none"
                poster={VIBE_INTRO.poster}
                src={`/api/courses/${VIBE_COURSE}/video/${VIBE_INTRO.file}`}
              >
                Your browser doesn’t support video playback.
              </video>
              <figcaption className="px-5 py-4 text-base font-bold">Course introduction</figcaption>
            </figure>
          </div>
        </section>

        <section aria-labelledby="vco-loop" className={clsx(WRAP, "flex flex-col gap-8 pt-16 lg:gap-12 lg:pt-28")}>
          <h2 id="vco-loop" className={clsx(H2, "lg:max-w-[20ch]")}>The same four steps, every day.</h2>
          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {hero.map((n, i) => (
                <div key={n.label} className="vco-step">
                  <span className="vco-step-n" aria-hidden="true">{i + 1}</span>
                  <h3 className="m-0 text-[26px] tracking-[-0.03em]">{n.label}</h3>
                  <p className="m-0 text-[15px] leading-[1.5] text-sd-n-800">{n.detail}</p>
                </div>
              ))}
            </div>
            <Scene replay={false} className="vco-term">
              <div className="vco-term-bar" aria-hidden="true"><i /><i /><i /><span>vibekart · Day 5</span></div>
              <ol aria-label="A day in the course: the attack, the fix and the check">
                {TERMINAL.map(([k, line, tone], i) => (
                  <li key={k + i} style={vars({ "--i": i })}><span className="is-dim">{k}</span><span className={tone}>{line}</span></li>
                ))}
              </ol>
            </Scene>
          </div>
        </section>

        <section aria-labelledby="vco-days" className={clsx(WRAP, "flex flex-col gap-8 pt-16 lg:gap-12 lg:pt-28")}>
          <div className="grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-14">
            <h2 id="vco-days" className={H2}>{groups.length} modules, {tests} assessments.</h2>
            <p className="m-0 max-w-[48ch] text-[16px] text-sd-n-800">Day 0 sets up VibeKart and your AI tool. Pass a day’s quiz and the next day opens the day after. Each module ends with an assessment.</p>
          </div>
          <div className="vco-modules">
            {groups.map((g, i) => (
              <article key={g.title} className={`hro-folder hro-folder-${i % 5}`} aria-labelledby={`vco-g${i}`}>
                <span className="hro-tab" aria-hidden="true">{g.assessment ? `Module ${groups.slice(0, i).filter((x) => x.assessment).length + 1}` : i === 0 ? "Day 0" : "Finale"}</span>
                <div className="hro-folder-body">
                  <h3 id={`vco-g${i}`} className="m-0 text-[22px] leading-[1.05] tracking-[-0.03em] lg:text-[26px]">{g.title}</h3>
                  <ol className="m-0 flex list-none flex-col p-0">
                    {days.slice(g.from - 1, g.to).map((d) => (
                      <li key={d.slug} className="hro-day">
                        <span className="text-[15px] font-extrabold tabular-nums">Day {d.number}</span>
                        <span className="text-[15px] leading-[1.3]">{d.title}</span>
                      </li>
                    ))}
                  </ol>
                  {g.assessment && (
                    <p className="vco-test m-0"><Icon name="target" size={18} stroke={2.5} />{g.assessment.title} · {g.assessment.questions.length} questions</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="vco-day" className={clsx(WRAP, "flex flex-col gap-8 pt-16 lg:gap-12 lg:pt-28")}>
          <div className="grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-14">
            <h2 id="vco-day" className={H2}>A day takes about {days[1].minutes} minutes.</h2>
            <p className="m-0 max-w-[54ch] text-[17px] leading-[1.5] text-pretty">
              Every video is in Hinglish, with subtitles on screen. Day 0 also has short setup videos for Claude Code, Codex, Google Antigravity, Cursor and GitHub Copilot: pick the one you use.
            </p>
          </div>
          <Scene replay={false} className="flex flex-col gap-4">
            <div className="hro-minutes" aria-hidden="true">
              {Array.from({ length: days[1].minutes }, (_, m) => <span key={m} className={m < watch ? "is-video" : undefined} style={vars({ "--i": m })} />)}
            </div>
            <div className="grid gap-6 sm:grid-cols-2 sm:gap-0">
              <Minutes n={watch} title="Watch" body="Find the problem with the teacher, on the same VibeKart you’ll have open." red />
              <Minutes n={days[1].minutes - watch} title="Build, check, then the quiz" body={`Copy the prompts, fix your copy, run the check, then answer ${quiz?.questions.length} questions. Get ${quiz?.passMark} right to finish the day.`} />
            </div>
          </Scene>
        </section>

        <section id="hro-end" aria-labelledby="vco-after" className={clsx(WRAP, "grid grid-cols-1 gap-5 py-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:py-28")}>
          <Scene replay={false} className="hro-form">
            <h2 id="vco-after" className="m-0 text-[30px] leading-[1] tracking-[-0.04em] lg:text-[44px]">By Day {days[days.length - 1].number}</h2>
            <dl className="hro-fields">
              <div><dt>Name</dt><dd>{name || "You"}</dd></div>
              <div><dt>Level</dt><dd>Beginner</dd></div>
              <div><dt>Audio</dt><dd>Hinglish</dd></div>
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
            <p className="m-0 text-[36px] leading-[1] font-extrabold tracking-[-0.04em] text-balance lg:text-[52px]">Day 0 opens as soon as you pay.</p>
            <div className="flex flex-col items-start gap-4">
              <p className="m-0 max-w-[36ch] text-[16px] leading-[1.5]">It takes about {first.minutes} minutes: set up VibeKart, run the starting scan and save your score. Your progress is saved to your account.</p>
              {price()}
              <BuyButton signedIn={signedIn} inApp={inApp} campaign={campaign} className="hro-enroll-paper" />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
