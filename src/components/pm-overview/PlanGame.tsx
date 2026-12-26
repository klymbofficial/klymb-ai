"use client";

import clsx from "clsx";
import { useRef, useState } from "react";
import { enrollPm } from "@/app/(course)/learn/ai-for-project-managers/actions";
import { Icon } from "@/components/course-app/icons";
import { EnrollButton } from "@/components/hr-app/overview/EnrollButton";
import { ASKED, PLAN } from "./content";

const GUESSES = PLAN.filter((l) => l.guess).length;

/**
 * Day 1's idea, played before enrolling: one sentence you typed, the plan AI
 * wrote from it, and the lines it made up. Mark them, then check. The last
 * line appears only afterwards, because no tool could have listed it.
 */
export function PlanGame() {
  const [marked, setMarked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const result = useRef<HTMLHeadingElement>(null);
  const found = marked.filter((i) => PLAN[i].guess).length;
  const extra = marked.length - found;

  const toggle = (i: number) => setMarked((m) => (m.includes(i) ? m.filter((x) => x !== i) : [...m, i]));
  const check = () => {
    setChecked(true);
    requestAnimationFrame(() => result.current?.focus({ preventScroll: true }));
  };

  return (
    <section aria-labelledby="pmo-game" className="hro-desk">
      <h2 id="pmo-game" ref={result} tabIndex={-1} className="m-0 text-[22px] leading-[1.1] tracking-[-0.02em] text-balance outline-none lg:text-[26px]">
        {checked ? `You found ${found} of the ${GUESSES} guesses${extra ? `, and marked ${extra} ${extra === 1 ? "line" : "lines"} you did say` : ""}.` : "Which lines did AI make up?"}
      </h2>
      <div className="flex flex-col gap-1">
        <span className="text-[13px] font-bold text-sd-n-700">You typed</span>
        <p className="pmo-asked">{ASKED}</p>
      </div>
      <div className="flex flex-1 flex-col gap-1">
        <span className="text-[13px] font-bold text-sd-n-700">AI’s plan</span>
        <ul className="pmo-plan">
          {PLAN.map((l, i) => {
            const on = marked.includes(i);
            return (
              <li key={l.text}>
                {checked ? (
                  <div className={clsx("pmo-line", l.guess && "is-guess")}>
                    <span className="flex-1">{l.text}</span>
                    <span className="pmo-why">{l.why}</span>
                  </div>
                ) : (
                  <button type="button" aria-pressed={on} onClick={() => toggle(i)} className={clsx("pmo-line", on && "is-marked")}>
                    <span className="flex-1">{l.text}</span>
                    <span className="pmo-box" aria-hidden="true">{on && <Icon name="check" size={14} stroke={3.5} />}</span>
                  </button>
                )}
              </li>
            );
          })}
          {checked && <li className="pmo-line pmo-missing sd-a-in">Not on the page: the stores count stock in April.</li>}
        </ul>
      </div>
      {checked ? (
        <div className="flex flex-col gap-3">
          <p className="m-0 text-[15px] leading-[1.4]">AI can list its guesses if you ask. The missing line takes a person. Day 1 shows you how to get both.</p>
          <div className="flex flex-wrap items-center gap-3">
            <EnrollButton action={enrollPm} className="hro-enroll-red" />
            <button type="button" className="sd-btn min-h-11 underline underline-offset-4" onClick={() => { setMarked([]); setChecked(false); }}>Try again</button>
          </div>
        </div>
      ) : (
        <button type="button" disabled={!marked.length} onClick={check} className="hro-choice hro-next disabled:cursor-default disabled:opacity-45">
          {marked.length ? "Check my answer" : "Mark the lines you never said"}<Icon name="arrowR" size={20} />
        </button>
      )}
    </section>
  );
}
