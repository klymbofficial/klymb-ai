"use client";

import clsx from "clsx";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { markTourSeen } from "@/app/org/tour-actions";
import { BTN_PRIMARY, BTN_SECONDARY } from "@/components/company/HiringParts";
import { OrgIcon } from "@/components/company/OrgIcons";
import { inView, placeCard, TOUR_EVENT, TOUR_MEDIA, TOUR_STEPS, tourKey, type Box } from "@/lib/company/tour";

/**
 * The company admin's guided tour (user, 14 Dec 2026). It opens by itself on
 * an admin's first visit (`autoStart`) and from the account menu's "Take the
 * tour" (TOUR_EVENT) any time after. Each step dims the page, cuts a
 * spotlight around its target and puts a small card beside it with Step n of
 * 8, Back, Next and Skip; a target that isn't on screen (the sidebar on a
 * phone) gets a centred card instead. Off below the lg breakpoint (TOUR_MEDIA). The spotlight follows its target as the
 * page scrolls or resizes. Escape skips, the arrow keys move, Tab stays in
 * the card, the rest of the page is inert, and each step is announced.
 * Reduced motion turns the movement off.
 *
 * Skip or Finish records tour_seen_at (0126), so it never opens by itself
 * again; the step it's on is kept for this tab, so a reload carries on.
 */

const PAD = 6;
// A white outline, then the page dimmed all round. The spread is tied to the screen (a very large fixed spread,
// like 9999px, makes Chrome skip painting the shadow): 150vmax covers the screen from wherever the target is.
const SPOT_SHADOW = "0 0 0 2px #ffffff, 0 0 0 150vmax rgba(17,17,17,0.6)";
const STEP_KEY = "klymb.org.tour.step";
const seenKey = (slug: string) => `klymb.org.tour.seen.${slug}`;
const FOCUSABLE = "button:not([disabled]),a[href],[tabindex]:not([tabindex='-1'])";

/** The first element marked with this target that is actually on screen (the desktop sidebar is display:none on phones). */
function findTarget(target: string): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`)) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

/** How far down the screen a sticky top bar reaches (the phone's 56px bar); 0 when there is none. */
function stickyTop(): number {
  let bottom = 0;
  for (const h of document.querySelectorAll<HTMLElement>("body header")) {
    const pos = getComputedStyle(h).position;
    if (pos !== "sticky" && pos !== "fixed") continue;
    const r = h.getBoundingClientRect();
    if (r.height > 0 && r.top <= 0 && r.bottom > bottom) bottom = r.bottom;
  }
  return bottom;
}

/** The visible area: on a phone the layout viewport can be wider than the screen. */
function viewSize() {
  const vv = window.visualViewport;
  return { width: vv?.width ?? document.documentElement.clientWidth, height: vv?.height ?? window.innerHeight };
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function OrgTour({ slug, autoStart }: { slug: string; autoStart: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const base = `/org/${slug}`;
  const [step, setStep] = useState<number | null>(null);
  // The element the current step points at, once looked for: null means "show a centred card".
  const [found, setFound] = useState<{ step: number; el: HTMLElement | null } | null>(null);
  // The spotlight, and which element it was measured around (it stays on the last one while the next is found, so it glides).
  const [hole, setHole] = useState<{ box: Box; el: HTMLElement } | null>(null);
  const [cardPos, setCardPos] = useState<{ top: number; left: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const bodyId = useId();

  const open = useCallback((at: number) => {
    // Off on phones and small tablets: it waits, unseen, for a wider screen.
    if (!window.matchMedia(TOUR_MEDIA).matches) return;
    opener.current = document.activeElement as HTMLElement | null;
    setFound(null);
    setStep(at);
  }, []);

  // First visit: open by itself, unless this browser already closed it (the save may not have landed yet).
  useEffect(() => {
    if (!autoStart) return;
    let seen = false;
    let at = 0;
    try {
      seen = window.localStorage.getItem(seenKey(slug)) === "1";
      const saved = Number(window.sessionStorage.getItem(STEP_KEY));
      if (Number.isInteger(saved) && saved > 0 && saved < TOUR_STEPS.length) at = saved;
    } catch { /* private window: start at the beginning */ }
    if (seen) return;
    const t = window.setTimeout(() => open(at), 300);
    return () => window.clearTimeout(t);
  }, [autoStart, slug, open]);

  // The screen narrows past the sidebar (a window resized, a tablet turned): put the tour away, still unseen.
  useEffect(() => {
    if (step === null) return;
    const mq = window.matchMedia(TOUR_MEDIA);
    const narrowed = () => { if (!mq.matches) { setStep(null); setFound(null); setHole(null); setCardPos(null); } };
    mq.addEventListener("change", narrowed);
    return () => mq.removeEventListener("change", narrowed);
  }, [step]);

  // "Take the tour" in the account menu.
  useEffect(() => {
    const replay = () => open(0);
    window.addEventListener(TOUR_EVENT, replay);
    return () => window.removeEventListener(TOUR_EVENT, replay);
  }, [open]);

  const close = useCallback(() => {
    setStep(null);
    setFound(null);
    setHole(null);
    setCardPos(null);
    try {
      window.sessionStorage.removeItem(STEP_KEY);
      window.localStorage.setItem(seenKey(slug), "1");
    } catch { /* nothing to remember in a private window */ }
    markTourSeen(slug).catch(() => { /* the browser flag above still stops it coming back here */ });
    const back = opener.current;
    window.setTimeout(() => { if (back && document.contains(back)) back.focus(); }, 0);
  }, [slug]);

  const go = useCallback((to: number) => {
    if (to < 0) return;
    if (to >= TOUR_STEPS.length) { close(); return; }
    try { window.sessionStorage.setItem(STEP_KEY, String(to)); } catch { /* fine */ }
    setFound(null);
    setStep(to);
  }, [close]);

  // Open the step's page if it has one, then look for its target.
  const pushed = useRef<string | null>(null);
  useEffect(() => {
    if (step === null) return;
    const s = TOUR_STEPS[step];
    const pagePath = s.page ? `${base}/${s.page}` : null;
    const onPage = !pagePath || pathname === pagePath;
    if (pagePath && !onPage && pushed.current !== pagePath) {
      pushed.current = pagePath;
      // The tour does the scrolling: Next's own (to the top of the new page) lands after ours.
      router.push(pagePath, { scroll: false });
    }
    if (onPage) pushed.current = null;
    const started = performance.now();
    // Sidebar targets are there or not at once. A page's arrives after its loading skeleton
    // (aria-busy), so the wait counts from then; a target that turns up late still gets the spotlight.
    let arrived: number | null = null;
    let fallback = false;
    let raf = 0;
    const look = () => {
      const now = performance.now();
      const el = s.target ? findTarget(s.target) : null;
      if (el || !s.target) { setFound({ step, el }); return; }
      if (!pagePath) { setFound({ step, el: null }); return; }
      if (arrived === null && onPage && !document.querySelector('main [aria-busy="true"]')) arrived = now;
      if (!fallback && ((arrived !== null && now - arrived >= 1200) || now - started > 12000)) { fallback = true; setFound({ step, el: null }); }
      if (arrived !== null && now - arrived > 6000) return;
      raf = requestAnimationFrame(look);
    };
    raf = requestAnimationFrame(look);
    return () => cancelAnimationFrame(raf);
  }, [step, pathname, base, router]);

  const el = found && found.step === step ? found.el : null;
  const ready = step !== null && found?.step === step;

  // Follow the target: bring it into view, then track it through scrolling and resizing.
  useEffect(() => {
    if (!el) return;
    const inset = () => (el.closest("aside") ? 0 : stickyTop());
    // Where the card can't sit beside the target (a phone), put the target near the top so the card fits under it.
    const narrow = () => viewSize().width < 640;
    const bring = (smooth: boolean) => {
      const r = el.getBoundingClientRect();
      if (inView(r, viewSize(), inset())) return;
      const behavior = smooth && !reducedMotion() ? "smooth" : "instant";
      if (narrow()) window.scrollBy({ top: r.top - inset() - 16, behavior });
      else el.scrollIntoView({ block: "center", inline: "nearest", behavior });
    };
    bring(true);
    // Late layout (images, a skeleton swapping out) or a cut-short smooth scroll can leave it out of view:
    // check again once things settle, and jump ("instant", as the site's CSS makes "auto" smooth too).
    const timers = [450, 1000].map((ms) => window.setTimeout(() => bring(false), ms));
    let raf = 0;
    const read = () => {
      const r = el.getBoundingClientRect();
      setHole({ el, box: { top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 } });
    };
    // At most once a frame while scrolling or resizing; the first time straight away.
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
  }, [el]);

  // The card shows once its step's spotlight is measured (or straight away when it's centred).
  const placed = ready && (!el || hole?.el === el);
  const box = placed && el && hole ? hole.box : null;

  // Place the card beside the spotlight (or in the middle), once its own size is known.
  useLayoutEffect(() => {
    if (!placed || !card.current) return;
    const size = { width: card.current.offsetWidth, height: card.current.offsetHeight };
    const view = viewSize();
    setCardPos(box
      ? placeCard(box, size, view)
      : { top: Math.max(12, (view.height - size.height) / 2), left: Math.max(12, (view.width - size.width) / 2) });
  }, [placed, box, step]);

  // While open, everything else on the page is inert: no focus, no clicks, hidden from screen readers.
  useEffect(() => {
    if (step === null || !root.current) return;
    const mine = root.current;
    const made: HTMLElement[] = [];
    for (const child of document.body.children) {
      if (child instanceof HTMLElement && child !== mine && !child.contains(mine) && !child.inert) { child.inert = true; made.push(child); }
    }
    return () => { for (const c of made) c.inert = false; };
  }, [step]);

  // Focus starts on Next at each step.
  useEffect(() => { if (placed) next.current?.focus({ preventScroll: true }); }, [placed, step]);

  // Keys: Escape skips, arrows move, Tab stays in the card.
  useEffect(() => {
    if (step === null) return;
    const onKey = (e: KeyboardEvent) => {
      const k = tourKey(e.key);
      if (k === "skip") { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (k === "next") { e.preventDefault(); go(step + 1); return; }
      if (k === "back") { e.preventDefault(); go(step - 1); return; }
      if (e.key !== "Tab" || !card.current) return;
      const items = [...card.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (!items.length) return;
      const [a, z] = [items[0], items[items.length - 1]];
      if (e.shiftKey && (document.activeElement === a || !card.current.contains(document.activeElement))) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && (document.activeElement === z || !card.current.contains(document.activeElement))) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [step, go, close]);

  if (step === null || typeof document === "undefined") return null;
  const s = TOUR_STEPS[step];
  const total = TOUR_STEPS.length;
  const last = step === total - 1;
  const centred = ready && !el;
  // Keep the last spotlight while the next target is found; a centred step dims the whole page.
  const spot = centred ? null : hole?.box ?? null;
  const visible = placed && cardPos !== null;

  return createPortal(
    <div ref={root} className="tour-root">
      {/* Catches every click outside the card: the page waits until the tour ends. */}
      <div aria-hidden="true" className="fixed inset-0 z-[60]" />
      {spot ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-[61] rounded-lg transition-[top,left,width,height] duration-200 ease-out motion-reduce:transition-none"
          style={{ top: spot.top, left: spot.left, width: spot.width, height: spot.height, boxShadow: SPOT_SHADOW }}
        />
      ) : (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[61] bg-[rgba(17,17,17,0.6)] transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0" />
      )}

      <div
        ref={card}
        data-overlay-panel=""
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        className={clsx(
          "fixed z-[62] w-[min(21rem,calc(100vw-24px))] rounded-lg bg-white p-5 text-ink shadow-[0_16px_48px_rgba(0,0,0,0.3)] transition-opacity duration-200 ease-out motion-reduce:transition-none",
          visible ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        style={cardPos ? { top: cardPos.top, left: cardPos.left } : { top: 0, left: 0 }}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-bold text-muted nums">Step {step + 1} of {total}</p>
          <div aria-hidden="true" className="flex gap-1">
            {TOUR_STEPS.map((x, i) => <span key={x.id} className={clsx("h-1 w-3 rounded-full", i <= step ? "bg-ink" : "bg-line/40")} />)}
          </div>
        </div>
        {centred && s.icon && (
          <span aria-hidden="true" className="mt-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#1f4fd1]/10 text-[#1f4fd1]">
            <OrgIcon name={s.icon} size={20} />
          </span>
        )}
        <h2 id={titleId} className="mt-3 text-lg font-bold leading-snug">{s.title}</h2>
        <p id={bodyId} className="mt-1 text-sm leading-relaxed text-muted">{s.body}</p>
        <div className="mt-5 flex items-center gap-2">
          {!last && (
            <button type="button" onClick={close} className="mr-auto min-h-10 rounded-md px-1 text-sm font-semibold text-muted underline-offset-4 hover:text-ink hover:underline">
              Skip
            </button>
          )}
          <div className={clsx("flex gap-2", last && "ml-auto")}>
            <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className={BTN_SECONDARY}>Back</button>
            <button ref={next} type="button" onClick={() => go(step + 1)} className={BTN_PRIMARY}>{last ? "Finish" : "Next"}</button>
          </div>
        </div>
      </div>

      {/* Read out each step as it arrives; focus stays on Next. */}
      <p aria-live="polite" className="sr-only">{visible ? `Step ${step + 1} of ${total}. ${s.title}. ${s.body}` : ""}</p>
    </div>,
    document.body,
  );
}
