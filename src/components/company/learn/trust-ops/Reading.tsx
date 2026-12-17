"use client";

import clsx from "clsx";
import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Where a learner left off, and how far through a lesson they are (user,
 * 17 Dec: "continue where you left off" and "reading aids in lessons").
 * Lessons have no ticks, so the last lesson opened is remembered in this
 * browser only; nothing is stored on the server.
 */

type Last = { module: number; slug: string; no: string; title: string; href: string };
const lastKey = (company: string) => `klymb.trust-ops.last.${company}`;

function readLast(company: string): Last | null {
  try {
    const v = JSON.parse(window.localStorage.getItem(lastKey(company)) ?? "null");
    return v && typeof v.module === "number" && typeof v.href === "string" ? v : null;
  } catch { return null; }
}

/** On a lesson page: remembers it as the place to come back to, and shows a thin bar of how far down it you've read. */
export function LessonReading({ company, last }: { company: string; last: Last }) {
  const [done, setDone] = useState(0);
  useEffect(() => {
    try { window.localStorage.setItem(lastKey(company), JSON.stringify(last)); } catch { /* nothing to remember in a private window */ }
  }, [company, last]);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      const article = document.querySelector<HTMLElement>("[data-lesson-body]");
      if (!article) return;
      const r = article.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      setDone(total <= 0 ? 1 : Math.min(1, Math.max(0, -r.top / total)));
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll, { capture: true }); window.removeEventListener("resize", onScroll); };
  }, []);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-40 h-1 bg-transparent" role="progressbar" aria-label="How far you've read" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(done * 100)}>
      <div className="h-full bg-red-strong transition-[width] duration-150 motion-reduce:transition-none" style={{ width: `${done * 100}%` }} />
    </div>
  );
}

/**
 * The next-step button. While a learner is reading a module, it goes back to
 * the lesson they last opened in it ("Continue reading 2.3 …"), else to
 * `fallback`.
 */
export function ContinueLink({ company, module, reading, fallback, className }: {
  company: string; module: number; reading: boolean; fallback: { label: string; href: string }; className: string;
}) {
  const [last, setLast] = useState<Last | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from this browser after the first render
  useEffect(() => { setLast(readLast(company)); }, [company]);
  const use = reading && last && last.module === module ? { label: `Continue reading ${last.no.endsWith(".S") ? "the summary" : `${last.no} ${last.title}`}`, href: last.href } : fallback;
  return <Link href={use.href} className={clsx(className)}>{use.label} <span aria-hidden="true">→</span></Link>;
}
