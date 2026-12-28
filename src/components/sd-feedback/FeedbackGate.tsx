"use client";

import "./feedback.css";
import { useState } from "react";
import { feedbackSignIn, feedbackSwitchAccount } from "@/app/(course)/learn/system-design/feedback/actions";
import { GoogleMark } from "@/components/ui/GoogleMark";
import { externalBrowserUrl } from "@/lib/sd-offer";

/** Signed out, or signed in with an email that isn't enrolled: how to get in. `retry`: enrolled, but the page couldn't load. */
export function FeedbackGate({ email, inApp, retry = false }: { email: string | null; inApp: boolean; retry?: boolean }) {
  const [copied, setCopied] = useState(false);
  const open = () => { const url = externalBrowserUrl(window.location.href, navigator.userAgent); if (url) window.location.href = url; };
  const copy = () => { void navigator.clipboard?.writeText(window.location.href).then(() => setCopied(true), () => {}); };
  return (
    <main className="fb flex flex-col items-center justify-center py-10 pr-4 pl-9 sm:px-10">
      <div className="fb-box flex w-full max-w-md flex-col gap-4 p-6 [--c:var(--fb-blue)] sm:p-8">
        <p className="m-0 text-sm font-extrabold text-(--fb-dim)">Klymb.ai · System Design</p>
        <h1 className="m-0 text-3xl">{retry ? "This page could not load" : email ? "This email is not enrolled" : "Tell us how the course is going"}</h1>
        {retry ? (
          <>
            <p className="m-0 text-base leading-normal">Something went wrong on our side. Please try again in a minute.</p>
            <button type="button" onClick={() => window.location.reload()} className="fb-main min-h-13 px-5 text-base">Try again</button>
          </>
        ) : email ? (
          <>
            <p className="m-0 text-base leading-normal">You are signed in as <b className="[overflow-wrap:anywhere]">{email}</b>. This page is only for System Design learners. Please use the email you enrolled with.</p>
            <form action={feedbackSwitchAccount}><button type="submit" className="fb-main min-h-13 w-full px-5 text-base">Use another email</button></form>
            <p className="m-0 text-sm leading-normal text-(--fb-dim)">Enrolled with this one? Write to <a href="mailto:team@klymb.ai" className="font-bold underline underline-offset-2">team@klymb.ai</a>.</p>
          </>
        ) : inApp ? (
          <>
            <p className="m-0 text-base leading-normal">Google sign-in does not work inside this app. Please open this page in Chrome or Safari.</p>
            <button type="button" onClick={open} className="fb-main min-h-13 px-5 text-base">Open in browser</button>
            <button type="button" onClick={copy} className="min-h-11 border-0 bg-transparent text-sm font-bold underline underline-offset-2">{copied ? "Link copied" : "Copy the link"}</button>
          </>
        ) : (
          <>
            <p className="m-0 text-base leading-normal">Seven quick questions, about two minutes. Sign in with the email you enrolled with.</p>
            <form action={feedbackSignIn}>
              <button type="submit" className="fb-box flex min-h-13 w-full items-center justify-center gap-3 px-5 text-base font-extrabold [--c:var(--fb-ink)]"><GoogleMark />Continue with Google</button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
