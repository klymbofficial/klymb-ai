"use client";

import clsx from "clsx";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BTN_PRIMARY, BTN_SECONDARY } from "@/components/company/HiringParts";
import { inView, placeCard, tourKey, type Box } from "@/lib/company/tour";

/**
 * A learner's walkthrough of one course screen (user, 17 Dec: "show
 * walkthrough where required like in labs"): the page dims, one part at a
 * time is lit with a short card beside it (Step n of N, Back, Next, Skip),
 * like the admin's workspace tour (OrgTour), from which this is drawn.
 *
 * - It opens by itself the first time (`autoStart`), then never again in
 *   this browser (localStorage; user: no database change). "How this works"
 *   (HowThisWorks) replays it any time.
 * - Desktop only, like the workspace tour (user, 17 Dec): below 1024px it
 *   waits, unseen, and the button is hidden.
 * - A step points at the first visible element with `data-walk="<target>"`;
 *   a step whose target isn't on the page is left out, and one with no target
 *   shows as a centred card.
 * - Escape skips, the arrow keys move, Tab stays in the card, the rest of the
 *   page is inert, and each step is read out.
 */

export type WalkStep = { target: string | null; title: string; body: string };

export const WALK_MEDIA = "(min-width: 1024px)";
const WALK_EVENT = "klymb-course-walkthrough";
const PAD = 6;
/** A target taller than this share of the screen is shown from its top (its heading), with the card in the corner. */
const TALL = 0.6;
const SPOT_SHADOW = "0 0 0 2px #ffffff, 0 0 0 150vmax rgba(17,17,17,0.6)";
const FOCUSABLE = "button:not([disabled]),a[href],[tabindex]:not([tabindex='-1'])";
const seenKey = (id: string) => `klymb.walk.${id}`;

/**
 * The walkthrough open right now, claimed the moment one opens. Two can be due
 * at once (Lab 1.6 step 2 with a sample already made) and both start after the
 * same delay, before either is on the page, so checking the page isn't enough.
 */
let showing: string | null = null;

function findTarget(target: string): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>(`[data-walk="${target}"]`)) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

/** Scrolls an element's top into view, a little below the edge. */
function scrollToTop(el: HTMLElement) {
  const margin = el.style.scrollMarginTop;
  el.style.scrollMarginTop = "24px";
  el.scrollIntoView({ block: "start", inline: "nearest", behavior: "instant" });
  el.style.scrollMarginTop = margin;
}

const viewSize = () => ({ width: document.documentElement.clientWidth, height: window.innerHeight });

/** Has this browser already seen (or skipped) this walkthrough? */
export function walkSeen(id: string): boolean {
  try { return window.localStorage.getItem(seenKey(id)) === "1"; } catch { return false; }
}

/** The "How this works" button: replays the walkthrough with this id. Hidden on phones, where walkthroughs are off. */
export function HowThisWorks({ id, className }: { id: string; className?: string }) {
  return (
    <button
      type="button"
      data-walk="how-this-works"
      onClick={() => window.dispatchEvent(new CustomEvent(WALK_EVENT, { detail: id }))}
      className={clsx("hidden min-h-9 items-center gap-1.5 rounded-full border border-line/50 bg-white px-3 text-sm font-semibold text-ink hover:border-ink lg:inline-flex", className)}
    >
      <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-ink text-[11px] font-bold text-white">?</span>
      How this works
    </button>
  );
}

export function Walkthrough({ id, steps, autoStart, covers }: {
  id: string; steps: WalkStep[]; autoStart: boolean;
  /** Another walkthrough this one makes needless when it showed the step at `target` (Lab 1.6: the sample steps). */
  covers?: { id: string; target: string };
}) {
  // The steps whose targets are on the page, worked out when it opens.
  const [live, setLive] = useState<{ step: WalkStep; el: HTMLElement | null }[] | null>(null);
  const [at, setAt] = useState(0);
  const [hole, setHole] = useState<Box | null>(null);
  const [cardPos, setCardPos] = useState<{ top: number; left: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const stepsRef = useRef(steps);
  useEffect(() => { stepsRef.current = steps; }, [steps]);
  const titleId = useId();
  const bodyId = useId();

  const open = useCallback(() => {
    if (!window.matchMedia(WALK_MEDIA).matches) return;
    if (showing && showing !== id) return;
    opener.current = document.activeElement as HTMLElement | null;
    const found = stepsRef.current.flatMap((s): { step: WalkStep; el: HTMLElement | null }[] => {
      if (!s.target) return [{ step: s, el: null }];
      const el = findTarget(s.target);
      return el ? [{ step: s, el }] : [];
    });
    if (!found.some((f) => f.el)) return;
    showing = id;
    setHole(null);
    setCardPos(null);
    setAt(0);
    setLive(found);
  }, [id]);

  // Leaving the page with it open frees the claim.
  useEffect(() => () => { if (showing === id) showing = null; }, [id]);

  // First time here: open by itself, once the page has settled.
  // It waits while the admin's workspace tour (OrgTour, .tour-root) or another walkthrough is open, so two never overlap.
  useEffect(() => {
    if (!autoStart || walkSeen(id)) return;
    let t = 0;
    const tryOpen = () => { if (showing || document.querySelector(".tour-root, .walk-root")) t = window.setTimeout(tryOpen, 1000); else if (!walkSeen(id)) open(); };
    t = window.setTimeout(tryOpen, 700);
    return () => window.clearTimeout(t);
  }, [autoStart, id, open]);

  // "How this works".
  useEffect(() => {
    const replay = (e: Event) => { if ((e as CustomEvent).detail === id) open(); };
    window.addEventListener(WALK_EVENT, replay);
    return () => window.removeEventListener(WALK_EVENT, replay);
  }, [id, open]);

  const close = useCallback(() => {
    const showed = live?.some((x) => x.step.target === covers?.target);
    if (showing === id) showing = null;
    setLive(null);
    setHole(null);
    setCardPos(null);
    try {
      window.localStorage.setItem(seenKey(id), "1");
      if (covers && showed) window.localStorage.setItem(seenKey(covers.id), "1");
    } catch { /* a private window remembers nothing */ }
    const back = opener.current;
    window.setTimeout(() => { if (back && document.contains(back)) back.focus({ preventScroll: true }); }, 0);
  }, [id, live, covers]);

  const go = useCallback((to: number) => {
    if (!live || to < 0) return;
    if (to >= live.length) { close(); return; }
    setCardPos(null);
    setAt(to);
  }, [live, close]);

  // The screen narrows past the breakpoint: put it away, still unseen.
  useEffect(() => {
    if (!live) return;
    const mq = window.matchMedia(WALK_MEDIA);
    const narrowed = () => { if (!mq.matches) { if (showing === id) showing = null; setLive(null); setHole(null); setCardPos(null); } };
    mq.addEventListener("change", narrowed);
    return () => mq.removeEventListener("change", narrowed);
  }, [live, id]);

  const el = live?.[at]?.el ?? null;

  // Bring the target into view and follow it through scrolling and resizing.
  useEffect(() => {
    if (!live || !el) return;
    // Always an instant scroll: a smooth one still running when the re-check below scrolls again adds the two
    // together, and the target ends up off the top of the screen. The light and the card move smoothly instead.
    const bring = () => {
      const r = el.getBoundingClientRect();
      const view = viewSize();
      if (r.height > view.height * TALL) {
        if (r.top >= 8 && r.top <= view.height * 0.25) return;
        scrollToTop(el);
        return;
      }
      if (inView(r, view, 0)) return;
      el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    };
    bring();
    // Again once late images and media have settled the layout.
    const timers = [450, 1000].map((ms) => window.setTimeout(bring, ms));
    let raf = 0;
    const read = () => { const r = el.getBoundingClientRect(); setHole({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 }); };
    const measure = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(read); };
    read();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(document.documentElement);
    window.addEventListener("scroll", measure, { capture: true, passive: true });
    window.addEventListener("resize", measure);
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", measure, { capture: true });
      window.removeEventListener("resize", measure);
    };
  }, [live, el]);

  // Place the card beside the light (or in the middle) once its size is known.
  useLayoutEffect(() => {
    if (!live || !card.current || (el && !hole)) return;
    const size = { width: card.current.offsetWidth, height: card.current.offsetHeight };
    const view = viewSize();
    if (!el || !hole) { setCardPos({ top: Math.max(12, (view.height - size.height) / 2), left: Math.max(12, (view.width - size.width) / 2) }); return; }
    const p = placeCard(hole, size, view);
    // Nothing fits beside a tall target: keep its top (the heading) clear and put the card in the bottom-right corner.
    const covers = p.top < hole.top + hole.height && p.top + size.height > hole.top && p.left < hole.left + hole.width && p.left + size.width > hole.left;
    setCardPos(hole.height > view.height * TALL && covers ? { top: view.height - size.height - 16, left: view.width - size.width - 16 } : { top: p.top, left: p.left });
  }, [live, at, el, hole]);

  // While open, the rest of the page is inert.
  useEffect(() => {
    if (!live || !root.current) return;
    const mine = root.current;
    const made: HTMLElement[] = [];
    for (const child of document.body.children) {
      if (child instanceof HTMLElement && child !== mine && !child.contains(mine) && !child.inert) { child.inert = true; made.push(child); }
    }
    return () => { for (const c of made) c.inert = false; };
  }, [live]);

  useEffect(() => { if (live && cardPos) next.current?.focus({ preventScroll: true }); }, [live, at, cardPos]);

  useEffect(() => {
    if (!live) return;
    const onKey = (e: KeyboardEvent) => {
      const k = tourKey(e.key);
      if (k === "skip") { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (k === "next") { e.preventDefault(); go(at + 1); return; }
      if (k === "back") { e.preventDefault(); go(at - 1); return; }
      if (e.key !== "Tab" || !card.current) return;
      const items = [...card.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (!items.length) return;
      const [a, z] = [items[0], items[items.length - 1]];
      if (e.shiftKey && (document.activeElement === a || !card.current.contains(document.activeElement))) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && (document.activeElement === z || !card.current.contains(document.activeElement))) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [live, at, go, close]);

  if (!live || typeof document === "undefined") return null;
  const s = live[at].step;
  const total = live.length;
  const last = at === total - 1;
  const visible = cardPos !== null;

  return createPortal(
    <div ref={root} className="walk-root">
      <div aria-hidden="true" className="fixed inset-0 z-[60]" />
      {el && hole ? (
        <div aria-hidden="true" className="pointer-events-none fixed z-[61] rounded-lg transition-[top,left,width,height] duration-200 ease-out motion-reduce:transition-none"
          style={{ top: hole.top, left: hole.left, width: hole.width, height: hole.height, boxShadow: SPOT_SHADOW }} />
      ) : (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[61] bg-[rgba(17,17,17,0.6)]" />
      )}
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        className={clsx("fixed z-[62] w-[min(22rem,calc(100vw-24px))] rounded-lg bg-white p-5 text-ink shadow-[0_16px_48px_rgba(0,0,0,0.3)] transition-opacity duration-200 motion-reduce:transition-none", visible ? "opacity-100" : "pointer-events-none opacity-0")}
        style={cardPos ?? { top: 0, left: 0 }}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-bold tabular-nums text-muted">Step {at + 1} of {total}</p>
          <div aria-hidden="true" className="flex gap-1">{live.map((_, i) => <span key={i} className={clsx("h-1 w-3 rounded-full", i <= at ? "bg-ink" : "bg-line/40")} />)}</div>
        </div>
        <h2 id={titleId} className="mt-3 text-lg font-bold leading-snug">{s.title}</h2>
        <p id={bodyId} className="mt-1 text-sm leading-relaxed text-muted">{s.body}</p>
        <div className="mt-5 flex items-center gap-2">
          {!last && <button type="button" onClick={close} className="mr-auto min-h-10 rounded-md px-1 text-sm font-semibold text-muted underline-offset-4 hover:text-ink hover:underline">Skip</button>}
          <div className={clsx("flex gap-2", last && "ml-auto")}>
            <button type="button" onClick={() => go(at - 1)} disabled={at === 0} className={BTN_SECONDARY}>Back</button>
            <button ref={next} type="button" onClick={() => go(at + 1)} className={BTN_PRIMARY}>{last ? "Got it" : "Next"}</button>
          </div>
        </div>
      </div>
      <p aria-live="polite" className="sr-only">{visible ? `Step ${at + 1} of ${total}. ${s.title}. ${s.body}` : ""}</p>
    </div>,
    document.body,
  );
}
