"use client";

import { useId, useState } from "react";
import { meaningOf } from "@/data/trust-ops/glossary";

/**
 * "What do these mean?" beside a set of answers (user, 17 Dec: plain-word
 * help on terms): opens a short list of the meanings the course has for
 * them. Shows only when at least two of the answers have one.
 */
export function TermHelp({ labels }: { labels: string[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const terms = labels.flatMap((l) => { const m = meaningOf(l); return m ? [{ l, m }] : []; });
  if (terms.length < 2) return null;
  return (
    <div className="mt-1.5">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-8 items-center gap-1.5 text-xs font-semibold text-[#1f4fd1] underline-offset-4 hover:underline">
        <span aria-hidden="true" className="grid size-4 place-items-center rounded-full border border-current text-[10px]">?</span>
        {open ? "Hide the meanings" : "What do these mean?"}
      </button>
      {open && (
        <dl id={id} className="mt-1.5 grid gap-x-3 gap-y-1 rounded-md bg-[#f2f5fd] p-3 text-xs leading-5 sm:grid-cols-[max-content_minmax(0,1fr)]">
          {terms.map(({ l, m }) => <div key={l} className="contents"><dt className="font-bold">{l}</dt><dd className="mb-1 text-ink/80 sm:mb-0">{m}</dd></div>)}
        </dl>
      )}
    </div>
  );
}
