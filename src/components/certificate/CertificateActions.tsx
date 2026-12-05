"use client";

import { useState } from "react";

const PRIMARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border-2 border-red-strong bg-red-strong px-4 text-sm font-bold text-white hover:border-red-press hover:bg-red-press";
const SECONDARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border-2 border-ink bg-white px-4 text-sm font-bold text-ink hover:bg-ink hover:text-paper";

/** Download (the print window's "Save as PDF"), add to LinkedIn, and copy the public check link. */
export function CertificateActions({ linkedInUrl, verifyUrl }: { linkedInUrl: string; verifyUrl: string }) {
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => window.print()} className={PRIMARY}>Download PDF</button>
        <a href={linkedInUrl} target="_blank" rel="noopener noreferrer" className={SECONDARY}>Add to LinkedIn profile</a>
        <button type="button" onClick={copy} className={SECONDARY}>Copy check link</button>
      </div>
      <p role="status" className="m-0 min-h-5 text-sm text-muted">
        {copied === "ok" ? "Link copied. Anyone with it can check your certificate." : copied === "fail" ? `Copy this link: ${verifyUrl}` : ""}
      </p>
    </div>
  );
}
