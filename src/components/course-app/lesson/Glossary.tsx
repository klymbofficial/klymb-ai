"use client";

import { useMemo, useState } from "react";
import type { Lang } from "@/data/system-design/types";
import clsx from "clsx";
import { dayGlossary, dayOf, glossary, searchGlossary, type GlossaryEntry } from "@/lib/course-app";

const UI = {
  en: { all: "All words", taught: "Taught today", used: "Basics used today", nothing: "This day has no words of its own yet.", search: "Search all words, like token or cache", count: (n: number) => `${n} ${n === 1 ? "word" : "words"}`, none: "No word matches. Try a shorter search.", day: (d: number[]) => `Day ${d.join(", ")}`, basics: "Basics", eg: "e.g." },
  hi: { all: "Saare words", taught: "Aaj sikhaye gaye", used: "Aaj use hue basics", nothing: "Is din ke apne words abhi nahi hain.", search: "Saare words mein dhoondho, jaise token ya cache", count: (n: number) => `${n} words`, none: "Koi word match nahi hua. Chhota search try karo.", day: (d: number[]) => `Day ${d.join(", ")}`, basics: "Basics", eg: "jaise" },
};

/** One word: what it is, an example, and the day that teaches it. */
function Entry({ e, ui }: { e: GlossaryEntry; ui: (typeof UI)["en"] }) {
  return (
    <div className="flex flex-col gap-1 border-b border-sd-divider py-3">
      <div className="flex items-baseline justify-between gap-2">
        <dt className="text-[15px] font-extrabold">{e.term}</dt>
        <span className="flex-none rounded-md bg-sd-n-300 px-1.5 py-px text-[11px] font-bold text-sd-ink">{e.days.length ? ui.day(e.days) : ui.basics}</span>
      </div>
      <dd className="m-0 text-sm leading-[1.45] text-sd-n-800">{e.what}</dd>
      <dd className="m-0 text-[13px] leading-[1.4] text-sd-n-700"><span className="font-semibold">{ui.eg}</span> {e.example}</dd>
    </div>
  );
}

const Heading = ({ children }: { children: string }) => <div className="mt-3 mb-1 text-xs font-extrabold tracking-[0.12em] text-sd-accent-700 uppercase first:mt-0">{children}</div>;

/**
 * Every technical word in the course, in the lesson's language. In a lesson it
 * opens on that day: the words it teaches, then the basics it mentions. "All
 * words" is the whole list A–Z, and searching always looks through all of it.
 */
export function Glossary({ id, lang }: { id: string; lang: Lang }) {
  const ui = UI[lang];
  const day = dayOf(id);
  const [view, setView] = useState<"day" | "all">(day ? "day" : "all");
  const [q, setQ] = useState("");
  const all = useMemo(() => glossary(lang), [lang]);
  const today = useMemo(() => dayGlossary(id, lang), [id, lang]);
  const searching = !!q.trim();
  const shown = useMemo(() => searchGlossary(all, q), [all, q]);
  const onDay = view === "day" && !searching && !!day;
  const count = onDay ? today.taught.length + today.basics.length : shown.length;
  return (
    <div className="flex flex-col gap-3 px-5 py-3.5 lg:p-3.5">
      <div className="sticky top-0 z-[1] -mx-5 flex flex-col gap-2 bg-sd-bg px-5 pb-1 lg:-mx-3.5 lg:px-3.5">
        {day && !searching && (
          <div role="tablist" aria-label="Glossary words" className="grid grid-cols-2 gap-1">
            {([["day", `Day ${day.day}`], ["all", ui.all]] as const).map(([v, label]) => (
              <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)}
                className={clsx("h-9 cursor-pointer rounded-lg border-2 text-[13px] font-extrabold", view === v ? "border-sd-ink bg-sd-ink text-sd-bg" : "border-sd-divider text-sd-n-800 hover:border-sd-n-600")}>
                {label}
              </button>
            ))}
          </div>
        )}
        <input type="search" className="sd-input min-h-11" value={q} onChange={(e) => setQ(e.target.value)} placeholder={ui.search} aria-label={ui.search} />
        <span className="block text-xs text-sd-n-700" aria-live="polite">{ui.count(count)}</span>
      </div>
      {onDay ? (
        <dl className="m-0 flex flex-col">
          {!today.taught.length && !today.basics.length && <p className="m-0 py-3 text-[13px] text-sd-n-700">{ui.nothing}</p>}
          {today.taught.length > 0 && <Heading>{ui.taught}</Heading>}
          {today.taught.map((e) => <Entry key={e.term} e={e} ui={ui} />)}
          {today.basics.length > 0 && <Heading>{ui.used}</Heading>}
          {today.basics.map((e) => <Entry key={e.term} e={e} ui={ui} />)}
        </dl>
      ) : (
        <>
          {!shown.length && <p className="m-0 py-3 text-[13px] text-sd-n-700">{ui.none}</p>}
          <dl className="m-0 flex flex-col">
            {shown.map((e, i) => {
              const letter = e.term[0].toUpperCase();
              const newLetter = !searching && (i === 0 || shown[i - 1].term[0].toUpperCase() !== letter);
              return (
                <div key={e.term}>
                  {newLetter && <div aria-hidden className="mt-3 mb-1 text-xs font-extrabold tracking-[0.12em] text-sd-accent-700 first:mt-0">{letter}</div>}
                  <Entry e={e} ui={ui} />
                </div>
              );
            })}
          </dl>
        </>
      )}
    </div>
  );
}
