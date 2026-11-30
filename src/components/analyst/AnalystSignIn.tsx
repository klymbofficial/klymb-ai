"use client";

import { useState } from "react";
import { GoogleMark } from "@/components/ui/GoogleMark";
import { signInForAnalyst } from "@/app/(site)/courses/data-analyst/actions";

/** Google sign-in that comes back to the join page. Google refuses sign-in inside app webviews, so those are stopped before the trip. */
export function AnalystSignIn({ inApp }: { inApp: boolean }) {
  const [blocked, setBlocked] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <div className="card max-w-xl p-6 sm:p-8">
      <h2 className="display text-2xl">Sign in to join</h2>
      <p className="mt-2 text-sm text-muted">Use the Google account you want the course to open for. It holds your place.</p>
      <form action={signInForAnalyst} onSubmit={(e) => { if (inApp) { e.preventDefault(); setBlocked(true); } }} className="mt-6">
        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-line/50 bg-white px-4 py-3 text-sm font-bold text-ink shadow-card transition-colors hover:bg-surface"
        >
          <GoogleMark />
          Continue with Google
        </button>
      </form>
      {blocked && (
        <div role="alert" className="mt-4 flex flex-col gap-2 border-2 border-error bg-error-tint p-3 text-sm font-semibold text-error">
          Google sign-in doesn&apos;t work inside this app. Open the ⋯ menu and choose Open in Chrome or Open in Safari.
          <button type="button" onClick={() => void navigator.clipboard?.writeText(window.location.href).then(() => setCopied(true))} className="self-start underline underline-offset-2">
            {copied ? "Link copied" : "Copy the link"}
          </button>
        </div>
      )}
    </div>
  );
}
