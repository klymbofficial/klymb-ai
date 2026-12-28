"use client";

import { useState, useTransition } from "react";
import { sendHackathonCertificates, testHackathonCertificates } from "@/app/admin/hackathon-certificate-actions";

export interface NameToCorrect {
  id: string;
  /** What they typed when they registered. */
  registered: string;
  team: string;
  says: string;
  /** Our guess at the name in it. */
  suggestion: string;
}

const BUTTON = "min-h-11 rounded-lg px-4 py-2.5 text-sm font-bold disabled:opacity-50";

/** Corrects the names that can't be printed, tests on the owner's own inbox, then sends to everyone still waiting, after a confirm. */
export function HackathonCertificateSend({ slug, left, names }: { slug: string; /** People whose email hasn't gone out. */ left: number; names: NameToCorrect[] }) {
  const [typed, setTyped] = useState(() => Object.fromEntries(names.map((n) => [n.id, n.suggestion])));
  const [busy, start] = useTransition();
  const [doing, setDoing] = useState<"test" | "send" | null>(null);
  const [message, setMessage] = useState("");
  const people = `${left} ${left === 1 ? "person" : "people"}`;

  function test() {
    setDoing("test");
    setMessage("");
    start(async () => setMessage((await testHackathonCertificates(slug)).message));
  }

  function send() {
    if (!window.confirm(`This emails ${people} their certificate now. It can't be undone. Go ahead?`)) return;
    setDoing("send");
    setMessage("");
    start(async () => {
      const r = await sendHackathonCertificates(slug, typed);
      setMessage(!r.ok ? r.message : [
        `Sent to ${r.emailed} ${r.emailed === 1 ? "person" : "people"}.`,
        r.skipped.length ? `Not delivered, because the address bounced or unsubscribed: ${r.skipped.join(", ")}.` : "",
        r.failed ? `${r.failed} didn't go out. Press Send again to retry them.` : "",
        r.left ? `${r.left} still to send. Press Send again.` : "",
      ].filter(Boolean).join(" "));
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {names.length > 0 && (
        <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
          <legend className="mb-1 p-0 text-sm">{names.length === 1 ? "One name" : `${names.length} names`} can&apos;t be printed as typed. Check what we&apos;ll print instead:</legend>
          {names.map((n) => (
            <label key={n.id} className="grid gap-1 text-sm sm:grid-cols-[1fr_16rem] sm:items-center sm:gap-4">
              <span><span className="font-bold">{n.registered}</span> · {n.team} · {n.says}</span>
              <input value={typed[n.id] ?? ""} onChange={(e) => setTyped({ ...typed, [n.id]: e.target.value })} maxLength={80} autoComplete="off" className="min-h-11 rounded-lg border border-line bg-white px-3 text-base font-bold" />
            </label>
          ))}
        </fieldset>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={busy} onClick={test} className={`${BUTTON} border border-line/60 bg-white hover:bg-ink hover:text-paper`}>{busy && doing === "test" ? "Sending the test…" : "Email me a test"}</button>
        <button type="button" disabled={busy || left === 0} onClick={send} className={`${BUTTON} bg-red-strong text-white hover:bg-red-press`}>{busy && doing === "send" ? "Sending…" : left ? `Send to ${people}` : "Everyone has theirs"}</button>
      </div>
      <p role="status" className="m-0 min-h-5 text-sm">{message}</p>
    </div>
  );
}
