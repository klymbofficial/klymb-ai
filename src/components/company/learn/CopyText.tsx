"use client";

import { useState } from "react";

/** Copies a block of text, saying so for a moment. */
export function CopyText({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 2000);
        } catch {
          setDone(false);
        }
      }}
      className="inline-flex min-h-9 items-center rounded-md border-2 border-ink bg-white px-3 text-xs font-bold text-ink hover:bg-ink hover:text-paper"
    >
      <span aria-live="polite">{done ? "Copied" : label}</span>
    </button>
  );
}
