import clsx from "clsx";
import { Fragment } from "react";
import { Inline } from "@/components/company/learn/trust-ops/Inline";
import { KnowledgeCheck } from "@/components/company/learn/trust-ops/KnowledgeCheck";
import type { LessonBlock } from "@/data/trust-ops/lesson-types";

/** A lesson's reading, from the workbook (user, 17 Dec): headings, text, lists, tables, tips, knowledge checks. */
export function LessonBlocks({ blocks }: { blocks: readonly LessonBlock[] }) {
  return <div className="flex flex-col gap-4">{blocks.map((b, i) => <Block key={i} b={b} first={i === 0} />)}</div>;
}

function Block({ b, first }: { b: LessonBlock; first: boolean }) {
  switch (b.type) {
    case "h":
      return <h2 className={clsx("text-xl font-bold text-balance", !first && "mt-4")}>{b.text}</h2>;
    case "h3":
      return <h3 className="mt-1 font-bold">{b.text}</h3>;
    case "p":
      return <p className="leading-7"><Inline text={b.text} /></p>;
    case "ul":
      return <ul className="flex list-disc flex-col gap-1.5 pl-5 leading-7 marker:text-red-strong">{b.items.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ul>;
    case "ol":
      return <ol start={b.start} className="flex list-decimal flex-col gap-1.5 pl-6 leading-7 marker:font-bold marker:text-red-strong">{b.items.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ol>;
    case "code":
      return <pre className="overflow-x-auto whitespace-pre-wrap rounded-md bg-slate-50 p-4 font-mono text-sm leading-6">{b.text}</pre>;
    case "callout":
      return <aside className="rounded-md border-l-4 border-red-strong bg-red-tint/60 p-4 text-sm leading-6"><Inline text={b.text} /></aside>;
    case "table":
      return (
        <div className="overflow-x-auto rounded-md border border-line/30">
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            {b.head && <thead className="bg-ink text-white"><tr>{b.head.map((h, i) => <th key={i} scope="col" className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>}
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i} className="border-t border-line/20 align-top even:bg-slate-50">
                  {r.map((c, j) => <td key={j} className={clsx("px-3 py-2 leading-6", !c && "h-10")}>{c ? <Inline text={c} /> : <span className="sr-only">(blank)</span>}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "kc":
      return <KnowledgeCheck no={b.no} questions={b.questions} />;
    case "details":
      // The browser can toggle the native open attribute before React hydrates.
      return (
        <details suppressHydrationWarning className="group rounded-md border border-line/30 bg-white">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 font-semibold">
            {b.title}
            <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-180">⌄</span>
          </summary>
          <div className="border-t border-line/25 p-4"><LessonBlocks blocks={b.blocks} /></div>
        </details>
      );
    default:
      return <Fragment />;
  }
}
