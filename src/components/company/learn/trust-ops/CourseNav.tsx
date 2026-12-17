import clsx from "clsx";
import Link from "next/link";
import { assessment17A } from "@/data/trust-ops/assessment-1-7";
import {
  ASSESSMENT_NO, TRUST_OPS_MODULES, certificateHref, labHref, labsOfModule, lessonHref, moduleHref,
  type CourseStanding,
} from "@/data/trust-ops/course";
import { finalAssessment } from "@/data/trust-ops/final";
import { lessonSlug, readingOrder } from "@/data/trust-ops/lessons";
import { courseHome, type CourseWhere } from "@/lib/trust-ops/where";

/**
 * The course's own sidebar (user, 17 Dec): every module, and inside each its
 * overview and video, its lessons (1.1, 1.2 …), the summary, the required
 * tests and the optional labs; then the final and the certificate. Locked
 * modules show a lock and no links. A preview (st null) opens everything.
 */

export interface NavHere { module?: number; page?: "overview" | "lesson" | "lab" | "final" | "certificate"; key?: string }

const Mark = ({ kind }: { kind: "done" | "lock" | "todo" | "none" }) =>
  kind === "done" ? <span className="grid size-4 shrink-0 place-items-center rounded-full bg-[#15803d] text-[10px] font-bold text-white"><span aria-hidden="true">✓</span><span className="sr-only">Done</span></span>
  : kind === "lock" ? <span className="shrink-0 text-xs text-muted" aria-label="Locked">🔒</span>
  : kind === "todo" ? <span aria-hidden="true" className="size-4 shrink-0 rounded-full border-2 border-line/50" />
  : <span aria-hidden="true" className="size-4 shrink-0" />;

function Item({ href, here, label, mark, tag }: { href: string; here: boolean; label: React.ReactNode; mark?: "done" | "todo" | "none"; tag?: string }) {
  return (
    <li>
      <Link href={href} aria-current={here ? "page" : undefined} className={clsx("flex min-h-9 items-start gap-2 rounded-md px-2 py-1.5 text-sm", here ? "bg-red-tint font-semibold text-red-strong" : "text-ink hover:bg-slate-100")}>
        <span className="mt-0.5"><Mark kind={mark ?? "none"} /></span>
        <span className="min-w-0 flex-1">{label}</span>
        {tag && <span className={clsx("mt-0.5 shrink-0 rounded px-1.5 text-[10px] font-bold uppercase tracking-wide", tag === "Required" ? "bg-red-strong/10 text-red-strong" : "bg-slate-100 text-muted")}>{tag}</span>}
      </Link>
    </li>
  );
}

export function CourseNav({ at, st, passed, watched, here }: { at: CourseWhere; st: CourseStanding | null; passed: (labNo: string) => boolean; watched: (module: number) => boolean; here: NavHere }) {
  const nextOpen = st?.modules.find((m) => m.open && !m.complete)?.no;
  const mk = (done: boolean): "done" | "todo" | "none" => (st ? (done ? "done" : "todo") : "none");
  return (
    <nav aria-label="Course contents" className="text-sm">
      <Link href={courseHome(at)} className="mb-2 block rounded-md px-2 py-1.5 font-semibold text-muted hover:bg-slate-100 hover:text-ink">← Course home</Link>
      <ol className="flex flex-col gap-1">
        {TRUST_OPS_MODULES.map((m, i) => {
          const s = st?.modules[i];
          const locked = !!s && !s.open;
          const open = here.module === m.no || (!here.module && m.no === (nextOpen ?? 1));
          const head = (
            <span className="flex min-w-0 flex-1 items-start gap-2">
              <span className="mt-0.5"><Mark kind={locked ? "lock" : s?.complete ? "done" : "none"} /></span>
              <span className="min-w-0"><span className="block text-xs font-bold uppercase tracking-wide text-muted">Module {m.no}</span><span className={clsx("block font-semibold", locked && "text-muted")}>{m.title}</span></span>
            </span>
          );
          if (locked) return <li key={m.no} className="rounded-md px-2 py-2" title={`Opens once Module ${m.no - 1} is complete`}>{head}</li>;
          const labs = labsOfModule(m.no);
          return (
            <li key={m.no}>
              <details open={open} className="group">
                <summary className="flex cursor-pointer list-none items-start gap-2 rounded-md px-2 py-2 hover:bg-slate-100">
                  {head}
                  <span aria-hidden="true" className="mt-1 text-muted transition-transform group-open:rotate-180">⌄</span>
                </summary>
                <ul className="mb-2 ml-3 mt-0.5 flex flex-col border-l border-line/30 pl-2">
                  <Item href={moduleHref(at, m.no)} here={here.module === m.no && here.page === "overview"} label="Overview and video" mark={mk(watched(m.no))} />
                  {readingOrder(m.no).map((l) => (
                    <Item key={l.no} href={lessonHref(at, m.no, lessonSlug(l))} here={here.module === m.no && here.page === "lesson" && here.key === lessonSlug(l)} label={l.no.endsWith(".S") ? l.title : <><span className="mr-1.5 tabular-nums text-muted">{l.no}</span>{l.title}</>} />
                  ))}
                  {m.no === 1 && <Item href={labHref(at, assessment17A)} here={here.page === "lab" && here.key === ASSESSMENT_NO} label="Module 1 assessment" mark={mk(passed(ASSESSMENT_NO))} tag="Required" />}
                  <Item href={labHref(at, m.check)} here={here.page === "lab" && here.key === m.check.no} label={m.check.title} mark={mk(passed(m.check.no))} tag="Required" />
                  {labs.map((l) => <Item key={l.no} href={labHref(at, l)} here={here.page === "lab" && here.key === l.no} label={`Lab ${l.no} · ${l.title}`} mark={mk(passed(l.no))} tag="Optional" />)}
                </ul>
              </details>
            </li>
          );
        })}
        <li className="mt-2 border-t border-line/25 pt-2">
          {st && !st.final.open
            ? <p className="flex items-start gap-2 px-2 py-1.5 text-muted"><Mark kind="lock" />Final assessment</p>
            : <ul><Item href={labHref(at, finalAssessment)} here={here.page === "final"} label="Final assessment" mark={mk(!!st?.final.passedAt)} tag="Required" /></ul>}
          {st?.final.passedAt && <ul><Item href={certificateHref(at)} here={here.page === "certificate"} label="Your certificate" mark="done" /></ul>}
        </li>
      </ol>
    </nav>
  );
}

/**
 * The course sidebar beside the page on wide screens; a "Course contents"
 * button above it on narrower ones (and on the test pages, which need the width).
 */
export function CourseShell({ nav, rail = true, children }: { nav: React.ReactNode; rail?: boolean; children: React.ReactNode }) {
  const drawer = (
    <details data-walk="course-nav" className={clsx("group mb-5 rounded-lg border border-line/30 bg-white", rail && "xl:hidden")}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 text-sm font-semibold">
        Course contents
        <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-180">⌄</span>
      </summary>
      <div className="max-h-[70vh] overflow-y-auto border-t border-line/25 p-2">{nav}</div>
    </details>
  );
  if (!rail) return <>{drawer}{children}</>;
  return (
    <div className="items-start gap-6 xl:grid xl:grid-cols-[17rem_minmax(0,1fr)]">
      <aside data-walk="course-nav" className="hidden rounded-lg border border-line/30 bg-white p-2 xl:sticky xl:top-6 xl:block xl:max-h-[calc(100vh-3rem)] xl:overflow-y-auto">{nav}</aside>
      <div className="min-w-0">{drawer}{children}</div>
    </div>
  );
}
