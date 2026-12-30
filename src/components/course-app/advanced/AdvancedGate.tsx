"use client";

import Link from "next/link";
import { useState } from "react";
import { advancedSignIn, advancedSwitchAccount } from "@/app/(course)/learn/system-design/advanced/actions";
import { GoogleMark } from "@/components/ui/GoogleMark";
import { ADVANCED_TITLE } from "@/data/system-design/advanced";
import { SD_OFFER, externalBrowserUrl } from "@/lib/sd-offer";

/** Signed out, or signed in without the Advanced course: how to get in. `retry`: it couldn't be checked. `offer`: buying now still includes it. */
export function AdvancedGate({ email, inApp, offer, retry = false }: { email: string | null; inApp: boolean; offer: boolean; retry?: boolean }) {
  const [copied, setCopied] = useState(false);
  const open = () => { const url = externalBrowserUrl(window.location.href, navigator.userAgent); if (url) window.location.href = url; };
  const copy = () => { void navigator.clipboard?.writeText(window.location.href).then(() => setCopied(true), () => {}); };
  const main = "sd-btn sd-btn-primary h-[52px] w-full text-base";
  const text = "m-0 text-base leading-normal";
  return (
    <section className="flex w-full max-w-[440px] flex-col gap-4 rounded-2xl bg-sd-surface p-5">
      {retry ? (
        <>
          <h2 className="m-0 text-xl">This page could not load</h2>
          <p className={text}>Something went wrong on our side. Please try again in a minute.</p>
          <button type="button" onClick={() => window.location.reload()} className={main}>Try again</button>
        </>
      ) : email ? (
        <>
          <h2 className="m-0 text-xl">This email does not have the Advanced course</h2>
          <p className={text}>You are signed in as <b className="[overflow-wrap:anywhere]">{email}</b>. {ADVANCED_TITLE} comes with System Design Essentials bought by {SD_OFFER.endsLabel}.</p>
          <form action={advancedSwitchAccount}><button type="submit" className={main}>Use another email</button></form>
          {offer && <Link href="/system-design" className="text-sm font-bold underline underline-offset-4">See System Design Essentials</Link>}
          <p className="m-0 text-sm text-sd-n-700">Bought it with this email? Write to <a href="mailto:team@klymb.ai" className="font-bold underline underline-offset-2">team@klymb.ai</a>.</p>
        </>
      ) : inApp ? (
        <>
          <h2 className="m-0 text-xl">Open this page in your browser</h2>
          <p className={text}>Google sign-in does not work inside this app. Please open this page in Chrome or Safari.</p>
          <button type="button" onClick={open} className={main}>Open in browser</button>
          <button type="button" onClick={copy} className="min-h-11 cursor-pointer text-sm font-bold underline underline-offset-4">{copied ? "Link copied" : "Copy the link"}</button>
        </>
      ) : (
        <>
          <h2 className="m-0 text-xl">Sign in to open the lessons</h2>
          <p className={text}>Use the email you bought System Design Essentials with.</p>
          <form action={advancedSignIn}><button type="submit" className="sd-btn h-[52px] w-full gap-3 border-2 border-sd-ink bg-white text-base text-sd-ink"><GoogleMark />Continue with Google</button></form>
        </>
      )}
    </section>
  );
}
