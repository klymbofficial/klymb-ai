import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { submitGenai } from "@/app/org/[slug]/(workspace)/learning/[course]/genai-actions";
import { afterModule, modulesFor, sectionHref } from "@/app/course-preview/genai-rag/course";
import { GENAI, GENAI_FINAL, courseInfo, type EngineeringCourse, genaiHome } from "@/data/genai-rag/catalog";
import type { Progress } from "@/data/genai-rag/progress";
import { activity } from "@/data/genai-rag/questions";
import { publicLab } from "@/lib/trust-ops/scoring";
import { QuizRunner } from "../trust-ops/QuizRunner";
import { BTN_PRIMARY, OrgPageHead, PANEL } from "../../HiringParts";

export function Activity({ course = GENAI, slug, company, progress }: { course?: EngineeringCourse; slug: string; company?: string; progress?: Progress | null }) {
  const modules = modulesFor(course);
  const lab = activity(slug, course);
  if (!lab) notFound();
  const home = company ? genaiHome(company, course) : courseInfo[course].preview;
  const unit = modules[lab.module - 1];
  const final = lab.kind === "final";
  if (lab.kind === "lab") redirect(sectionHref(unit.id, lab.slug, home) + "#lab");
  const status = progress?.result(lab.no);
  if (progress && !progress.canAttempt(lab.module, lab.no)) {
    if (final && progress.certified) redirect(home + "/certificate");
    if (!final && progress.open(lab.module)) redirect(sectionHref(unit.id, "summary", home) + "#assignment");
    redirect(home);
  }
  const from = sectionHref(unit.id, "summary", home);
  // An admin with the course too: their own page is ?learn=1.
  const courseHome = { href: progress ? home + "?learn=1" : home, label: "Course home" };
  const upskill = company ? [{ href: `/org/${company}/learning`, label: progress ? "My Upskill" : "Upskill" }] : [];
  const destination = final
    ? progress ? { href: home + "/certificate", label: "View certificate" } : courseHome
    : afterModule(lab.module, home, progress, modules) ?? courseHome;
  const intro = [final ? "70% to pass · 21 of 30" : "70% to pass · 7 of 10"];
  if (status) intro.push(`${status.tries} attempts${status.best === null ? "" : " · Best " + status.best + "%"}`);
  if (progress && final) intro.push(`${GENAI_FINAL.tries - progress.final.tries} attempts remaining`);
  return (
    <>
      <OrgPageHead title={lab.title} crumbs={[...upskill, { href: courseHome.href, label: courseInfo[course].title }, { label: lab.title }]}
        meta={final ? "All six modules" : unit.title} />
      <QuizRunner key={lab.slug} at={company ? { company } : { preview: course }} lab={publicLab(lab)}
        preview={!progress} intro={intro} submitAction={submitGenai.bind(null, course)}
        nextHref={destination.href} nextLabel={destination.label}
        homeHref={final ? courseHome.href : from} homeLabel={final ? "Course home" : "Review module"} />
    </>
  );
}

export function ActivityLink({ href, title, note, score }: {
  href: string; title: string; note: string; score?: ReturnType<Progress["result"]>;
}) {
  return (
    <div className={`${PANEL} mt-5 flex flex-wrap items-center justify-between gap-4 p-5`}>
      <div>
        <h2 className="font-bold">{title}</h2>
        <p className="mt-1 text-sm text-muted">{note}</p>
        {score && score.tries > 0 && <p className="mt-2 text-sm">{score.passedAt ? "✓ Passed" : "Try again"} · Best {score.best}% · Attempts {score.tries}</p>}
      </div>
      <Link className={BTN_PRIMARY} href={href}>{score?.tries ? "Retry" : "Start"} {title} →</Link>
    </div>
  );
}
