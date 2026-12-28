"use client";

import "./feedback.css";
import clsx from "clsx";
import {
  ArrowRight, BookOpen, Bot, Check, ChevronDown, ChevronLeft, CircleHelp, Database, Globe, Layers, MessagesSquare, PencilRuler, Play, Server, Smartphone, Split, Star, Zap, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ADVANCED_LANGUAGE, ADVANCED_LESSON_COUNT, ADVANCED_MODULES, ADVANCED_TITLE } from "@/data/system-design/advanced";
import { ADVANCED, HELPED, HELPED_MAX, IMPROVE, LEVELS, NOTE_MAX, RATINGS, type CourseFeedback, type Helped } from "@/lib/sd-course-feedback";

type Answers = Omit<CourseFeedback, "rating" | "advanced" | "improveNote" | "words"> & { rating: number | null; advanced: CourseFeedback["advanced"] | null; improveNote: string; words: string };

const BLANK: Answers = { rating: null, level: null, skillBefore: null, skillNow: null, helped: [], improve: [], improveNote: "", words: "", mayShare: false, advanced: null };
const colour = (c: string) => ({ "--c": `var(--fb-${c})` }) as CSSProperties;
const COLOURS = ["blue", "green", "violet", "orange"];

/** Each answer moves the learner's feedback one box further through the system they studied. */
const STOPS: { name: string; icon: LucideIcon; note: ReactNode }[] = [
  { name: "Your phone", icon: Smartphone, note: <>Your feedback is a <b>request</b>. Every answer moves it one step ahead.</> },
  { name: "DNS", icon: Globe, note: <><b>DNS</b> found our address, so your request knows where to go.</> },
  { name: "Load balancer", icon: Split, note: <>The <b>load balancer</b> is sending you to a free server.</> },
  { name: "Server", icon: Server, note: <>The <b>server</b> is reading your answers now.</> },
  { name: "Cache", icon: Zap, note: <>The <b>cache</b> keeps the most used answers close.</> },
  { name: "Queue", icon: Layers, note: <>Your words can wait in the <b>queue</b>. Take your time.</> },
  { name: "Database", icon: Database, note: <>Last step. The <b>database</b> is ready to save your feedback.</> },
];

const HELPED_ICON: Record<Helped, LucideIcon> = { videos: Play, stories: BookOpen, questions: CircleHelp, drawing: PencilRuler, interview: MessagesSquare, ai: Bot };

/** The request on its way: seven boxes on a wire, with the packet at the current one. */
function Path({ step }: { step: number }) {
  const at = `${(step / (STOPS.length - 1)) * 100}%`;
  return (
    <div aria-hidden="true" className="relative mx-5 h-11">
      <div className="absolute top-5 right-0 left-0 h-1 rounded-full bg-(--fb-line)" />
      <div className="fb-wire absolute top-5 left-0 h-1 rounded-full bg-(--fb-green)" style={{ width: at }} />
      {STOPS.map(({ name, icon: I }, i) => (
        <span key={name} style={{ left: `${(i / (STOPS.length - 1)) * 100}%`, ...colour(i < step ? "green" : i === step ? "blue" : "line") }} className="fb-box absolute top-0 grid size-10 -translate-x-1/2 place-items-center">
          {i < step ? <Check size={18} strokeWidth={3.5} className="text-(--fb-green)" /> : <I size={18} strokeWidth={2.4} className={i === step ? "text-(--fb-blue)" : "text-(--fb-dim)"} />}
        </span>
      ))}
      <span className="fb-packet absolute -top-1 size-3.5 -translate-x-1/2 rounded-full border-2 border-white bg-(--fb-orange)" style={{ left: at }} />
    </div>
  );
}

/** Five boxes from "Not at all" to "Very confident". */
function Confidence({ label, value, onPick, c }: { label: string; value: number | null; onPick: (n: number) => void; c: string }) {
  return (
    <div role="group" aria-label={`${label}, from 1, not confident, to 5, very confident`} className="flex flex-col gap-2">
      <span className="text-lg font-extrabold">{label}</span>
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" aria-pressed={value === n} onClick={() => onPick(n)} style={colour(value !== null && n <= value ? c : "line")} className={clsx("fb-box h-14 text-xl font-extrabold", value !== null && n <= value && "bg-[color-mix(in_srgb,var(--c)_14%,#fff)]")}>{n}</button>
        ))}
      </div>
      <span className="flex justify-between text-sm font-semibold text-(--fb-dim)"><span>Not confident</span><span>Very confident</span></span>
    </div>
  );
}

function Many<T extends string>({ options, value, onToggle, icons, full }: { options: readonly { id: T; label: string }[]; value: T[]; onToggle: (id: T) => void; icons?: Record<T, LucideIcon>; full?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {options.map((o, i) => {
        const on = value.includes(o.id);
        const I: LucideIcon | undefined = icons?.[o.id];
        return (
          <button key={o.id} type="button" aria-pressed={on} disabled={full && !on} onClick={() => onToggle(o.id)} style={colour(COLOURS[i % COLOURS.length])} className={clsx("fb-box flex min-h-16 items-center gap-2.5 px-3 py-2.5 text-left text-base leading-tight font-bold disabled:opacity-50", icons && "sm:min-h-20")}>
            <span className="flex-none text-(--c)">{on ? <Check size={22} strokeWidth={3.5} /> : I ? <I size={22} strokeWidth={2.4} /> : <span className="block size-5 rounded border-2 border-current" />}</span>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** The advanced course: what it is, module by module, and whether they want it. */
function Advanced({ value, onPick }: { value: Answers["advanced"]; onPick: (v: CourseFeedback["advanced"]) => void }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 text-base leading-normal">After the 21 days, it goes deeper: the design problems asked in senior interviews, and how large AI systems are built.</p>
      <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 text-center">
        {[[String(ADVANCED_MODULES.length), "modules", "violet"], [String(ADVANCED_LESSON_COUNT), "videos", "blue"], ["7¾", "hours", "green"]].map(([n, what, c]) => (
          <li key={what} style={colour(c)} className="fb-box px-1 py-2.5"><span className="block text-2xl leading-tight font-extrabold text-(--c)">{n}</span><span className="text-sm font-semibold">{what}</span></li>
        ))}
      </ul>
      <div className="fb-box overflow-hidden [--c:var(--fb-line)]">
        <p className="m-0 border-b-2 border-(--fb-line) px-4 py-3 text-base font-extrabold">Tap a module to see its lessons</p>
        {ADVANCED_MODULES.map((m, i) => (
          <details key={m.title} name="advanced-module" className="group border-b border-(--fb-line) last:border-0">
            <summary className="flex min-h-13 cursor-pointer list-none items-center gap-3 px-4 py-2.5 [&::-webkit-details-marker]:hidden">
              <span className="grid size-7 flex-none place-items-center rounded-full bg-(--fb-ink) text-sm font-extrabold text-white">{i + 1}</span>
              <span className="min-w-0 flex-1 text-base leading-tight font-bold">{m.title}</span>
              <span className="flex-none text-sm text-(--fb-dim)">{m.lessons.length}<span className="sr-only"> {m.lessons.length === 1 ? "lesson" : "lessons"}</span></span>
              <ChevronDown size={18} aria-hidden="true" className="flex-none transition-transform group-open:rotate-180" />
            </summary>
            <ul className="m-0 flex list-disc flex-col gap-1.5 pt-1 pr-4 pb-4 pl-15 text-base leading-snug">{m.lessons.map((l) => <li key={l}>{l}</li>)}</ul>
          </details>
        ))}
      </div>
      <p className="m-0 text-sm leading-normal text-(--fb-dim)">Launching soon. {ADVANCED_LANGUAGE} Your answer only tells us if you are interested. It does not enrol you.</p>
      <div role="group" aria-label={`Do you want the ${ADVANCED_TITLE} course?`} className="grid gap-3 sm:grid-cols-3">
        {ADVANCED.map((o, i) => (
          <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onPick(o.id)} style={colour(["green", "blue", "dim"][i])} className="fb-box flex min-h-14 items-center justify-center gap-2 px-3 text-base font-extrabold">{value === o.id && <Check size={20} strokeWidth={3.5} className="text-(--c)" />}{o.label}</button>
        ))}
      </div>
    </div>
  );
}

export function FeedbackForm({ email, name, days, courseOpen, saved }: { email: string; name: string | null; days: number; courseOpen: boolean; saved: CourseFeedback | null }) {
  const [a, setA] = useState<Answers>(saved ? { ...saved, improveNote: saved.improveNote ?? "", words: saved.words ?? "" } : BLANK);
  const [step, setStep] = useState(0);
  const [screen, setScreen] = useState<"start" | "ask" | "done">(saved ? "done" : "start");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const moved = useRef(false);
  const set = (patch: Partial<Answers>) => setA((p) => ({ ...p, ...patch }));

  // A new question starts at its top, and a screen reader hears its heading.
  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [step, screen]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const go = (to: number) => { window.clearTimeout(timer.current); moved.current = true; setErr(""); setScreen("ask"); setStep(to); };
  const toStart = () => { window.clearTimeout(timer.current); moved.current = true; setScreen("start"); };
  /** One-tap questions move on by themselves, after a moment to see the choice. */
  const pick = (patch: Partial<Answers>) => { set(patch); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => go(step + 1), 450); };
  const toggle = <T extends string>(list: T[], id: T) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const send = async () => {
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/sd/course-feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...a, email }) });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error);
      moved.current = true;
      setScreen("done");
    } catch (e) {
      setErr((e instanceof Error && !(e instanceof TypeError) && e.message) || "We couldn't send it. Check your internet and try again. Your answers are still here.");
    } finally {
      setBusy(false);
    }
  };

  const shell = (children: ReactNode) => (
    <main className="fb pr-4 pl-9 sm:px-10">
      <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-6 py-6 sm:py-10">
        <p className="m-0 text-sm font-extrabold text-(--fb-dim)">Klymb.ai · System Design</p>
        {children}
      </div>
    </main>
  );

  if (screen === "start") return shell(
    <div className="flex flex-1 flex-col justify-center gap-7 pb-10">
      <h1 className="m-0 text-4xl sm:text-5xl">{name ? `${name}, help` : "Help"} us make this course better.</h1>
      <p className="m-0 text-lg leading-normal">
        {days >= 21 ? "You passed all 21 days. " : days > 0 ? `You have passed ${days} of 21 days. ` : ""}Answer seven quick questions. It takes about two minutes, and most answers are one tap.
      </p>
      <Path step={0} />
      <p className="fb-caption m-0 px-4 py-3 text-center text-base leading-snug font-semibold sm:text-lg">Your feedback is a <b>request</b>. Take it from your phone to the database.</p>
      <button type="button" onClick={() => go(0)} className="fb-main flex min-h-14 items-center justify-center gap-2 px-6 text-lg">Start<ArrowRight size={20} strokeWidth={3} aria-hidden="true" /></button>
    </div>,
  );

  if (screen === "done") return shell(
    <div className="fb-in flex flex-1 flex-col justify-center gap-6 pb-10">
      <div className="fb-box flex flex-col gap-3 p-6 [--c:var(--fb-green)]">
        <span className="flex items-center gap-2 text-base font-extrabold text-(--fb-green)"><Check size={22} strokeWidth={3.5} aria-hidden="true" />200 OK · Saved</span>
        <h1 ref={heading} tabIndex={-1} className="m-0 text-3xl outline-none sm:text-4xl">Thank you{name ? `, ${name}` : ""}. Your feedback has reached us.</h1>
        <p className="m-0 text-base leading-normal">
          {a.advanced === "yes" ? `We have noted that you want ${ADVANCED_TITLE}.` : a.advanced === "later" ? `We have noted that you may want ${ADVANCED_TITLE} later.` : "We will use it to make the course better."}
        </p>
      </div>
      {/* After a completion refund the course is closed to them, so there is nothing to open. */}
      {courseOpen && <Link href="/learn/system-design" className="fb-main flex min-h-14 items-center justify-center gap-2 px-6 text-lg no-underline">{days >= 21 ? "Open the course" : "Continue the course"}<ArrowRight size={20} strokeWidth={3} aria-hidden="true" /></Link>}
      <button type="button" onClick={() => go(0)} className="min-h-11 border-0 bg-transparent text-base font-bold underline underline-offset-4">Change my answers</button>
    </div>,
  );

  const last = step === STOPS.length - 1;
  const questions: { title: string; help?: string; body: ReactNode; answered: boolean; required?: boolean }[] = [
    {
      title: "How is the course for you?", required: true, answered: a.rating !== null,
      body: (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {RATINGS.map((word, i) => {
              const on = a.rating !== null && i < a.rating;
              return (
                <button key={word} type="button" aria-label={`${i + 1} out of 5, ${word}`} aria-pressed={a.rating === i + 1} onClick={() => pick({ rating: i + 1 })} style={colour(on ? "orange" : "line")} className="fb-box grid h-18 place-items-center sm:h-24">
                  <Star strokeWidth={2.2} className={clsx("size-8 sm:size-11", on ? "fill-[#f5a524] text-(--fb-orange)" : "text-(--fb-dim)")} />
                </button>
              );
            })}
          </div>
          <span aria-live="polite" className="flex min-h-7 justify-between text-base font-bold text-(--fb-dim)">{a.rating ? <span className="mx-auto text-xl text-(--fb-orange)">{RATINGS[a.rating - 1]}</span> : <><span>Poor</span><span>Excellent</span></>}</span>
        </div>
      ),
    },
    {
      title: "How is the level of the lessons?", answered: a.level !== null,
      body: (
        <div className="grid gap-3 sm:grid-cols-3">
          {LEVELS.map((l, i) => (
            <button key={l.id} type="button" aria-pressed={a.level === l.id} onClick={() => pick({ level: l.id })} style={colour(["blue", "green", "red"][i])} className="fb-box flex min-h-18 items-center gap-4 px-5 text-lg font-extrabold sm:min-h-36 sm:flex-col sm:justify-center">
              <span aria-hidden="true" className="flex h-9 items-end gap-1">{[0, 1, 2].map((b) => <span key={b} className="w-2.5 rounded-sm" style={{ height: 14 + b * 10, background: b <= i ? "var(--c)" : "var(--fb-line)" }} />)}</span>
              {l.label}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "How confident are you at explaining a system design?", help: "Think of an interview, or a discussion with your team.", answered: a.skillBefore !== null || a.skillNow !== null,
      body: (
        <div className="flex flex-col gap-7">
          <Confidence label="Before this course" value={a.skillBefore} onPick={(n) => set({ skillBefore: n })} c="orange" />
          <Confidence label="Now" value={a.skillNow} onPick={(n) => set({ skillNow: n })} c="green" />
        </div>
      ),
    },
    {
      title: "What helped you the most?", help: `Pick up to ${HELPED_MAX}.`, answered: a.helped.length > 0,
      body: <Many options={HELPED} value={a.helped} onToggle={(id) => setA((p) => { const helped = toggle(p.helped, id); return helped.length > HELPED_MAX ? p : { ...p, helped }; })} icons={HELPED_ICON} full={a.helped.length >= HELPED_MAX} />,
    },
    {
      title: "What should we improve?", help: "Pick as many as you like.", answered: a.improve.length > 0 || !!a.improveNote.trim(),
      body: (
        <div className="flex flex-col gap-4">
          <Many options={IMPROVE} value={a.improve} onToggle={(id) => setA((p) => ({ ...p, improve: id === "nothing" ? (p.improve.includes(id) ? [] : [id]) : toggle(p.improve.filter((x) => x !== "nothing"), id) }))} />
          <label className="flex flex-col gap-2 text-base font-bold">Tell us more, in English or Hinglish (optional)
            <textarea value={a.improveNote} maxLength={NOTE_MAX} rows={3} onChange={(e) => set({ improveNote: e.target.value })} placeholder="For example: Day 7 went too fast" className="fb-field font-normal" />
          </label>
        </div>
      ),
    },
    {
      title: "What would you tell a friend about this course?", help: "One or two lines are enough. You can skip this.", answered: !!a.words.trim(),
      body: (
        <div className="flex flex-col gap-4">
          <textarea aria-label="What would you tell a friend about this course?" value={a.words} maxLength={NOTE_MAX} rows={5} onChange={(e) => set({ words: e.target.value })} placeholder="Write it the way you would say it" className="fb-field" />
          <label className="flex cursor-pointer items-start gap-3 text-base leading-snug font-semibold"><input type="checkbox" checked={a.mayShare} onChange={(e) => set({ mayShare: e.target.checked })} className="mt-0.5 size-5 flex-none accent-(--fb-green)" />Klymb may show these words publicly, with my first name.</label>
        </div>
      ),
    },
    {
      title: `Do you want to opt for the ${ADVANCED_TITLE} course?`, required: true, answered: a.advanced !== null,
      body: <Advanced value={a.advanced} onPick={(advanced) => set({ advanced })} />,
    },
  ];
  const q = questions[step];

  return shell(
    // Locked while sending, so what they see is what was saved.
    <fieldset disabled={busy} className="contents">
      <div className="flex flex-col gap-3">
        <Path step={step} />
        <p className="m-0 flex justify-between text-sm font-bold text-(--fb-dim)"><span>Question {step + 1} of {STOPS.length}</span><span>{STOPS[step].name}</span></p>
      </div>
      <section key={step} className="fb-in flex flex-1 flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h1 ref={heading} tabIndex={-1} className="m-0 text-[28px] outline-none sm:text-4xl">{q.title}</h1>
          {q.help && <p className="m-0 text-base text-(--fb-dim)">{q.help}</p>}
        </div>
        {q.body}
        {!last && <p className="fb-caption m-0 mt-auto px-4 py-3 text-center text-base leading-snug font-semibold">{STOPS[step].note}</p>}
      </section>
      {err && <p role="alert" className="fb-box m-0 px-4 py-3 text-base font-bold text-(--fb-red) [--c:var(--fb-red)]">{err}</p>}
      <div className="flex gap-3">
        <button type="button" onClick={() => (step ? go(step - 1) : toStart())} className="fb-box flex min-h-14 items-center gap-1 px-4 text-base font-extrabold [--c:var(--fb-line)]"><ChevronLeft size={20} strokeWidth={3} aria-hidden="true" />Back</button>
        {last
          ? <button type="button" onClick={send} disabled={busy || !q.answered} className="fb-main flex min-h-14 flex-1 items-center justify-center gap-2 px-4 text-lg">{busy ? "Sending…" : "Send my feedback"}</button>
          : <button type="button" onClick={() => go(step + 1)} disabled={q.required && !q.answered} className="fb-main flex min-h-14 flex-1 items-center justify-center gap-2 px-4 text-lg">{q.answered || q.required ? "Next" : "Skip"}<ArrowRight size={20} strokeWidth={3} aria-hidden="true" /></button>}
      </div>
    </fieldset>,
  );
}
