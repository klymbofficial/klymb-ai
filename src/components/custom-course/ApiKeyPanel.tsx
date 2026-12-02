"use client";

import { useState, useTransition } from "react";
import { issueKeyAction, revokeKeyAction } from "@/app/org/[slug]/(workspace)/settings/api/actions";
import { BTN_PRIMARY, BTN_SECONDARY } from "@/components/company/HiringParts";
import type { KeyInfo } from "@/lib/custom-course/api-key";

/** The key's last 4 characters, and buttons to issue a new one (shown once) or turn it off. */
export function ApiKeyPanel({ slug, info }: { slug: string; info: KeyInfo | null }) {
  const [key, setKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState<"issue" | "revoke" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const issue = () => start(async () => {
    const r = await issueKeyAction(slug);
    setConfirm(null);
    if (r.ok) { setKey(r.key); setCopied(false); setError(null); } else setError(r.error);
  });

  return (
    <div className="space-y-4">
      {key ? (
        <div className="rounded-md border border-[#14532d]/30 bg-[#e4f2ec] p-4">
          <p className="text-sm font-bold text-[#14532d]">Copy your key now — it won&apos;t be shown again.</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 break-all rounded bg-white px-3 py-2 font-mono text-xs">{key}</code>
            <button type="button" onClick={() => { void navigator.clipboard.writeText(key); setCopied(true); }} className={BTN_SECONDARY}>{copied ? "Copied" : "Copy"}</button>
          </div>
          <p className="mt-2 text-xs text-[#14532d]">Keep it on your server. Anyone with it can order and read your company&apos;s courses.</p>
        </div>
      ) : info ? (
        <p className="text-sm">Active key ending in <code className="rounded bg-surface px-1.5 py-0.5 font-mono">…{info.last4}</code>, made {new Date(info.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}{info.last_used_at ? `, last used ${new Date(info.last_used_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : ", not used yet"}.</p>
      ) : (
        <p className="text-sm text-muted">No key yet. Only a fingerprint of the key is kept: you&apos;ll see the key once, when it&apos;s made.</p>
      )}

      {confirm ? (
        <div role="alertdialog" className="rounded-md bg-[#fdf1e7] p-4 text-sm text-[#6b3300]">
          <p className="font-semibold">{confirm === "issue" ? "Make a new key? The current one stops working at once." : "Turn off the key? Calls using it will be refused at once."}</p>
          <div className="mt-3 flex gap-2">
            <button type="button" disabled={pending} onClick={confirm === "issue" ? issue : () => start(async () => { const r = await revokeKeyAction(slug); setConfirm(null); if (!r.ok) setError(r.error ?? "Failed."); else setKey(null); })} className={BTN_PRIMARY}>
              {confirm === "issue" ? "Make new key" : "Turn off"}
            </button>
            <button type="button" onClick={() => setConfirm(null)} className={BTN_SECONDARY}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={pending} onClick={info || key ? () => setConfirm("issue") : issue} className={BTN_PRIMARY}>{info || key ? "Issue a new key" : "Create a key"}</button>
          {(info || key) && <button type="button" onClick={() => setConfirm("revoke")} className={BTN_SECONDARY}>Turn off</button>}
        </div>
      )}
      {error && <p role="alert" className="text-sm font-semibold text-error">{error}</p>}
    </div>
  );
}
