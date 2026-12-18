"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { IconArrowRight } from "@/components/landing/parts";
import { EASE, reduceMotion } from "@/components/landing/motion";
import type { OutlineUnit } from "@/data/team-courses";

/**
 * A course's outline as a climb (user, 18 Dec: an open module made the card
 * far too long). The modules (or days) are a staircase rising to the right;
 * picking a step shows its lessons in one panel under it. Every panel sits in
 * the same grid cell, so the panel is always as tall as the longest one and
 * the card never changes height as steps are picked.
 *
 * The red dot hops from step to step, as the full stop does in the logo.
 * The first `preview` steps show their lessons; the rest are locked, and
 * "Want to see the whole course?" takes the visitor to the call-back form.
 * It is a tab list: arrow keys, Home and End move between steps.
 */
export function CourseOutline({ units, preview, unitName }: { units: readonly OutlineUnit[]; preview: number; unitName: string }) {
  const [at, setAt] = useState(0);
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const dot = useRef<HTMLSpanElement>(null);
  const first = useRef(true);
  const n = units.length;
  const height = (i: number) => 30 + (70 * i) / Math.max(1, n - 1);

  // The dot hops: it slides to the new step while its inner part jumps up and lands.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!dot.current || reduceMotion()) return;
    dot.current.animate(
      [{ transform: "translateY(0) scale(1)" }, { transform: "translateY(-26px) scale(1.1)", offset: 0.45 }, { transform: "translateY(0) scale(1.25, .8)", offset: 0.85 }, { transform: "translateY(0) scale(1)" }],
      { duration: 520, easing: EASE },
    );
  }, [at]);

  const go = (i: number) => {
    const k = (i + n) % n;
    setAt(k);
    tabs.current[k]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: n - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    go(map[e.key]);
  };

  const unit = units[at];
  return (
    <div className="tm-climb">
      <div className="tm-climb-head">
        <p className="tm-outline-head">
          Outline <span>· {n} {unitName}</span>
        </p>
        <div className="tm-climb-nav">
          <button type="button" className="tm-climb-arrow" aria-label={`Previous ${unitName.replace(/s$/, "")}`} onClick={() => setAt((at - 1 + n) % n)}>
            <IconArrowRight size={16} style={{ transform: "rotate(180deg)" }} />
          </button>
          <span className="tm-climb-count" aria-live="polite">
            {unit.label}
          </span>
          <button type="button" className="tm-climb-arrow" aria-label={`Next ${unitName.replace(/s$/, "")}`} onClick={() => setAt((at + 1) % n)}>
            <IconArrowRight size={16} />
          </button>
        </div>
      </div>

      <div className="tm-steps2" role="tablist" aria-label={`${unitName[0].toUpperCase()}${unitName.slice(1)}`} onKeyDown={onKey} style={{ "--n": n } as CSSProperties}>
        {units.map((u, i) => {
          const locked = i >= preview;
          const cls = ["tm-step2", locked && "is-locked", i === at && "is-on", i < at && "is-past"].filter(Boolean).join(" ");
          return (
            <button
              key={u.label}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-t${i}`}
              aria-selected={i === at}
              aria-controls={`${id}-p${i}`}
              aria-label={`${u.label}: ${u.title}${locked ? " (in the full outline)" : ""}`}
              tabIndex={i === at ? 0 : -1}
              className={cls}
              style={{ "--h": `${height(i)}%`, "--i": i } as CSSProperties}
              onClick={() => setAt(i)}
            >
              <span className="tm-step2-no">{String(i + 1).padStart(2, "0")}</span>
              {locked && <LockIcon />}
            </button>
          );
        })}
        <span className="tm-dot-track" aria-hidden="true" style={{ left: `${((at + 0.5) / n) * 100}%`, bottom: `${height(at)}%` }}>
          <span ref={dot} className="tm-dot2" />
        </span>
      </div>

      <div className="tm-panels">
        {units.map((u, i) => {
          const locked = i >= preview;
          return (
            <section key={u.label} id={`${id}-p${i}`} role="tabpanel" aria-labelledby={`${id}-t${i}`} className={i === at ? "tm-panel2 is-on" : "tm-panel2"} inert={i !== at}>
              <div className="tm-panel2-top">
                <span className="tm-unit-label">{u.label}</span>
                {u.meta && <span className="tm-unit-meta">{u.meta}</span>}
              </div>
              <h4 className="tm-panel2-title">{u.title}</h4>
              {u.blurb && <p className="tm-unit-blurb">{u.blurb}</p>}
              {locked ? (
                <p className="tm-panel2-locked">
                  <LockIcon />
                  Its lessons are in the full outline.
                </p>
              ) : (
                <ol className="tm-items">
                  {u.items.map((it, k) => (
                    <li key={it.title}>
                      <span className="tm-item-no" aria-hidden="true">{String(k + 1).padStart(2, "0")}</span>
                      <span className="tm-item-title">{it.title}</span>
                      {it.meta && <span className="tm-item-meta">{it.meta}</span>}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          );
        })}
      </div>

      <div className="tm-whole">
        <p>
          <strong>Want to see the whole course?</strong>
          <span>All {n} {unitName}, every lesson in detail.</span>
        </p>
        <a href="#talk" className="kl-btn kl-btn-primary tm-whole-btn">
          Get the full outline <IconArrowRight size={18} />
        </a>
      </div>
    </div>
  );
}

function LockIcon() {
  return (
    <svg className="tm-lock" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="16" height="11" x="4" y="11" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
