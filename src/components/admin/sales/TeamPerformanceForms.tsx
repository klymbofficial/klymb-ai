"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { moveOpenLeads, saveRepDailyOutreach, saveRepTarget } from "@/app/admin/sales-team-actions";
import { input } from "@/components/admin/sales/styles";

const button = "bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-paper disabled:opacity-50";

/** An intern's sign-up target for one month. Clearing the box removes it. */
export function RepTargetForm({ email, month, monthLabel, initial }: { email: string; month: string; monthLabel: string; initial: number | null }) {
  const router = useRouter();
  const [value, setValue] = useState(initial === null ? "" : String(initial));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setMsg(null);
        const r = await saveRepTarget(email, month, value);
        setBusy(false);
        if (!r.ok) return setMsg({ ok: false, text: r.message });
        setMsg({ ok: true, text: value.trim() ? "Saved." : "Target cleared." });
        router.refresh();
      }}
    >
      <label className="flex flex-col gap-1 text-xs font-bold">
        Sign-ups target, {monthLabel}
        <input inputMode="numeric" pattern="[0-9]*" value={value} onChange={(e) => setValue(e.target.value)} placeholder="e.g. 10" className={`${input} w-32`} />
      </label>
      <button type="submit" disabled={busy} className={button}>{busy ? "Saving…" : "Save target"}</button>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`w-full text-xs font-semibold ${msg.ok ? "text-emerald-800" : "text-error"}`}>{msg.text}</p>}
    </form>
  );
}

/** How many messages or calls an intern should make each day. Clearing the box removes it. */
export function DailyOutreachForm({ email, initial }: { email: string; initial: number | null }) {
  const router = useRouter();
  const [value, setValue] = useState(initial === null ? "" : String(initial));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setMsg(null);
        const r = await saveRepDailyOutreach(email, value);
        setBusy(false);
        if (!r.ok) return setMsg({ ok: false, text: r.message });
        setMsg({ ok: true, text: value.trim() ? "Saved." : "Daily target cleared." });
        router.refresh();
      }}
    >
      <label className="flex flex-col gap-1 text-xs font-bold">
        Outreach a day (messages and calls)
        <input inputMode="numeric" pattern="[0-9]*" value={value} onChange={(e) => setValue(e.target.value)} placeholder="e.g. 30" className={`${input} w-32`} />
      </label>
      <button type="submit" disabled={busy} className={button}>{busy ? "Saving…" : "Save daily target"}</button>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`w-full text-xs font-semibold ${msg.ok ? "text-emerald-800" : "text-error"}`}>{msg.text}</p>}
    </form>
  );
}

/** Hands all of an intern's open leads to someone else, after a confirm. */
export function MoveOpenLeads({ from, open, people }: { from: string; open: number; people: { email: string; name: string | null }[] }) {
  const router = useRouter();
  const [to, setTo] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const others = people.filter((p) => p.email !== from);
  const toName = others.find((p) => p.email === to)?.name ?? to;

  if (open === 0) {
    return (
      <div className="flex flex-col gap-1">
        {msg && <p role={msg.ok ? "status" : "alert"} className={`text-xs font-semibold ${msg.ok ? "text-emerald-800" : "text-error"}`}>{msg.text}</p>}
        <p className="text-sm text-muted">No open leads to move.</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs font-bold">
          Move all {open} open lead{open === 1 ? "" : "s"} to
          <select value={to} onChange={(e) => { setTo(e.target.value); setConfirming(false); setMsg(null); }} className={`${input} min-w-48`}>
            <option value="">Pick someone…</option>
            {others.map((p) => <option key={p.email} value={p.email}>{p.name ?? p.email}</option>)}
          </select>
        </label>
        {!confirming && <button type="button" disabled={!to} onClick={() => setConfirming(true)} className={button}>Move</button>}
      </div>
      {confirming && (
        <p className="flex flex-wrap items-center gap-2 text-xs">
          <span>Give all {open} open leads to {toName}? Signed and rejected leads stay with this intern.</span>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              const r = await moveOpenLeads(from, to);
              setBusy(false);
              setConfirming(false);
              if (!r.ok) return setMsg({ ok: false, text: r.message });
              setMsg({ ok: true, text: `Moved ${r.id} lead${r.id === "1" ? "" : "s"} to ${toName}.` });
              router.refresh();
            }}
            className="bg-red-strong px-3 py-1.5 font-bold text-white disabled:opacity-60"
          >
            {busy ? "Moving…" : "Yes, move them"}
          </button>
          <button type="button" onClick={() => setConfirming(false)} className="font-bold underline">Cancel</button>
        </p>
      )}
      {msg && <p role={msg.ok ? "status" : "alert"} className={`text-xs font-semibold ${msg.ok ? "text-emerald-800" : "text-error"}`}>{msg.text}</p>}
    </div>
  );
}
