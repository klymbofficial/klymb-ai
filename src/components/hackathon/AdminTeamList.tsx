"use client";

import { useMemo, useState } from "react";
import { ScoreForm } from "@/components/hackathon/AdminForms";
import type { AdminTeam } from "@/lib/admin/hackathon";

type Filter = "all" | "entry" | "no-entry" | "solo" | "team";
const FILTERS: [Filter, string][] = [["all", "All"], ["entry", "Has entry"], ["no-entry", "No entry"], ["solo", "Solo"], ["team", "Teams of 2–3"]];

const ist = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/**
 * Every team of one event: search by team, code, name, college or email, filter
 * by entry and size, and open a team for its full details and the judge's marks.
 */
export function AdminTeamList({
  teams, entryFields, briefs, labels, showContact,
}: {
  teams: AdminTeam[];
  entryFields: { key: string; short: string }[];
  briefs: Record<string, string>;
  labels: Record<string, string>;
  showContact: boolean;
}) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return teams.filter((t) => {
      if (filter === "entry" && !t.entry) return false;
      if (filter === "no-entry" && t.entry) return false;
      if (filter === "solo" && t.members.length !== 1) return false;
      if (filter === "team" && t.members.length < 2) return false;
      if (!term) return true;
      return [t.name ?? "", t.code, ...t.members.flatMap((m) => [m.name, m.college, m.email, m.phone, m.sourceLink ?? ""])].some((s) => s.toLowerCase().includes(term));
    });
  }, [teams, q, filter]);

  const label = (t: AdminTeam) => t.name || t.members[0]?.name || t.code;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={showContact ? "Search team, code, name, college, email or phone" : "Search team, code, name or college"}
          aria-label="Search teams"
          className="min-w-[260px] flex-1 rounded-lg border border-line/50 bg-card px-3 py-2 text-sm"
        />
        <div role="group" aria-label="Filter teams" className="flex flex-wrap gap-1.5">
          {FILTERS.map(([key, text]) => (
            <button key={key} type="button" onClick={() => setFilter(key)} aria-pressed={filter === key}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold ${filter === key ? "border-ink bg-ink text-paper" : "border-line/50"}`}>
              {text}
            </button>
          ))}
        </div>
      </div>
      <p className="mb-3 text-sm text-muted">Showing {shown.length} of {teams.length} teams · {shown.reduce((n, t) => n + t.members.length, 0)} people</p>

      {shown.length === 0 ? (
        <p className="rounded-card border border-line/30 bg-card p-5 text-sm text-muted">No teams match.</p>
      ) : (
        <ol className="flex flex-col gap-4">
          {shown.map((t) => (
            <li key={t.id} className="rounded-card border border-line/30 bg-card">
              <details className="group">
                <summary className="cursor-pointer list-none p-5 [&::-webkit-details-marker]:hidden">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <p className="text-lg font-extrabold">
                      <span aria-hidden className="mr-2 inline-block text-muted transition-transform group-open:rotate-90">›</span>
                      {label(t)} <span className="text-sm font-normal text-muted">· {t.code} · {t.members.length} {t.members.length === 1 ? "person" : "people"}{t.place ? ` · #${t.place}` : ""}</span>
                    </p>
                    <p className="text-sm font-bold">
                      {t.entry ? <span className="mr-3 rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">Entry in</span> : null}
                      {t.average != null ? `${t.average}/30 from ${t.judges} judge${t.judges === 1 ? "" : "s"}` : "Not scored"}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-muted">{t.members.map((m) => `${m.name}${m.isLeader ? " (leader)" : ""}, ${m.college}`).join(" · ")}</p>
                </summary>

                <div className="border-t border-line/20 px-5 pb-5 pt-4">
                  <p className="mb-3 text-xs text-muted">Team made {ist(t.createdAt)} IST</p>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-sm">
                      <thead className="border-b border-line/30 text-xs uppercase tracking-wider text-muted">
                        <tr>
                          <th className="py-2 pr-4 font-bold">Name</th>
                          {showContact && <th className="py-2 pr-4 font-bold">Contact</th>}
                          <th className="py-2 pr-4 font-bold">College / company</th>
                          <th className="py-2 pr-4 font-bold">Link</th>
                          <th className="py-2 font-bold">Joined (IST)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {t.members.map((m, i) => (
                          <tr key={i} className="border-b border-line/20 align-top">
                            <td className="py-2.5 pr-4"><span className="font-semibold">{m.name}</span>{m.isLeader && <span className="ml-2 text-xs text-muted">Leader</span>}</td>
                            {showContact && (
                              <td className="py-2.5 pr-4">
                                <a href={`mailto:${m.email}`} className="block underline underline-offset-2">{m.email}</a>
                                <a href={`tel:${m.phone}`} className="block text-muted">{m.phone}</a>
                              </td>
                            )}
                            <td className="py-2.5 pr-4">{m.college}<span className="block text-xs text-muted">{m.type === "professional" ? "Professional" : "Student"}{m.detail ? ` · ${m.detail}` : ""}</span></td>
                            <td className="py-2.5 pr-4">{m.sourceLink ? `/h/${m.sourceLink}` : <span className="text-muted">Direct</span>}</td>
                            <td className="py-2.5 nums">{ist(m.joinedAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {t.entry ? (
                    <div className="mt-4">
                      <p className="text-sm"><span className="font-bold">Entry: </span>{briefs[t.entry.briefId] ?? t.entry.briefId} <span className="text-muted">· updated {ist(t.entry.updatedAt)} IST</span></p>
                      <div className="mt-2 flex flex-wrap gap-4 text-sm">
                        {entryFields.map((f) => {
                          const url = (t.entry as unknown as Record<string, string>)[f.key];
                          return url ? <a key={f.key} href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{f.short}</a> : null;
                        })}
                      </div>
                      {t.entry.notes && <p className="mt-2 text-sm"><span className="font-bold">Notes: </span>{t.entry.notes}</p>}
                      <div className="mt-4 border-t border-line/20 pt-4"><ScoreForm teamId={t.id} mine={t.mine} labels={labels} /></div>
                    </div>
                  ) : <p className="mt-4 text-sm text-muted">No entry yet.</p>}
                </div>
              </details>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
