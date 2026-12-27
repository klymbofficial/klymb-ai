import Link from "next/link";
import type { OrbitVisual } from "@/data/courses/types";
import { OrbitLoop } from "./visuals/orbit-loop";
import { CourseStartButton } from "./course-start-button";

type Props = {
  course: string;
  modules: string[];
  eyebrow: string;
  title: string;
  tagline: string;
  meta: string;
  orbit: OrbitVisual;
  /** A course sold by enrolment sends someone without a seat to its join page instead of Module 1. */
  cta?: { href: string; label: string };
  /** What a module is called ("Day"). */
  unit?: string;
};

/** Green interactive course header. Server component; the orbit is a client island. */
export function CourseHero({ course, modules, eyebrow, title, tagline, meta, orbit, cta, unit = "Module" }: Props) {
  return (
    <header className="crs-hero">
      <div className="crs-hero-copy">
        <span className="crs-hero-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p className="crs-hero-tagline">{tagline}</p>
        <p className="crs-hero-meta">{meta}</p>
        <div className="crs-hero-cta">
          {cta ? <Link href={cta.href} className="crs-btn">{cta.label} →</Link> : <CourseStartButton course={course} modules={modules} unit={unit} />}
          <Link href="#modules" className="crs-btn crs-btn-ghost">
            See all {unit.toLowerCase()}s
          </Link>
        </div>
      </div>
      <div className="crs-hero-visual">
        <OrbitLoop config={orbit} tone="dark" />
      </div>
    </header>
  );
}
