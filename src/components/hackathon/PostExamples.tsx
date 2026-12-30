"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export interface PostExample {
  /** What kind of post it is: "Show the demo". */
  title: string;
  hint: string;
  /** The post itself. [Square brackets] are the parts to fill in. */
  text: string;
}

/** The example with its blanks and tags picked out, as LinkedIn would colour a tag. */
function Marked({ text }: { text: string }) {
  return text.split(/(\[[^\]]+\]|[@#][A-Za-z.]*[A-Za-z])/).map((part, i) =>
    part.startsWith("[") ? <mark key={i}>{part}</mark> : /^[@#]/.test(part) ? <b key={i}>{part}</b> : part);
}

/** Example LinkedIn posts, each with a button that copies it. */
export function PostExamples({ examples }: { examples: PostExample[] }) {
  const [copied, setCopied] = useState<{ title: string; ok: boolean } | null>(null);
  const copy = (e: PostExample) => {
    const done = (ok: boolean) => { setCopied({ title: e.title, ok }); setTimeout(() => setCopied(null), 2500); };
    if (!navigator.clipboard) return done(false);
    navigator.clipboard.writeText(e.text).then(() => done(true), () => done(false));
  };
  return (
    <ul className="pw-examples">
      {examples.map((e) => {
        const mine = copied?.title === e.title ? copied : null;
        return (
          <li key={e.title} className="pw-example">
            <h3>{e.title}</h3>
            <p className="pw-example__hint">{e.hint}</p>
            <div className="pw-li">
              <div className="pw-li__who"><span className="pw-li__face" aria-hidden="true" /><span><strong>You</strong><small>Your headline · Now</small></span></div>
              <p className="pw-li__text"><Marked text={e.text} /></p>
            </div>
            <button type="button" onClick={() => copy(e)} className="pw-copy" aria-label={`Copy the example: ${e.title}`}>
              {mine?.ok ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
              <span aria-live="polite">{mine ? (mine.ok ? "Copied" : "Couldn\u2019t copy. Select the text instead") : "Copy this post"}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
