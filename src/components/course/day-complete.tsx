"use client";

import { useCourseProgress } from "./course-progress";

/**
 * The end of a day in a course paced one day at a time: no "mark complete"
 * button, since passing the day's quiz is what completes it. Says what opens
 * next and when.
 */
export function DayComplete({ course, module, unit, number, passMark, total, next }: {
  course: string;
  module: string;
  unit: string;
  number: number;
  passMark: number;
  total: number;
  /** The next day's title, and whether it is out yet. */
  next: { title: string; ready: boolean } | null;
}) {
  const { progress } = useCourseProgress(course);
  const done = progress.done.includes(module);
  const quiz = progress.quiz[module];
  const after = !next
    ? "That was the last one: well done."
    : next.ready
      ? `${unit} ${number + 1}, "${next.title}", opens tomorrow.`
      : `${unit} ${number + 1}, "${next.title}", is coming soon. We'll open it here.`;
  return (
    <div className="crs-frame" role="status" style={{ fontSize: "0.92rem" }}>
      {done ? (
        <>
          <b>{unit} {number} completed.</b>
          {quiz ? <span style={{ color: "var(--c-mu)" }}> Quiz: {quiz.score}/{quiz.total}.</span> : null} {after}
        </>
      ) : (
        <>
          <b>Pass the quiz to complete {unit} {number}.</b>{" "}
          <span style={{ color: "var(--c-mu)" }}>
            {passMark} of {total} correct.{quiz ? ` Your best so far: ${quiz.score}/${quiz.total}.` : ""}
          </span>
        </>
      )}
    </div>
  );
}
