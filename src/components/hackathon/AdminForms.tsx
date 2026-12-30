"use client";

import { useState, useTransition } from "react";
import { countHackathonPost, createHackathonLink, scoreHackathonTeam, setHackathonResults } from "@/app/admin/hackathon-actions";

const CRITERIA = [["product", "Product"], ["prompting", "Prompting"], ["polish", "Polish"]] as const;

/** One judge's marks for one team. */
export function ScoreForm({ teamId, mine, labels, suggested }: {
  teamId: string;
  mine: { product: number; prompting: number; polish: number; comment: string | null } | null;
  labels?: Partial<Record<(typeof CRITERIA)[number][0], string>>;
  /** The AI's draft, filled in until this judge saves their own. */
  suggested?: { product: number; prompting: number; polish: number } | null;
}) {
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        start(async () => { const r = await scoreHackathonTeam(teamId, form); setMsg(r.ok ? "Saved." : r.message); });
      }}
    >
      {CRITERIA.map(([k, l]) => (
        <label key={k} className="text-xs font-bold">
          {labels?.[k] ?? l} <span className="font-normal text-muted">/10</span>
          <input name={k} type="number" min={0} max={10} required defaultValue={mine?.[k] ?? suggested?.[k] ?? ""} className="mt-1 block w-16 rounded-md border border-line/50 px-2 py-1.5 text-sm" />
        </label>
      ))}
      <label className="min-w-48 flex-1 text-xs font-bold">
        Comment <span className="font-normal text-muted">(optional)</span>
        <input name="comment" defaultValue={mine?.comment ?? ""} maxLength={1000} className="mt-1 block w-full rounded-md border border-line/50 px-2 py-1.5 text-sm" />
      </label>
      <button type="submit" disabled={pending} className="rounded-md bg-ink px-3 py-2 text-xs font-bold text-paper">{pending ? "Saving…" : mine ? "Update score" : "Save score"}</button>
      {msg && <span role="status" className="text-xs font-semibold">{msg}</span>}
    </form>
  );
}

/** Places 1 to 3, saved as a draft or published to the public page. */
export function ResultsForm({ teams, current, titles, eventSlug }: { teams: { id: string; label: string }[]; current: Record<number, string>; titles: Record<number, string>; eventSlug: string }) {
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const submit = (form: HTMLFormElement, publish: boolean) => {
    const data = new FormData(form);
    data.set("publish", publish ? "1" : "0");
    data.set("event", eventSlug);
    start(async () => { const r = await setHackathonResults(data); setMsg(r.ok ? (publish ? "Published on /hackathons." : "Saved as a draft.") : r.message); });
  };
  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); submit(e.currentTarget, true); }}>
      {[1, 2, 3].map((place) => (
        <div key={place} className="flex flex-wrap items-center gap-3">
          <span className="w-8 text-sm font-bold nums">#{place}</span>
          <select name={`team-${place}`} defaultValue={current[place] ?? ""} className="rounded-md border border-line/50 px-2 py-1.5 text-sm">
            <option value="">No team</option>
            {teams.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
          <input name={`title-${place}`} defaultValue={titles[place] ?? ""} placeholder={["Winner", "Runner-up", "Third place"][place - 1]} maxLength={60} className="rounded-md border border-line/50 px-2 py-1.5 text-sm" />
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="rounded-md bg-red-strong px-4 py-2 text-xs font-bold text-white">Publish winners</button>
        <button type="button" disabled={pending} onClick={(e) => submit(e.currentTarget.form!, false)} className="rounded-md border border-line/50 px-4 py-2 text-xs font-bold">Save as draft</button>
        {msg && <span role="status" className="text-xs font-semibold">{msg}</span>}
      </div>
    </form>
  );
}

/** Makes a college link: the college's name, and an optional short name for the URL. */
export function LinkForm({ origin }: { origin: string }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string; url?: string } | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const data = new FormData(form);
        start(async () => {
          const r = await createHackathonLink(data);
          if (r.ok) { form.reset(); setMsg({ ok: true, text: "Link made:", url: `${origin}/h/${r.slug}` }); }
          else setMsg({ ok: false, text: r.message });
        });
      }}
    >
      <label className="min-w-56 flex-1 text-xs font-bold">
        College name
        <input name="label" required minLength={2} maxLength={160} placeholder="ABES Engineering College, Ghaziabad" className="mt-1 block w-full rounded-md border border-line/50 px-2 py-1.5 text-sm" />
      </label>
      <label className="min-w-48 text-xs font-bold">
        Short name for the link <span className="font-normal text-muted">(optional)</span>
        <span className="mt-1 flex items-center rounded-md border border-line/50 text-sm">
          <span className="pl-2 text-muted">/h/</span>
          <input name="slug" maxLength={60} placeholder="abes-college" className="w-full rounded-md px-1 py-1.5" />
        </span>
      </label>
      <button type="submit" disabled={pending} className="rounded-md bg-ink px-4 py-2 text-xs font-bold text-paper">{pending ? "Making…" : "Make link"}</button>
      {msg && (
        <p role="status" className={`w-full text-sm font-semibold ${msg.ok ? "" : "text-error"}`}>
          {msg.text} {msg.url && <CopyLink url={msg.url} />}
        </p>
      )}
    </form>
  );
}

/** A link with a button that copies it. */
export function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <a href={url} target="_blank" rel="noopener noreferrer" className="break-all underline underline-offset-2">{url.replace(/^https?:\/\//, "")}</a>
      <button type="button" onClick={() => { void navigator.clipboard.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }); }} className="rounded border border-line/50 px-2 py-0.5 text-xs font-bold">
        {copied ? "Copied" : "Copy"}
      </button>
    </span>
  );
}

/** One LinkedIn contest post's reactions, comments and reposts. */
export function PostCountsForm({ id, postUrl, name, counts }: { id: string; postUrl: string; name: string; counts: { reactions: number | null; comments: number | null; reposts: number | null } }) {
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      className="flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        start(async () => { const r = await countHackathonPost(id, postUrl, form); setMsg(r.ok ? "Saved." : r.message); });
      }}
    >
      {(["reactions", "comments", "reposts"] as const).map((k) => (
        <input key={k} name={k} type="number" min={0} step={1} required defaultValue={counts[k] ?? ""} aria-label={`${name}: ${k}`} placeholder={k} className="w-20 rounded-md border border-line/50 px-2 py-1.5 text-sm" />
      ))}
      <button type="submit" disabled={pending} className="rounded-md bg-ink px-3 py-2 text-xs font-bold text-paper">{pending ? "Saving…" : "Save"}</button>
      {msg && <span role="status" className="text-xs font-semibold">{msg}</span>}
    </form>
  );
}
