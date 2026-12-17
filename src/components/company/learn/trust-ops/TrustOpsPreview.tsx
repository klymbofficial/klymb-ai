import clsx from "clsx";
import Link from "next/link";
import { BTN_PRIMARY, OrgPageHead, PANEL } from "@/components/company/HiringParts";
import { ModuleList } from "@/components/company/learn/trust-ops/TrustOpsPages";
import { TRUST_OPS_MODULES, TRUST_OPS_SUMMARY, TRUST_OPS_TITLE, moduleHref } from "@/data/trust-ops/course";
import type { CourseWhere } from "@/lib/trust-ops/where";

/**
 * The private preview link's course home (user, 17 Dec): what the course is,
 * one button into Module 1, and all eight modules and the final, each open.
 * The module, lesson and lab pages are the workspace's own (ModuleView,
 * LessonView, LabView) in preview.
 */
export function TrustOpsPreviewHome({ at }: { at: CourseWhere }) {
  const minutes = TRUST_OPS_MODULES.reduce((s, m) => s + m.videoMinutes, 0);
  return (
    <>
      <OrgPageHead
        title={TRUST_OPS_TITLE}
        meta={<><span>{TRUST_OPS_MODULES.length} modules · {minutes} min of video · labs, final and certificate</span><span>Self-paced</span></>}
      />
      <section aria-label="About this preview" className={clsx(PANEL, "flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between")}>
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wide text-red-strong">Course preview</p>
          <p className="mt-2 text-balance">{TRUST_OPS_SUMMARY}</p>
          <p className="mt-3 text-sm text-muted">You see the course as your people will. Every module is open. The checks, labs and final assessment are scored for you, and nothing goes on anyone&apos;s learner record. Klymb sees which parts you open and try, and your scores, so we can help with your evaluation.</p>
        </div>
        <Link href={moduleHref(at, 1)} className={clsx(BTN_PRIMARY, "min-h-11 shrink-0 self-start px-5 lg:self-center")}>Start with Module 1 <span aria-hidden="true">→</span></Link>
      </section>
      <h2 className="mb-4 mt-10 text-lg font-semibold">What&apos;s in it</h2>
      <ModuleList at={at} st={null} />
    </>
  );
}
