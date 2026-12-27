"use client";

import Link from "next/link";
import { useCourseProgress } from "./course-progress";

/** "Start" on first visit, "Continue with Module N" once progress exists. `modules`: the ones open to this learner. */
export function CourseStartButton({ course, modules, unit = "Module" }: { course: string; modules: string[]; unit?: string }) {
  const { progress } = useCourseProgress(course);
  const next = modules.find((m) => !progress.done.includes(m));
  const started = progress.done.length > 0;
  const target = next ?? modules[0];
  const label = !started ? `Start ${unit} 1` : next ? `Continue with ${unit} ${modules.indexOf(next) + 1}` : `Review from ${unit} 1`;
  return (
    <Link href={`/learn/courses/${course}/${target}`} className="crs-btn">
      {label} →
    </Link>
  );
}
