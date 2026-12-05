"use client";

import { useState, useTransition } from "react";
import { sendCatchupCertificates, type CatchupResult } from "@/app/admin/certificate-actions";

/** The one button that issues and emails the catch-up certificates, after a confirm. */
export function CertificateCatchupSend({ count, retry = 0 }: { count: number; /** Issued earlier, email not sent yet. */ retry?: number }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<CatchupResult | null>(null);

  function send() {
    const resend = Math.min(retry, 40);
    const batch = Math.min(count, 40 - resend);
    const parts = [batch ? `issue ${batch} certificate${batch === 1 ? "" : "s"} and email ${batch === 1 ? "that learner" : "them"}` : "", resend ? `send ${resend} email${resend === 1 ? "" : "s"} that failed before` : ""].filter(Boolean);
    if (!window.confirm(`This will ${parts.join(" and ")}. It can't be undone. Go ahead?`)) return;
    start(async () => setResult(await sendCatchupCertificates()));
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button type="button" disabled={pending || count + retry === 0} onClick={send} className="rounded-lg bg-red-strong px-4 py-2.5 text-sm font-bold text-white hover:bg-red-press disabled:opacity-50">
        {pending ? "Sending…" : count + retry > 40 ? `Send the next 40 of ${count + retry}` : count ? `Send to ${count} learner${count === 1 ? "" : "s"}${retry ? ` (+${retry} retry)` : ""}` : retry ? `Retry ${retry} email${retry === 1 ? "" : "s"}` : "Nothing to send"}
      </button>
      <p role="status" className="m-0 min-h-5 text-sm">
        {result && (result.ok
          ? `Issued ${result.issued}, emailed ${result.emailed}${result.failed ? `, ${result.failed} failed (see the server log)` : ""}.${result.left ? ` ${result.left} still to send: press again.` : ""}`
          : result.message)}
      </p>
    </div>
  );
}
