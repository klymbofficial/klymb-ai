"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface RevealWinner {
  place: number;
  /** As published: "Context War winner". */
  title: string;
  team: string;
  /** Shown when they add to the team's name: a named team, or several people. */
  members: string[];
  /** The problem it won, for the sealed side of the card. */
  problem: string | null;
  score: { total: string; tests: string; judges: string } | null;
  why: string | null;
  liveUrl: string | null;
  repoUrl: string | null;
  /** Its share image, a PNG to download. */
  cardUrl: string;
}

type Props = {
  run: { command: string; steps: string[]; result: string } | null;
  rule: string | null;
  winners: RevealWinner[];
  /** The event page's own address, for sharing. */
  shareUrl: string;
  liveLabel: string;
  repoLabel: string;
};

/**
 * still: everything shown, as the server drew it (no script, reduced motion, or after the reveal).
 * armed: the run hidden and every card face down, waiting for the run to be on screen.
 * playing: the run types itself out, then the cards turn over one at a time, third place
 *   first, each once it is on screen.
 */
type Stage = "still" | "armed" | "playing";

const LEAD_MS = 250;
const LINE_MS = 420;
const GAP_MS = 400;
/** The pause before second and then first place turn over, after the place below: longest before first. */
const PAUSE_MS: Record<number, number> = { 2: 850, 1: 1050 };
const FLIP_MS = 900;
/** First place's confetti starts 420 ms into its turn and lasts 1.6 s. */
const CONFETTI_MS = 420 + 1600;

/** First place's confetti: where each piece lands, how far it turns, and its colour. */
const CONFETTI = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2;
  const r = 110 + (i % 3) * 48;
  return { x: Math.round(Math.cos(a) * r), y: Math.round(Math.sin(a) * r * 0.6 - 30), turn: (i * 47) % 360, c: i % 4 };
});

const at = (ms: number) => ({ "--at": `${ms}ms` }) as CSSProperties;

/** Whether a card is on screen (half of it, or half the screen when it is taller), or scrolled past above. */
function look(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const shown = Math.min(r.bottom, vh) - Math.max(r.top, 0);
  return { seen: shown >= Math.min(r.height, vh) / 2, passed: r.bottom <= 0 };
}

/**
 * The winners, announced: a judging run types itself out like a terminal,
 * then the cards turn over one at a time from third place to first, each as
 * it comes on screen, and first place gets confetti. On a wide screen the
 * three stand side by side as a podium; on a phone they stand in one column,
 * third at the top, so scrolling down counts down to the winner. It plays
 * once and can be replayed or skipped. Without a script, or with reduced
 * motion, it is a plain podium.
 */
export function WinnersReveal({ run, rule, winners, shareUrl, liveLabel, repoLabel }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage>("still");
  /** While playing, how many cards have turned over, counting from third place. */
  const [opened, setOpened] = useState(0);
  /** Each replay arms the reveal afresh. */
  const [round, setRound] = useState(0);
  const [canPlay, setCanPlay] = useState(false);
  const [copied, setCopied] = useState(false);

  const lines = run ? run.steps.length + 2 : 0;
  const runMs = run ? LEAD_MS + lines * LINE_MS + GAP_MS : 0;

  // Arm on arrival (and on each replay): face down, until the run is on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const term = el.querySelector<HTMLElement>(".hk-term");
    const frames: number[] = [];
    const io = new IntersectionObserver((seen) => {
      if (!seen.some((e) => e.isIntersecting && (!term || e.intersectionRatio >= 0.6))) return;
      io.disconnect();
      // Two frames, so the face-down cards are drawn before the run starts from them. Skipped meanwhile: stays still.
      frames.push(requestAnimationFrame(() => {
        frames.push(requestAnimationFrame(() => setStage((s) => (s === "armed" ? "playing" : s))));
      }));
    }, { threshold: term ? [0, 0.6] : 0 });
    frames.push(requestAnimationFrame(() => {
      setCanPlay(true);
      setOpened(0);
      setStage("armed");
      io.observe(term ?? el);
    }));
    return () => { frames.forEach((f) => cancelAnimationFrame(f)); io.disconnect(); };
  }, [round]);

  // While playing: once the run has typed itself out, the cards turn over one at a time,
  // third place first, each when it is on screen. Any scrolled past turn over out of sight.
  useEffect(() => {
    const el = ref.current;
    if (stage !== "playing" || !el) return;
    const slots = [...el.querySelectorAll<HTMLElement>("[data-place]")]
      .sort((a, b) => Number(b.dataset.place) - Number(a.dataset.place));
    const runEnds = performance.now() + runMs;
    let next = 0;
    let readyAt = runEnds;
    let wait = 0;
    let frame = 0;
    let end = 0;

    const onMove = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; step(); }); };
    const quit = () => {
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
    };
    const open = (n: number) => {
      next = n;
      setOpened(n);
      if (n < slots.length) return;
      quit();
      end = window.setTimeout(() => setStage("still"), Math.max(FLIP_MS, CONFETTI_MS) + 300);
    };
    const step = () => {
      if (wait || next >= slots.length) return;
      const now = performance.now();
      if (now < runEnds) { wait = window.setTimeout(() => { wait = 0; step(); }, runEnds - now); return; }
      let n = next;
      while (n < slots.length && look(slots[n]).passed) n += 1;
      if (n > next) open(n);
      if (next >= slots.length || !look(slots[next]).seen) return;
      wait = window.setTimeout(() => {
        wait = 0;
        if (!look(slots[next]).seen) { step(); return; }
        open(next + 1);
        if (next >= slots.length) return;
        readyAt = performance.now() + (PAUSE_MS[Number(slots[next].dataset.place)] ?? 0);
        step();
      }, Math.max(0, readyAt - now));
    };

    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    onMove();
    return () => { quit(); cancelAnimationFrame(frame); window.clearTimeout(wait); window.clearTimeout(end); };
  }, [stage, runMs]);

  const skip = () => setStage("still");
  const replay = () => {
    setRound((r) => r + 1);
    (ref.current?.querySelector(".hk-term") ?? ref.current)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch { /* No clipboard here: the LinkedIn button still shares the link. */ }
  };

  const ordered = [...winners].sort((a, b) => a.place - b.place);
  /** The order they turn over in: third place first. */
  const turns = ordered.map((w) => w.place).reverse();
  const linkedIn = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;

  return (
    <div ref={ref} className={`hk-reveal is-${stage}`}>
      {run && (
        <div className="hk-term">
          <div className="hk-term__bar" aria-hidden="true"><i /><i /><i /><span>judging run</span></div>
          <ol className="hk-term__lines" aria-label="How the entries were judged">
            <li className="hk-term__cmd" style={at(LEAD_MS)}><span aria-hidden="true">$ </span>{run.command}</li>
            {run.steps.map((s, i) => (
              <li key={s} style={at(LEAD_MS + (i + 1) * LINE_MS)}><span className="hk-term__ok" aria-hidden="true">✓ </span>{s}</li>
            ))}
            <li className="hk-term__result" style={at(LEAD_MS + (lines - 1) * LINE_MS)}><span aria-hidden="true">→ </span>{run.result}</li>
          </ol>
        </div>
      )}

      <ol className="hk-podium" aria-label="Winners">
        {ordered.map((w) => (
          <li key={w.place} data-place={w.place} className={`hk-podium__slot hk-podium__slot--${w.place}${turns.indexOf(w.place) < opened ? " is-open" : ""}`}>
            <div className="hk-flip">
              <div className="hk-flip__face hk-flip__front" aria-hidden="true">
                <span className="hk-flip__num">#{w.place}</span>
                {w.problem && <span className="hk-flip__what">{w.problem}</span>}
                <span className="hk-flip__seal">Sealed until judging ends</span>
              </div>
              <article className="hk-flip__face hk-flip__back hk-wcard" aria-labelledby={`hk-wcard-${w.place}`}>
                <p className="hk-wcard__place"><b>#{w.place}</b>{w.title}</p>
                <h3 id={`hk-wcard-${w.place}`} className="hk-wcard__team">{w.team}</h3>
                {w.members.length > 0 && <p className="hk-wcard__members">{w.members.join(", ")}</p>}
                {w.score && (
                  <p className="hk-wcard__score">
                    <b>{w.score.total}</b><span>/100</span>
                    <small>Tests {w.score.tests} of 70 · Judges {w.score.judges} of 30</small>
                  </p>
                )}
                {w.why && <p className="hk-wcard__why">{w.why}</p>}
                <p className="hk-wcard__links">
                  {w.liveUrl && <a href={w.liveUrl} target="_blank" rel="noopener noreferrer nofollow">{liveLabel}</a>}
                  {w.repoUrl && <a href={w.repoUrl} target="_blank" rel="noopener noreferrer nofollow">{repoLabel}</a>}
                  <a href={w.cardUrl} download={`klymb-winner-${w.place}.png`}>Winner card</a>
                </p>
              </article>
            </div>
            {w.place === 1 && (
              <span className="hk-confetti" aria-hidden="true">
                {CONFETTI.map((p, i) => (
                  <i key={i} data-c={p.c} style={{ "--x": `${p.x}px`, "--y": `${p.y}px`, "--turn": `${p.turn}deg` } as CSSProperties} />
                ))}
              </span>
            )}
            <span className="hk-podium__step" aria-hidden="true">{w.place}</span>
          </li>
        ))}
      </ol>

      <div className="hk-reveal__foot">
        {rule && <p className="hk-reveal__rule"><b>How the places were set.</b> {rule}</p>}
        <div className="hk-reveal__actions">
          {canPlay && (stage === "still"
            ? <button type="button" className="hk-chip-btn" onClick={replay}>Replay the reveal</button>
            : <button type="button" className="hk-chip-btn" onClick={skip}>Skip</button>)}
          <a className="hk-chip-btn hk-chip-btn--primary" href={linkedIn} target="_blank" rel="noopener noreferrer">Share on LinkedIn</a>
          <button type="button" className="hk-chip-btn" onClick={copy} aria-live="polite">{copied ? "Link copied" : "Copy link"}</button>
        </div>
      </div>
    </div>
  );
}
