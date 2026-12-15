"use client";

import { useState } from "react";
import { signInForSubscription } from "@/app/(site)/subscription/actions";

/** Google sign-in that comes back to /subscription. Google refuses sign-in inside app webviews, so those are stopped before the trip. */
export function SubscriptionSignIn({ inApp }: { inApp: boolean }) {
  const [blocked, setBlocked] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <div className="grid gap-3.5">
      <p className="display text-[clamp(24px,2.4vw,32px)] leading-[1.05] tracking-[-0.03em]">Sign in to subscribe</p>
      <p className="text-[15px] leading-relaxed">Sign in with Google. Your subscription is tied to that account, and you come straight back here to pay.</p>
      <form action={signInForSubscription} onSubmit={(e) => { if (inApp) { e.preventDefault(); setBlocked(true); } }}>
        <button
          type="submit"
          className="flex min-w-60 items-center justify-between gap-4 rounded-full bg-red-strong px-5 py-3.5 font-extrabold text-white transition-colors hover:bg-red-press active:scale-[0.99]"
        >
          Continue with Google
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
        </button>
      </form>
      {blocked && (
        <div role="alert" className="flex flex-col gap-2 border-2 border-error bg-error-tint p-3 text-sm font-semibold text-error">
          Google sign-in doesn&apos;t work inside this app. Open the ⋯ menu and choose Open in Chrome or Open in Safari.
          <button type="button" onClick={() => void navigator.clipboard?.writeText(window.location.href).then(() => setCopied(true))} className="self-start underline underline-offset-2">
            {copied ? "Link copied" : "Copy the link"}
          </button>
        </div>
      )}
    </div>
  );
}
