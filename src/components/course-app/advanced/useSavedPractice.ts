"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { mergeSaves, type PracticePart, type PracticeSave } from "@/lib/advanced-progress";

export type SaveState = "idle" | "saving" | "saved" | "failed";

/** A drawing changes with every drag, so it waits for a pause before it is sent. */
const PAUSE_MS = 1200;

/**
 * Sends each change to the server, one at a time and in order. A change that
 * fails is kept and sent again with the next one, or when they press "Try again".
 */
export function useSavedPractice(save?: (change: PracticeSave) => Promise<boolean>) {
  const [state, setState] = useState<SaveState>("idle");
  const waiting = useRef(new Map<PracticePart, PracticeSave>());
  const sending = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    if (!save || sending.current || !waiting.current.size) return;
    sending.current = true;
    setState("saving");
    let failed = false;
    while (waiting.current.size && !failed) {
      const [part, change] = waiting.current.entries().next().value!;
      waiting.current.delete(part);
      if (!(await save(change).catch(() => false))) {
        const newer = waiting.current.get(part);
        waiting.current.set(part, newer ? mergeSaves(change, newer) : change);
        failed = true;
      }
    }
    sending.current = false;
    setState(failed ? "failed" : "saved");
  }, [save]);

  const queue = useCallback((change: PracticeSave, now = false) => {
    if (!save) return;
    waiting.current.set(change.part, mergeSaves(waiting.current.get(change.part), change));
    clearTimeout(timer.current);
    if (now) void flush();
    else timer.current = setTimeout(() => void flush(), PAUSE_MS);
  }, [save, flush]);

  // Switching tabs, locking the phone or opening another lesson sends what is waiting.
  useEffect(() => {
    const hidden = () => { if (document.visibilityState === "hidden") void flush(); };
    const leaving = (e: BeforeUnloadEvent) => { if (waiting.current.size || sending.current) { void flush(); e.preventDefault(); } };
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("beforeunload", leaving);
    return () => { document.removeEventListener("visibilitychange", hidden); window.removeEventListener("beforeunload", leaving); void flush(); };
  }, [flush]);

  return { state, queue, flush };
}
