import clsx from "clsx";
import { PANEL } from "@/components/company/HiringParts";
import { OutlineRow } from "@/components/company/learn/LearnerParts";
import { OutlineScroll } from "@/components/company/learn/OutlineScroll";
import type { OutlineItem, OutlineModule } from "@/data/genai-rag/outline";

const ICON = { done: "✓", now: "▶", open: "", closed: "" } as const;

function Row({ item, current }: { item: OutlineItem; current?: boolean }) {
  return (
    <OutlineRow
      href={item.href} mark={item.mark} icon={ICON[item.mark]} title={item.title} sub={item.sub} current={current} wrap
      right={item.right && <span className={clsx("shrink-0 text-sm", item.mark === "done" ? "tabular-nums text-[#14532d]" : item.mark === "now" ? "font-bold text-red-strong" : "text-muted")}>{item.right}</span>}
    />
  );
}

/** The whole course as a checklist, one panel per module, like System Design's. */
export function CourseSyllabus({ outline }: { outline: OutlineModule[] }) {
  return (
    <div className="flex flex-col gap-4">
      {outline.map(m => (
        <section key={m.id} aria-labelledby={`mod-${m.id}`} className={PANEL}>
          <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line/25 px-4 py-3">
            <h3 id={`mod-${m.id}`} className="font-bold">Module {m.id} · {m.title}</h3>
            <span className="text-sm text-muted">{m.status}</span>
          </header>
          <ol>{m.items.map(item => <Row key={item.key} item={item} />)}</ol>
        </section>
      ))}
    </div>
  );
}

/** The same list beside a lesson, scrolling on its own and opening at this one. */
export function CourseOutline({ outline, module, section, note }: { outline: OutlineModule[]; module: string; section: string; note: string }) {
  return (
    <nav aria-label="Course contents" data-walk="course-nav" className={clsx(PANEL, "overflow-hidden")}>
      <header className="flex items-baseline justify-between gap-2 border-b border-line/25 px-4 py-3">
        <p className="font-bold">Course content</p>
        <p className="text-xs text-muted">{note}</p>
      </header>
      <OutlineScroll className="max-h-[min(70vh,34rem)] overflow-y-auto overscroll-contain">
        {outline.map(m => (
          <section key={m.id} aria-labelledby={`outline-${m.id}`}>
            <h3 id={`outline-${m.id}`} className="sticky top-0 z-[1] border-b border-line/20 bg-slate-50 px-4 py-2 text-xs font-bold uppercase tracking-wide text-muted">Module {m.id} · {m.title}</h3>
            <ol>{m.items.map(item => <Row key={item.key} item={item} current={m.id === module && item.key === section} />)}</ol>
          </section>
        ))}
      </OutlineScroll>
    </nav>
  );
}
