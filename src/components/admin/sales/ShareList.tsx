"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { shareList } from "@/app/admin/sales-team-actions";
import { input } from "@/components/admin/sales/styles";

type Person = { email: string; name: string | null; rep?: boolean };

/**
 * On the Leads page with a list picked: give every unassigned open lead in it
 * to one person, or split them equally among several. Leads someone already
 * owns stay with them.
 */
export function ShareList({ list, unassigned, people }: { list: string; unassigned: number; people: Person[] }) {
  const router = useRouter();
  const [mode, setMode] = useState<"one" | "split">("one");
  const [one, setOne] = useState("");
  const [many, setMany] = useState<string[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const nameOf = (email: string) => people.find((p) => p.email === email)?.name ?? email.split("@")[0];
  const picked = mode === "one" ? (one ? [one] : []) : many;
  const each = picked.length ? Math.floor(unassigned / picked.length) : 0;
  const extra = picked.length ? unassigned % picked.length : 0;
  const reset = () => { setConfirming(false); setMsg(null); };

  return (
    <section aria-labelledby="share-list" className="card mb-4 p-5">
      <h2 id="share-list" className="display text-xl">Share “{list}”</h2>
      {unassigned === 0 && !msg ? (
        <p className="mt-1 text-sm text-muted">Every open lead in this list already has an owner. To move someone&apos;s leads, tick them below and pick &quot;Assign to&quot;.</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">
            {unassigned} unassigned open lead{unassigned === 1 ? "" : "s"} in this list. Leads someone already owns keep their owner; signed and rejected leads aren&apos;t moved.
          </p>
          {unassigned > 0 && (
            <>
              <div className="mt-3 flex flex-wrap gap-4 text-sm" role="radiogroup" aria-label="How to share">
                <label className="flex items-center gap-2 font-semibold">
                  <input type="radio" name="share-mode" checked={mode === "one"} onChange={() => { setMode("one"); reset(); }} className="accent-ink" />
                  All to one person
                </label>
                <label className="flex items-center gap-2 font-semibold">
                  <input type="radio" name="share-mode" checked={mode === "split"} onChange={() => { setMode("split"); reset(); }} className="accent-ink" />
                  Split equally
                </label>
              </div>

              {mode === "one" ? (
                <select value={one} onChange={(e) => { setOne(e.target.value); reset(); }} aria-label="Give the list to" className={`${input} mt-3 min-w-56`}>
                  <option value="">Pick someone…</option>
                  {people.map((p) => <option key={p.email} value={p.email}>{p.name ?? p.email}{p.rep ? " (intern)" : ""}</option>)}
                </select>
              ) : (
                <fieldset className="mt-3">
                  <legend className="mb-2 text-xs font-bold">Share among</legend>
                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                    {people.map((p) => (
                      <label key={p.email} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={many.includes(p.email)}
                          onChange={(e) => { setMany((m) => (e.target.checked ? [...m, p.email] : m.filter((x) => x !== p.email))); reset(); }}
                          className="size-4 accent-ink"
                        />
                        {p.name ?? p.email}{p.rep ? " (intern)" : ""}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {!confirming ? (
                <button
                  type="button"
                  disabled={picked.length === 0}
                  onClick={() => setConfirming(true)}
                  className="mt-4 bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-paper disabled:opacity-50"
                >
                  Share {unassigned} lead{unassigned === 1 ? "" : "s"}
                </button>
              ) : (
                <p className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                  <span>
                    {picked.length === 1
                      ? `Give all ${unassigned} to ${nameOf(picked[0])}?`
                      : `Split ${unassigned} among ${picked.length} people: ${each}${extra ? ` or ${each + 1}` : ""} each?`}
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      const r = await shareList(list, picked);
                      setBusy(false);
                      setConfirming(false);
                      if (!r.ok) return setMsg({ ok: false, text: r.message });
                      setMsg({ ok: true, text: `Shared: ${r.given.map((g) => `${nameOf(g.email)} ${g.n}`).join(", ")}.` });
                      setMany([]);
                      setOne("");
                      router.refresh();
                    }}
                    className="bg-red-strong px-3 py-1.5 font-bold text-white disabled:opacity-60"
                  >
                    {busy ? "Sharing…" : "Yes, share"}
                  </button>
                  <button type="button" onClick={() => setConfirming(false)} className="font-bold underline">Cancel</button>
                </p>
              )}
            </>
          )}
        </>
      )}
      {msg && <p role={msg.ok ? "status" : "alert"} className={`mt-3 text-xs font-semibold ${msg.ok ? "text-emerald-800" : "text-error"}`}>{msg.text}</p>}
    </section>
  );
}
