"use client";

import clsx from "clsx";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Icon } from "@/components/course-app/icons";
import { DESK, type Owner } from "./content";
import { EnrollButton } from "./EnrollButton";

/** The result takes the focus when it replaces the cards. Outside the component, so it runs once. */
const focusOnce = (el: HTMLElement | null) => el?.focus({ preventScroll: true });

/** How far a card is dragged before letting go counts as an answer. */
const SWIPE = 84;

/**
 * The course's one rule, played before enrolling: five HR tasks, each sent
 * left to AI or right to a person. The answer is stamped on the card. Swipe
 * the card or use the two buttons.
 */
export function DeskGame() {
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<Owner[]>([]);
  const [drag, setDrag] = useState(0);
  const start = useRef<{ id: number; x: number } | null>(null);
  const next = useRef<HTMLButtonElement>(null);

  const task = DESK[idx];
  const pick = picks[idx];
  const finished = idx >= DESK.length;
  const right = picks.filter((p, i) => p === DESK[i].owner).length;

  const answer = (o: Owner) => {
    if (!task || pick) return;
    setPicks((p) => [...p, o]);
    // The two buttons are gone now: the keyboard carries on from "Next task".
    requestAnimationFrame(() => next.current?.focus({ preventScroll: true }));
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (pick || (e.pointerType === "mouse" && e.button !== 0)) return;
    start.current = { id: e.pointerId, x: e.clientX };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (start.current?.id === e.pointerId) setDrag(e.clientX - start.current.x);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (start.current?.id !== e.pointerId) return;
    const dx = e.clientX - start.current.x;
    start.current = null;
    setDrag(0);
    if (e.type === "pointerup" && Math.abs(dx) >= SWIPE) answer(dx < 0 ? "ai" : "person");
  };

  if (finished) {
    const pile = (o: Owner) => DESK.filter((t) => t.owner === o);
    return (
      <section aria-labelledby="hro-desk" className="hro-desk">
        <h2 id="hro-desk" className="m-0 text-[26px] leading-[1.05] tracking-[-0.03em] text-balance outline-none lg:text-[30px]" tabIndex={-1} ref={focusOnce}>
          You sorted {right} of {DESK.length} the way Day&nbsp;1 does.
        </h2>
        <div className="grid flex-1 grid-cols-2 gap-3">
          {(["ai", "person"] as const).map((o) => (
            <div key={o} className={clsx("hro-tray sd-a-in", o === "ai" ? "hro-ai" : "hro-person")}>
              <span className="text-[15px] font-extrabold">{o === "ai" ? "AI helps with" : "You decide"}</span>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {pile(o).map((t) => <li key={t.text} className="rounded-md bg-white px-2.5 py-2 text-[13px] leading-[1.3] text-sd-ink">{t.text}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <p className="m-0 text-[14px] text-sd-n-800">Day 1 gives you a four-step check, so you can do this with any task in your own work.</p>
        <div className="flex flex-wrap items-center gap-3">
          <EnrollButton className="hro-enroll-red" />
          <button type="button" className="sd-btn min-h-11 underline underline-offset-4" onClick={() => { setIdx(0); setPicks([]); }}>Play again</button>
        </div>
      </section>
    );
  }

  const correct = pick === task.owner;
  const lean = Math.max(-1, Math.min(1, drag / SWIPE));
  return (
    <section aria-labelledby="hro-desk" className="hro-desk">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="hro-desk" className="m-0 text-[20px] leading-[1.15] tracking-[-0.02em] lg:text-[22px]">Five tasks land on your desk. Who should do each one?</h2>
        <span className="flex-none text-[13px] font-bold tabular-nums text-sd-n-700">{idx + 1} of {DESK.length}</span>
      </div>

      <div className="hro-stack">
        {DESK.slice(idx + 1, idx + 3).map((t, i) => <span key={t.text} aria-hidden="true" className="hro-card hro-card-under" style={{ "--n": i + 1 } as CSSProperties} />).reverse()}
        <div
          key={idx}
          className={clsx("hro-card hro-card-top", drag !== 0 && "is-dragged", pick && "is-answered")}
          style={{ "--dx": `${drag}px`, "--lean": lean } as CSSProperties}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          <span className="hro-clip" aria-hidden="true" />
          <p className="m-0 text-[26px] leading-[1.08] font-extrabold tracking-[-0.03em] text-balance lg:text-[30px]">{task.text}</p>
          {pick ? (
            <span className={clsx("hro-stamp hro-stamp-in self-end", task.owner === "ai" ? "hro-stamp-ai" : "hro-stamp-person")}>{task.stamp}</span>
          ) : (
            <span aria-hidden="true" className="flex justify-between text-[13px] font-bold text-sd-n-600">
              <span className="hro-hint-ai">← AI</span><span className="hro-hint-person">Person →</span>
            </span>
          )}
        </div>
      </div>

      <div className="flex min-h-[116px] flex-col justify-end gap-3" aria-live="polite">
        {pick ? (
          <>
            <p className="sd-a-in-fast m-0 text-[15px] leading-[1.4]"><strong>{correct ? "Yes." : "Not this one."}</strong> {task.why}</p>
            <button ref={next} type="button" onClick={() => setIdx(idx + 1)} className="hro-choice hro-next">
              {idx + 1 < DESK.length ? "Next task" : "See how you did"}<Icon name="arrowR" size={20} />
            </button>
          </>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => answer("ai")} className="hro-choice hro-choice-ai">AI can do it</button>
            <button type="button" onClick={() => answer("person")} className="hro-choice hro-choice-person">A person decides</button>
          </div>
        )}
      </div>
    </section>
  );
}
