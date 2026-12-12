"use client";

import clsx from "clsx";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ROADMAP_COURSES, daysBetween, istDay, phaseOf } from "@/data/upcoming-courses";
import { myReminders } from "@/lib/upcoming/actions";
import { RemindButton, readLocal, writeLocal } from "./UpcomingClimb";

const noop = () => () => {};

/**
 * Where a roadmap course stands today, and "Remind me at kick-off", on the
 * course's own page. The same reminder as the climb's: a signed-in learner is
 * saved by their email, a visitor types one, and this browser remembers it.
 */
export function RoadmapRemind({ slug }: { slug: string }) {
  const c = ROADMAP_COURSES.find((u) => u.slug === slug)!;
  // Read in the browser: the page is built ahead of time, and the date moves on.
  const today = useSyncExternalStore(noop, istDay, () => null);
  const [reminded, setReminded] = useState(false);

  useEffect(() => {
    myReminders()
      .catch(() => [] as string[])
      .then((mine) => { if (mine.includes(slug) || readLocal().includes(slug)) setReminded(true); });
  }, [slug]);

  const phase = today ? phaseOf(c, today) : null;
  const left = today ? daysBetween(today, c.start) : 0;
  const status = !today ? null
    : phase === "done" ? "This run has finished"
    : phase === "live" ? `Running now · day ${daysBetween(c.start, today) + 1} of 10`
    : left === 1 ? "Starts tomorrow" : `Starts in ${left} days`;

  return (
    <div className="flex flex-col gap-3">
      {status && (
        <p className={clsx("inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-[13px] font-semibold", phase === "done" ? "bg-surface text-muted" : "bg-red-tint text-red-deep")}>
          {(phase === "live" || phase === "next") && <span aria-hidden="true" className="size-1.5 rounded-full bg-red-deep" />}
          {status}
        </p>
      )}
      {phase !== "done" && (
        <RemindButton
          slug={slug}
          reminded={reminded}
          onReminded={(s) => {
            writeLocal([...new Set([...readLocal(), s])]);
            setReminded(true);
          }}
        />
      )}
    </div>
  );
}
