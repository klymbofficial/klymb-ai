"use client";

import type { EngineeringCourse } from "@/data/genai-rag/catalog";
import { useState, useTransition } from "react";
import { markGenaiStep } from "@/app/org/[slug]/(workspace)/learning/[course]/genai-actions";
import { BTN_SECONDARY } from "../../HiringParts";

export type Tracking = { course: EngineeringCourse; company: string; id: string; section: string; done: boolean };

export function useCompletion(tracking: Tracking | undefined, kind: "read" | "video") {
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);
  const [saved, setSaved] = useState(false);
  const done = tracking?.done || saved;
  function complete() {
    if (!tracking || done || pending) return;
    const { course, company, id, section } = tracking;
    start(async () => {
      const ok = await markGenaiStep(course, company, id, section, kind).catch(() => false);
      setError(!ok);
      setSaved(ok);
    });
  }
  return { done, pending, error, complete };
}

export function ReadButton({ tracking }: { tracking: Tracking }) {
  const { done, pending, error, complete } = useCompletion(tracking, "read");
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <button type="button" disabled={pending || done} onClick={complete} className={BTN_SECONDARY}>
        {done ? "✓ Reading complete" : pending ? "Saving…" : "Mark as read"}
      </button>
      {error && <span role="alert">Couldn’t save progress. Try again.</span>}
    </div>
  );
}
