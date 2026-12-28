"use client";

import "@/components/course-app/course-app.css";
import clsx from "clsx";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { saveCourseProgress } from "@/app/(learn)/learn/courses/actions";
import { Icon, type IconName } from "@/components/course-app/icons";
import { KlymbLogo } from "@/components/layout/KlymbLogo";
import type { Course, ModuleAssessment } from "@/data/courses/types";
import { Commitment, useStoredCommitment, type Signed } from "./Commitment";
import { assessmentOf, dayRows, groupNo, needsPromises, quizOf, streak, type PlayerTab, type Progress, type Screen, type Tab } from "./model";
import { Home } from "./screens/Home";
import { Player } from "./screens/Player";
import { ProgressScreen } from "./screens/Progress";
import { ExamIntro, QuizQuestion, Results, type QuizBlock, type QuizRun } from "./screens/Quiz";

export interface HrUser { email: string; name: string | null }

/** The module assessment being taken: its questions, and the module it closes. */
export interface Exam { slug: string; label: number; group: string; quiz: ModuleAssessment }

const TABS: [Tab, string, IconName][] = [["home", "Course", "layers"], ["progress", "Progress", "chart"]];

/** Everything a screen needs: the state and a way to move between screens. */
export interface App {
  course: Course;
  user: HrUser;
  timeZone: string;
  progress: Progress;
  doneAt: Record<string, string>;
  rows: ReturnType<typeof dayRows>;
  streak: ReturnType<typeof streak>;
  cur: number;
  ptab: PlayerTab;
  run: QuizRun | null;
  signed: Signed | null;
  go: (screen: Screen, patch?: { cur?: number; ptab?: PlayerTab }) => void;
  setPtab: (t: PlayerTab) => void;
  /** The quiz's opening card is on screen, in place of the day's video. */
  asking: boolean;
  /** The module assessment open now, in place of a day's quiz. */
  exam: Exam | null;
  openExam: (slug: string) => void;
  openQuiz: () => void;
  startQuiz: () => void;
  answer: (i: number) => void;
  next: () => void;
  prev: () => void;
}

/**
 * A daily video course (AI for HR Practitioners, AI for Project Managers) in the
 * System Design course app's look: the same
 * sidebar and tab bar, home card, player with a side panel, one question at a
 * time and the promises when Day 1 is started. Its own code, on the System Design app's
 * styles, so that course is never touched. Under 1024px it is the mobile app.
 */
export function HrApp({ course, user, initial, initialDoneAt, timeZone }: { course: Course; user: HrUser; initial: Progress; initialDoneAt: Record<string, string>; timeZone: string }) {
  const [screen, setScreen] = useState<Screen>("home");
  const [tab, setTab] = useState<Tab>("home");
  const [cur, setCur] = useState(0);
  const [ptab, setPtab] = useState<PlayerTab>("lessons");
  const [progress, setProgress] = useState(initial);
  const [doneAt, setDoneAt] = useState(initialDoneAt);
  const [run, setRun] = useState<QuizRun | null>(null);
  const [asking, setAsking] = useState(false);
  const [exam, setExam] = useState<Exam | null>(null);
  const [signedNow, setSigned] = useState<Signed | null>(null);
  // The day being started while the promises are on screen.
  const [starting, setStarting] = useState<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  // The promises are kept on this device, as System Design keeps them.
  const stored = useStoredCommitment(course.slug, user.email);
  const ready = stored !== undefined;
  const signed = signedNow ?? stored ?? null;

  // One screen tall, scrolling inside, as System Design's app does.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("sd-locked");
    return () => root.classList.remove("sd-locked");
  }, []);

  useEffect(() => {
    const el = scroller.current;
    el?.scrollTo({ top: 0 });
    el?.style.setProperty("--sy", "0");
  }, [screen, cur, run?.idx, asking]);

  const rows = useMemo(() => dayRows(course, progress, doneAt, timeZone), [course, progress, doneAt, timeZone]);
  const st = useMemo(() => streak(doneAt, timeZone), [doneAt, timeZone]);

  const show: App["go"] = (to, patch) => {
    if (patch?.cur !== undefined) setCur(patch.cur);
    if (patch?.ptab) setPtab(patch.ptab);
    if (to === "home" || to === "progress") setTab(to);
    setAsking(false);
    setExam(null);
    setScreen(to);
  };
  // Starting the first day asks for the promises; signing them opens it.
  const go: App["go"] = (to, patch) => {
    if (to === "player" && needsPromises(!!signed, progress)) return setStarting(patch?.cur ?? cur);
    show(to, patch);
  };

  const mod = course.modules[cur];
  // A module assessment asks its questions as a day's quiz does.
  const quiz: QuizBlock | null = exam ? { type: "quiz", questions: exam.quiz.questions, passMark: exam.quiz.passMark } : mod ? quizOf(mod) : null;
  // Where the score is kept: the assessment's own slug, or the day's.
  const slug = exam?.slug ?? mod?.slug;

  const app: App = {
    course, user, timeZone, progress, doneAt, rows, streak: st, cur, ptab, run, signed, go, setPtab, asking, exam,
    openExam: (s) => {
      const a = assessmentOf(course, s);
      if (!a) return;
      setExam({ slug: s, label: groupNo(course, a.n), group: a.group.title, quiz: a.quiz });
      setAsking(false);
      setScreen("exam");
    },
    openQuiz: () => setAsking(true),
    startQuiz: () => {
      if (!quiz) return;
      setRun({ idx: 0, answers: quiz.questions.map(() => null), stage: "q" });
      setScreen("quiz");
    },
    answer: (i) => setRun((r) => (r ? { ...r, answers: r.answers.map((a, k) => (k === r.idx ? i : a)) } : r)),
    next: () => {
      if (!run || !quiz || !slug) return;
      if (run.idx < quiz.questions.length - 1) return setRun({ ...run, idx: run.idx + 1 });
      const score = run.answers.filter((a, i) => a === quiz.questions[i].answer).length;
      const total = quiz.questions.length;
      const passed = score >= (quiz.passMark ?? total);
      setRun({ ...run, stage: "done", score });
      setProgress((p) => {
        const prev = p.quiz[slug];
        const q = prev && prev.score >= score ? p.quiz : { ...p.quiz, [slug]: { score, total } };
        return { done: passed && !p.done.includes(slug) ? [...p.done, slug] : p.done, quiz: q };
      });
      // A pass is a day of learning for the streak; an assessment opens no day (the pace reads days only).
      if (passed && !doneAt[slug]) setDoneAt((d) => ({ ...d, [slug]: new Date().toISOString() }));
      // The server grades the pace and keeps the best score; a pass completes the day (or the assessment) there too.
      void saveCourseProgress(course.slug, slug, { quiz: { score, total } }).catch(() => {});
      setScreen("results");
    },
    prev: () => setRun((r) => (r && r.idx > 0 ? { ...r, idx: r.idx - 1 } : r)),
  };

  if (!ready) return <div className="sd-app h-dvh" />;

  const showTabs = screen === "home" || screen === "progress";

  return (
    <div className="sd-app relative flex h-dvh flex-col overflow-hidden lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <Sidebar app={app} tab={tab} />
      {showTabs && <MobileBar app={app} />}
      <div ref={scroller} onScroll={(e) => e.currentTarget.style.setProperty("--sy", String(Math.round(e.currentTarget.scrollTop)))} className={clsx("flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-y-contain lg:h-dvh lg:px-10 lg:pt-7 lg:pb-10", showTabs ? "pt-3" : "pt-[max(8px,env(safe-area-inset-top))]")}>
        <main className="flex flex-1 flex-col">
          {screen === "home" && <Home app={app} />}
          {screen === "progress" && <ProgressScreen app={app} />}
          {screen === "player" && mod && <Player app={app} mod={mod} />}
          {screen === "exam" && exam && <ExamIntro app={app} exam={exam} />}
          {screen === "quiz" && (exam || mod) && quiz && run && <QuizQuestion key={run.idx} app={app} mod={exam ? null : mod} quiz={quiz} run={run} />}
          {screen === "results" && (exam || mod) && quiz && run && <Results app={app} mod={exam ? null : mod} quiz={quiz} run={run} />}
        </main>
      </div>
      {showTabs && <TabBar tab={tab} go={go} />}
      {starting !== null && (
        <Commitment
          course={course.slug}
          user={user}
          first={`${course.unit ?? "Day"} ${rows[0]?.day ?? 1}`}
          onBack={() => setStarting(null)}
          onSigned={(sg) => { setSigned(sg); setStarting(null); show("player", { cur: starting, ptab: "lessons" }); }}
        />
      )}
    </div>
  );
}

function Sidebar({ app, tab }: { app: App; tab: Tab }) {
  return (
    <aside className="hidden h-dvh flex-col gap-7 overflow-y-auto border-r-2 border-sd-divider py-6 lg:flex">
      <div className="flex flex-col gap-1 px-6">
        <KlymbLogo href="/dashboard" label="Klymb.ai dashboard" className="min-h-11 self-start" />
        <Link href="/dashboard" className="inline-flex min-h-11 items-center self-start text-sm font-bold text-sd-n-700 underline underline-offset-2 hover:text-sd-ink">← Dashboard</Link>
      </div>
      <div className="px-6">
        <div className="text-[11px] font-semibold tracking-[0.1em] text-sd-accent-700 uppercase">Course</div>
        <div className="text-[17px] font-extrabold">{app.course.title}</div>
      </div>
      <nav aria-label="Course" className="flex flex-col border-t-2 border-sd-divider">
        {TABS.map(([k, label, icon]) => {
          const on = tab === k;
          return (
            <button
              key={k}
              type="button"
              aria-current={on ? "page" : undefined}
              onClick={() => app.go(k)}
              className={clsx("flex cursor-pointer items-center gap-3 border-b border-l-[3px] border-b-sd-divider py-[13px] pr-[21px] pl-[21px] text-left text-[15px] font-extrabold hover:bg-sd-accent-100", on ? "border-l-sd-accent text-sd-accent" : "border-l-transparent")}
            >
              <Icon name={icon} />{label}
            </button>
          );
        })}
      </nav>
      <button type="button" onClick={() => app.go("progress")} className="mx-6 mt-auto flex cursor-pointer flex-col gap-0.5 rounded-xl bg-sd-accent p-3.5 text-left text-sd-bg hover:bg-sd-accent-600">
        <span className="flex items-start justify-between"><span className="text-[44px] leading-[0.9] font-extrabold tracking-[-0.04em]">{app.streak.current}</span><Icon name="flame" /></span>
        <span className="mt-1.5 text-sm font-extrabold">{app.streak.current ? "day streak" : "Start your streak today"}</span>
      </button>
    </aside>
  );
}

/** Phones: the way back to the dashboard, and the streak. */
function MobileBar({ app }: { app: App }) {
  const n = app.streak.current;
  return (
    <div className="flex flex-none items-center justify-between gap-2 border-b border-sd-divider bg-sd-bg px-2 pt-[max(4px,env(safe-area-inset-top))] pb-1 lg:hidden">
      <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-1 rounded-lg pr-3 pl-1.5 text-sm font-extrabold hover:bg-sd-accent-100">
        <Icon name="chevL" size={20} />Dashboard
      </Link>
      <button type="button" onClick={() => app.go("progress")} aria-label={`Streak: ${n} ${n === 1 ? "day" : "days"}`} className="flex h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-sd-divider px-2.5 text-[13px] font-extrabold hover:bg-sd-accent-100">
        <span className="flex text-sd-accent"><Icon name="flame" size={16} /></span>{n}
      </button>
    </div>
  );
}

function TabBar({ tab, go }: { tab: Tab; go: App["go"] }) {
  return (
    <nav aria-label="Course" className="grid flex-none grid-cols-2 border-t-2 border-sd-divider bg-sd-bg pb-[env(safe-area-inset-bottom)] lg:hidden">
      {TABS.map(([k, label, icon]) => (
        <button
          key={k}
          type="button"
          aria-current={tab === k ? "page" : undefined}
          onClick={() => go(k)}
          className={clsx("flex min-w-0 cursor-pointer flex-col items-start gap-1 px-3 pt-3 pb-1.5 text-xs font-extrabold hover:bg-sd-accent-100", tab === k && "text-sd-accent")}
        >
          <Icon name={icon} size={22} /><span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
