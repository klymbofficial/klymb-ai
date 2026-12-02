"use client";

import { useMemo, useState } from "react";
import type { Lang } from "@/data/system-design/types";
import { glossary, searchGlossary } from "@/lib/course-app";

const UI = {
  en: { search: "Search a word, like token or cache", count: (n: number) => `${n} ${n === 1 ? "word" : "words"}`, none: "No word matches. Try a shorter search.", day: (d: number[]) => `Day ${d.join(", ")}`, basics: "Basics", eg: "e.g." },
  hi: { search: "Koi word dhoondho, jaise token ya cache", count: (n: number) => `${n} words`, none: "Koi word match nahi hua. Chhota search try karo.", day: (d: number[]) => `Day ${d.join(", ")}`, basics: "Basics", eg: "jaise" },
};

/** Every technical word in the course, A–Z with search, in the lesson's language. */
export function Glossary({ lang }: { lang: Lang }) {
  const ui = UI[lang];
  const [q, setQ] = useState("");
  const all = useMemo(() => glossary(lang), [lang]);
  const shown = useMemo(() => searchGlossary(all, q), [all, q]);
  const searching = !!q.trim();
  return (
    <div className="flex flex-col gap-3 px-5 py-3.5 lg:p-3.5">
      <div className="sticky top-0 z-[1] -mx-5 bg-sd-bg px-5 pb-1 lg:-mx-3.5 lg:px-3.5">
        <input type="search" className="sd-input min-h-11" value={q} onChange={(e) => setQ(e.target.value)} placeholder={ui.search} aria-label={ui.search} />
        <span className="mt-1.5 block text-xs text-sd-n-700" aria-live="polite">{ui.count(shown.length)}</span>
      </div>
      {!shown.length && <p className="m-0 py-3 text-[13px] text-sd-n-700">{ui.none}</p>}
      <dl className="m-0 flex flex-col">
        {shown.map((e, i) => {
          const letter = e.term[0].toUpperCase();
          const newLetter = !searching && (i === 0 || shown[i - 1].term[0].toUpperCase() !== letter);
          return (
            <div key={e.term}>
              {newLetter && <div aria-hidden className="mt-3 mb-1 text-xs font-extrabold tracking-[0.12em] text-sd-accent-700 first:mt-0">{letter}</div>}
              <div className="flex flex-col gap-1 border-b border-sd-divider py-3">
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-[15px] font-extrabold">{e.term}</dt>
                  <span className="flex-none rounded-md bg-sd-n-300 px-1.5 py-px text-[11px] font-bold text-sd-ink">{e.days.length ? ui.day(e.days) : ui.basics}</span>
                </div>
                <dd className="m-0 text-sm leading-[1.45] text-sd-n-800">{e.what}</dd>
                <dd className="m-0 text-[13px] leading-[1.4] text-sd-n-700"><span className="font-semibold">{ui.eg}</span> {e.example}</dd>
              </div>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
