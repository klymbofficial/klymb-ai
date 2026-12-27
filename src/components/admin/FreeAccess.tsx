"use client";

import { useState, useTransition } from "react";
import { giveFreeAccess, takeBackFreeAccess } from "@/app/admin/free-access-actions";
import { FREE_COURSES, type FreeCourse, type FreeSeat } from "@/lib/free-access";

const COURSES = Object.entries(FREE_COURSES) as [FreeCourse, string][];
type Msg = { ok: boolean; message: string } | null;

function Note({ msg }: { msg: Msg }) {
  return msg && <p role={msg.ok ? "status" : "alert"} className={`text-xs font-semibold ${msg.ok ? "text-ink" : "text-error"}`}>{msg.message}</p>;
}

/** Give and take back, with a confirmation and one message for whichever ran last. */
function useFreeAccess() {
  const [msg, setMsg] = useState<Msg>(null);
  const [pending, start] = useTransition();
  const give = (email: string, course: FreeCourse, done?: () => void) => {
    if (!window.confirm(`Give ${email} ${FREE_COURSES[course]} for free? It opens straight away. No email is sent.`)) return;
    start(async () => {
      const r = await giveFreeAccess(email, course);
      setMsg(r);
      if (r.ok) done?.();
    });
  };
  const takeBack = (email: string, course: FreeCourse) => {
    if (!window.confirm(`Take ${FREE_COURSES[course]} back from ${email}? It closes for them straight away. Their progress is kept.`)) return;
    start(async () => setMsg(await takeBackFreeAccess(email, course)));
  };
  return { msg, pending, give, takeBack };
}

/** Gives any email a course for free, and lists everyone who has one. */
export function FreeAccessPanel({ seats }: { seats: FreeSeat[] }) {
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState<FreeCourse>(COURSES[0][0]);
  const { msg, pending, give, takeBack } = useFreeAccess();

  return (
    <details className="card mb-6 p-5">
      <summary className="cursor-pointer text-sm font-extrabold">Free course access <span className="font-normal text-muted">{seats.length}</span></summary>
      <p className="mt-2 max-w-2xl text-xs text-muted">
        Opens a course without payment. Use the Google account they sign in to klymb.ai with. Accepted interns also have this on their own card below.
      </p>
      <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); give(email.trim(), course, () => setEmail("")); }}>
        <label className="flex flex-[2_1_220px] flex-col gap-1 text-xs font-bold">
          Their Gmail
          <input required type="email" placeholder="name@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" spellCheck={false}
            className="border border-line/60 bg-white px-3 py-2 text-sm font-normal focus:border-ink focus:outline-none" />
        </label>
        <label className="flex flex-[1_1_200px] flex-col gap-1 text-xs font-bold">
          Course
          <select value={course} onChange={(e) => setCourse(e.target.value as FreeCourse)} className="border border-line/60 bg-white px-3 py-2 text-sm font-normal focus:border-ink focus:outline-none">
            {COURSES.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select>
        </label>
        <button type="submit" disabled={pending} className="bg-ink px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-paper disabled:opacity-50">Give free access</button>
      </form>
      <div className="mt-3"><Note msg={msg} /></div>
      {seats.length > 0 && (
        <ul className="mt-4 divide-y divide-line/20 border-t border-line/20">
          {seats.map((s) => (
            <li key={`${s.email}|${s.course}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 text-sm">
              <span className="min-w-0">
                {s.name && <span className="font-bold">{s.name} </span>}
                <span className="break-all">{s.email}</span>
                <span className="block text-xs text-muted">{FREE_COURSES[s.course]} · since {new Date(s.since).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}</span>
              </span>
              <button type="button" disabled={pending} onClick={() => takeBack(s.email, s.course)} className="border border-red-strong/40 px-2 py-1 text-[11px] font-bold text-red-deep hover:bg-red-tint disabled:opacity-50">Take back</button>
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}

/** On an accepted intern's card: the free courses they have, and a way to give another. */
export function InternFreeAccess({ email, seats }: { email: string; seats: FreeSeat[] }) {
  const left = COURSES.filter(([key]) => !seats.some((s) => s.course === key));
  const [picked, setPicked] = useState<FreeCourse>(COURSES[0][0]);
  // The one picked may just have been given.
  const course = left.some(([key]) => key === picked) ? picked : left[0]?.[0];
  const { msg, pending, give, takeBack } = useFreeAccess();

  return (
    <div className="mt-3 flex flex-col gap-1.5 border-t border-line/20 pt-2">
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Free courses</p>
      {seats.map((s) => (
        <p key={s.course} className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold">{FREE_COURSES[s.course]}</span>
          <button type="button" disabled={pending} onClick={() => takeBack(email, s.course)} className="border border-red-strong/40 px-2 py-1 text-[11px] font-bold text-red-deep hover:bg-red-tint disabled:opacity-50">Take back</button>
        </p>
      ))}
      {course && (
        <div className="flex flex-wrap gap-1.5">
          <select aria-label="Course to give for free" value={course} onChange={(e) => setPicked(e.target.value as FreeCourse)} className="w-full border border-line/50 bg-white px-1.5 py-1 text-xs">
            {left.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select>
          <button type="button" disabled={pending} onClick={() => give(email, course)} className="border border-emerald-700/40 px-2 py-1 text-[11px] font-bold text-emerald-900 hover:bg-emerald-50 disabled:opacity-50">Give free access</button>
        </div>
      )}
      <Note msg={msg} />
    </div>
  );
}
