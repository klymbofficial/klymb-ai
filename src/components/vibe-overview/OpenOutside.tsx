"use client";

import { useState, type ReactNode } from "react";
import { externalBrowserUrl } from "@/lib/sd-offer";

/**
 * A button for someone reading this page inside Instagram or another app.
 * Google refuses to sign anyone in there, so instead of sending them to its
 * error it opens this same page in Chrome or Safari, where Buy works. If the
 * phone doesn't switch, it says how to do it by hand.
 */
export function OpenOutside({ className, children }: { className?: string; children: ReactNode }) {
  const [tried, setTried] = useState(false);
  const [copied, setCopied] = useState(false);

  function open() {
    setTried(true);
    const url = externalBrowserUrl(window.location.href, navigator.userAgent);
    if (url) window.location.href = url;
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button type="button" onClick={open} className={className}>{children}</button>
      {tried && (
        <p role="status" className="m-0 max-w-[40ch] text-[14px] leading-[1.45] font-semibold">
          Didn&apos;t open? Tap the ⋯ menu at the top and choose Open in browser, or{" "}
          <button type="button" onClick={() => void navigator.clipboard?.writeText(window.location.href).then(() => setCopied(true))} className="min-h-8 cursor-pointer font-bold underline underline-offset-2">
            {copied ? "link copied" : "copy the link"}
          </button>.
        </p>
      )}
    </div>
  );
}
