"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon, type IconName } from "@/components/course-app/icons";
import type { HrUser } from "./HrApp";

export interface Signed { name: string; date: string }

const key = (course: string, email: string) => `${course}-commitment:${email}`;

function parse(raw: string): Signed | null {
  try {
    const v = JSON.parse(raw || "null");
    return v && typeof v.name === "string" && typeof v.date === "string" ? v : null;
  } catch {
    return null;
  }
}

const noSubscribe = () => () => {};

/**
 * The promises this learner signed for this course on this device: undefined until the
 * browser has been read (on the server, and during hydration), then the
 * promises or null.
 */
export function useStoredCommitment(course: string, email: string): Signed | null | undefined {
  const raw = useSyncExternalStore(
    noSubscribe,
    () => { try { return localStorage.getItem(key(course, email)) ?? ""; } catch { return ""; } },
    () => null,
  );
  return raw === null ? undefined : parse(raw);
}

const PLEDGES: { icon: IconName; title: string; body: string }[] = [
  { icon: "shield", title: "I’ll learn honestly", body: "No looking up answers. An honest score shows what to rewatch." },
  { icon: "flame", title: "I’ll do one day at a time", body: "One short day, every day. If I miss one, I can keep learning, but my streak resets." },
];

const HOLD_MS = 1200;

/** "Make two promises", when the first day is started: tick both, sign, and hold to commit. As System Design's, with a way back. `first` is how that day is shown ("Day 1", or "Day 0" in a course counted from 0). */
export function Commitment({ course, user, onSigned, onBack, first = "Day 1" }: { course: string; user: HrUser; onSigned: (s: Signed) => void; onBack: () => void; first?: string }) {
  const [pledge, setPledge] = useState([false, false]);
  const [name, setName] = useState(user.name ?? "");
  const [holding, setHolding] = useState(false);
  const [tapped, setTapped] = useState(0);
  const [done, setDone] = useState<Signed | null>(null);
  const timer = useRef(0);
  const pressed = useRef(false);
  const can = pledge.every(Boolean) && name.trim().length > 1;

  const down = () => {
    if (!can || done) return;
    window.clearTimeout(timer.current);
    pressed.current = true;
    setHolding(true);
    timer.current = window.setTimeout(() => {
      pressed.current = false;
      setHolding(false);
      const s = { name: name.trim(), date: new Date().toLocaleDateString("en-CA") };
      try { localStorage.setItem(key(course, user.email), JSON.stringify(s)); } catch {}
      setDone(s);
    }, HOLD_MS);
  };
  // Let go too soon and the button shakes, and the hint spells out the hold.
  const up = () => {
    window.clearTimeout(timer.current);
    setHolding(false);
    if (pressed.current) { pressed.current = false; setTapped((n) => n + 1); }
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // Opened by a button, so it takes the keyboard, and Escape goes back while nothing is signed.
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => { dialog.current?.focus(); }, []);
  const signedOn = done ? new Date(`${done.date}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";

  return (
    <div ref={dialog} tabIndex={-1} onKeyDown={(e) => { if (e.key === "Escape" && !done) onBack(); }} className="sd-a-screen fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-sd-bg px-5 pt-[max(16px,env(safe-area-inset-top))] pb-7 outline-none lg:items-center lg:justify-center lg:p-10" role="dialog" aria-modal="true" aria-label="Make a commitment">
      <div className="flex w-full flex-1 flex-col gap-4 lg:max-w-[560px] lg:flex-none">
        {!done ? (
          <>
            <button type="button" onClick={onBack} className="sd-btn -ml-2 min-h-11 self-start pl-1"><Icon name="chevL" />Back to the course</button>
            <span className="sd-kicker mt-2 text-sd-accent-700">Before you start</span>
            <h1 className="m-0 mb-1 text-[34px] leading-[.98] tracking-[-0.04em] text-balance lg:text-[52px]">Make two promises.</h1>
            <div className="flex flex-col gap-2.5" role="group" aria-label="Promises">
              {PLEDGES.map((pl, i) => {
                const on = pledge[i];
                return (
                  <button
                    key={pl.title}
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => setPledge((p) => p.map((x, k) => (k === i ? !x : x)))}
                    className={clsx("sd-a-in grid cursor-pointer grid-cols-[28px_1fr] items-start gap-3 rounded-xl border-2 p-3.5 text-left transition-colors duration-200", on ? "border-sd-accent bg-sd-accent-100" : "border-sd-divider")}
                    style={{ animationDuration: ".45s", animationDelay: `${120 + i * 90}ms` }}
                  >
                    <span className={clsx("flex size-[26px] items-center justify-center rounded-[7px] border-2 text-sd-bg transition-colors duration-200", on ? "border-sd-accent bg-sd-accent" : "border-sd-n-400")}>{on && <Icon name="check" size={14} stroke={3.5} />}</span>
                    <span className="flex flex-col gap-[3px]">
                      <span className="flex items-center gap-1.5 text-base font-extrabold"><span className="flex text-sd-accent"><Icon name={pl.icon} size={18} /></span>{pl.title}</span>
                      <span className="text-[13px] leading-[1.45] text-sd-n-700">{pl.body}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-bold">Sign</span>
              <input className="sd-input min-h-12 text-lg font-bold" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" autoComplete="name" />
            </label>
            <div className="mt-auto flex flex-col gap-2 lg:mt-2">
              <button
                type="button"
                disabled={!can}
                onPointerDown={down}
                onPointerUp={up}
                onPointerLeave={up}
                onPointerCancel={up}
                onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); down(); } }}
                onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") up(); }}
                onContextMenu={(e) => e.preventDefault()}
                className={clsx("sd-btn sd-btn-primary sd-btn-block relative h-14 touch-none overflow-hidden text-base select-none", tapped > 0 && (tapped % 2 ? "sd-a-shake" : "sd-a-shake-b"))}
              >
                <span className={clsx("absolute inset-y-0 left-0 bg-sd-accent-900", holding ? "w-full transition-[width] duration-[1200ms] ease-linear" : "w-0 transition-[width] duration-200 ease-out")} />
                <span className="relative flex items-center gap-2"><Icon name="check" />{holding ? "Keep holding…" : "Hold to commit"}</span>
              </button>
              <span className="text-xs text-sd-n-700">{can ? "Hold for a second." : "Tick both and sign."}</span>
            </div>
          </>
        ) : (
          <>
            <span className="sd-a-pop flex size-16 items-center justify-center rounded-full bg-sd-accent text-sd-bg"><Icon name="check" size={30} stroke={3} /></span>
            <h1 className="m-0 text-[34px] leading-[.98] tracking-[-0.04em] text-balance lg:text-[52px]">You’re committed, {done.name.split(" ")[0]}.</h1>
            <p className="m-0 text-[15px] text-sd-n-800">Your streak starts with today’s day.</p>
            <div className="flex flex-col gap-0.5 rounded-xl border-2 border-dashed border-sd-divider px-4 py-3">
              <span className="text-lg font-extrabold italic">{done.name}</span>
              <span className="text-xs text-sd-n-700">Signed {signedOn}</span>
            </div>
            <button type="button" onClick={() => onSigned(done)} className="sd-btn sd-btn-primary sd-btn-block mt-auto h-14 justify-between text-base lg:mt-2">
              Start {first} <Icon name="arrowR" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
