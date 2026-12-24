"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A small scene that plays once when it scrolls into view, and again when the
 * pointer enters it. Without JavaScript it simply shows its finished state:
 * the CSS holds the end of each scene, `is-armed` winds it back to the start
 * and `is-on` runs it.
 */
export function Scene({ children, className, replay = true }: { children: ReactNode; className?: string; replay?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"rest" | "armed" | "on">("rest");

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return setPhase((p) => (p === "rest" ? "armed" : p));
      io.disconnect();
      setPhase("armed");
      requestAnimationFrame(() => requestAnimationFrame(() => setPhase("on")));
    }, { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const again = () => {
    if (!replay || phase !== "on") return;
    setPhase("armed");
    requestAnimationFrame(() => requestAnimationFrame(() => setPhase("on")));
  };

  return (
    <div ref={ref} onPointerEnter={(e) => { if (e.pointerType === "mouse") again(); }} className={clsx("hro-scene", phase === "armed" && "is-armed", phase === "on" && "is-on", className)}>
      {children}
    </div>
  );
}
