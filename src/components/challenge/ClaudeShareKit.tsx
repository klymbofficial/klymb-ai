"use client";

import { useEffect, useRef, useState } from "react";
import { claudeGroupLink } from "@/app/(register)/register/start-challenge";
import { LINKEDIN_CAPTION, POSTER_PROMPT } from "./claude-share";

/** A block of text to copy. If the clipboard is blocked, it's left selected to copy by hand. */
function CopyBlock({ label, value }: { label: string; value: string }) {
  const text = useRef<HTMLPreElement>(null);
  const [state, setState] = useState<"" | "copied" | "failed">("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
      window.setTimeout(() => setState(""), 2000);
    } catch {
      if (text.current) window.getSelection()?.selectAllChildren(text.current);
      setState("failed");
    }
  };
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-extrabold tracking-[0.12em] text-muted uppercase">{label}</span>
        <button type="button" onClick={copy} aria-label={`Copy the ${label.toLowerCase()}`} className="inline-flex min-h-10 items-center rounded-lg bg-ink px-4 text-sm font-bold text-white hover:bg-red-deep">
          {state === "copied" ? "✓ Copied" : "Copy"}
        </button>
      </div>
      <pre ref={text} className="max-h-44 overflow-auto rounded-xl border border-ink/10 bg-ink/[0.03] p-3 text-[13px] leading-relaxed whitespace-pre-wrap text-ink">{value}</pre>
      <p role="status" className="text-xs text-muted empty:hidden">{state === "failed" ? "Couldn't copy that. It's selected, so copy it by hand." : ""}</p>
    </div>
  );
}

/**
 * After enrolling on the Claude bootcamp: join the learners' WhatsApp group,
 * then make an "I'm joining" poster from a photo and post it on LinkedIn and
 * in the group. `group` comes from the server for an enrolled learner; left
 * out, it is asked for, and the button only shows if the server says they're in.
 * `bare` drops the card and heading, for a page that puts it in a card of its own (Day 0).
 */
export function ClaudeShareKit({ group: given, className = "", bare = false }: { group?: string | null; className?: string; bare?: boolean }) {
  const [group, setGroup] = useState<string | null>(given ?? null);
  useEffect(() => {
    if (given !== undefined) return;
    let live = true;
    claudeGroupLink().then((g) => { if (live) setGroup(g); }).catch(() => {});
    return () => { live = false; };
  }, [given]);

  const Wrap = bare ? "div" : "section";
  return (
    <Wrap
      aria-labelledby={bare ? undefined : "claude-share-title"}
      className={bare ? `text-ink ${className}` : `rounded-2xl border border-ink/10 bg-white p-5 text-ink shadow-[0_10px_30px_-18px_rgba(0,0,0,0.35)] sm:p-7 ${className}`}
    >
      {!bare && (
        <>
          <p className="text-xs font-extrabold tracking-[0.14em] text-red-deep uppercase">You&apos;re in. Two quick things</p>
          <h2 id="claude-share-title" className="mt-2 text-2xl font-extrabold sm:text-3xl">Join the group, then tell your network.</h2>
        </>
      )}

      <div className={`${bare ? "" : "mt-5 "}flex flex-col gap-3 rounded-xl bg-[#e9f8ef] p-4 sm:flex-row sm:items-center sm:justify-between`}>
        <div>
          <p className="font-bold">1. Join the bootcamp WhatsApp group</p>
          <p className="text-sm text-muted">Updates, help and other learners, all in one place.</p>
        </div>
        {group ? (
          <a href={group} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 flex-none items-center justify-center rounded-lg bg-[#1f9d55] px-5 font-bold text-white hover:bg-[#178246]">
            Join the WhatsApp group
          </a>
        ) : (
          <span className="text-sm text-muted">Loading the link…</span>
        )}
      </div>

      <div className="mt-6">
        <p className="font-bold">2. Share that you&apos;re joining, on LinkedIn and in the group</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted">
          <li>Open ChatGPT or Gemini and upload a clear photo of yourself.</li>
          <li>Paste the poster prompt below and send it. If any text comes out misspelled, ask it to fix the spelling exactly as written.</li>
          <li>Post the poster on LinkedIn with the caption below, and tag Klymb.ai.</li>
          <li>Drop your poster in the WhatsApp group too.</li>
        </ol>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <CopyBlock label="Poster prompt" value={POSTER_PROMPT} />
        <CopyBlock label="LinkedIn caption" value={LINKEDIN_CAPTION} />
      </div>

      <a href="https://www.linkedin.com/feed/?shareActive=true" target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0a66c2] px-5 font-bold text-white hover:bg-[#0954a0]">
        Open LinkedIn to post
      </a>
    </Wrap>
  );
}
