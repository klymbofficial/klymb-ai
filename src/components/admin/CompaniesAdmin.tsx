"use client";

import { useState } from "react";
import { addFirstHr, createCompany, deleteCompany, resendFirstHrInvite, updateCompanySettings, updateCourseDisplay, type CompanyResult } from "@/app/admin/company-actions";
import { EmptyState } from "@/components/admin/EmptyState";
import { deleteBlocked, deleteQuestion, slugFromName } from "@/lib/admin/companies";
import type { CompanyRow } from "@/lib/admin/companies-data";
import { DISPLAYS, DISPLAY_LABEL, type CourseDisplay } from "@/lib/company/course-display-labels";

/** The courses a company's Upskill page can show, and the admin's two shortcuts, from the server. */
export interface CourseChoices {
  list: readonly { slug: string; name: string }[];
  allShown: Record<string, CourseDisplay>;
  unbuiltSoon: Record<string, CourseDisplay>;
}

const input = "border border-line/60 bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none";
const label = "flex flex-col gap-1 text-xs font-bold";
const submit = "bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-paper disabled:opacity-50";

type Message = { ok: boolean; text: string } | null;

function Note({ msg }: { msg: Message }) {
  if (!msg) return null;
  return <p role={msg.ok ? "status" : "alert"} className={`w-full text-xs font-semibold ${msg.ok ? "text-ink" : "text-error"}`}>{msg.text}</p>;
}

/** Runs a server action with a busy flag and a message underneath. */
function useAction() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Message>(null);
  async function run(action: () => Promise<CompanyResult>, done: string) {
    setBusy(true);
    setMsg(null);
    const result = await action();
    setBusy(false);
    setMsg(result.ok ? { ok: true, text: result.message ?? done } : { ok: false, text: result.message });
    return result.ok;
  }
  return { busy, msg, run };
}

export function CompaniesAdmin({ companies, courses }: { companies: CompanyRow[] | null; courses: CourseChoices }) {
  // A deleted company's card is gone, so its message shows up here instead.
  const [deleted, setDeleted] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-8">
      <CreateCompany />
      {deleted && <p role="status" className="text-sm font-semibold text-ink">{deleted}</p>}
      {companies === null ? (
        <EmptyState title="Companies unavailable" body="The database isn't reachable from here, or migration 0012 hasn't been run yet." />
      ) : companies.length === 0 ? (
        <EmptyState title="No companies yet" body="Create the first one above. It starts with no seats, so set the seats before adding its admin." />
      ) : (
        companies.map((c) => <CompanyCard key={c.id} company={c} courses={courses} onDeleted={setDeleted} />)
      )}
    </div>
  );
}

function CreateCompany() {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const { busy, msg, run } = useAction();

  return (
    <form
      className="card flex flex-wrap items-end gap-3 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const ok = await run(() => createCompany(name, slug), `${name.trim()} was created.`);
        if (ok) { setName(""); setSlug(""); setSlugEdited(false); }
      }}
    >
      <label className={label}>
        Company name
        <input
          required value={name} maxLength={120} autoComplete="off" className={`${input} w-64`}
          onChange={(e) => { setName(e.target.value); if (!slugEdited) setSlug(slugFromName(e.target.value)); }}
        />
      </label>
      <label className={label}>
        URL name (klymb.ai/org/…)
        <input
          required value={slug} maxLength={60} autoComplete="off" spellCheck={false} className={`${input} w-56 font-mono`}
          onChange={(e) => { setSlug(e.target.value.toLowerCase()); setSlugEdited(true); }}
        />
      </label>
      <button type="submit" disabled={busy} className={submit}>{busy ? "Creating…" : "Create company"}</button>
      <Note msg={msg} />
    </form>
  );
}

function CompanyCard({ company: c, courses, onDeleted }: { company: CompanyRow; courses: CourseChoices; onDeleted: (message: string) => void }) {
  return (
    <section className="card flex flex-col gap-5 p-5" aria-labelledby={`company-${c.id}`}>
      <header className="flex flex-wrap items-center gap-4">
        {c.logo_url ? (
          // A pasted link from the company's own site, so next/image's host list can't cover it.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.logo_url} alt="" className="h-10 w-10 border border-line/30 bg-white object-contain" referrerPolicy="no-referrer" />
        ) : (
          <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center border border-line/30 bg-paper text-sm font-black text-muted">
            {c.name.slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 id={`company-${c.id}`} className="text-lg font-black">{c.name}</h2>
          <p className="font-mono text-xs text-muted">/org/{c.slug}</p>
        </div>
        <p className="text-sm nums">
          <strong>{c.members}</strong> of <strong>{c.seat_count}</strong> seats used
        </p>
      </header>
      <ActivityLine company={c} />
      <SettingsForm company={c} />
      <CoursesForm company={c} courses={courses} />
      <HrForm company={c} />
      <DeleteCompany company={c} onDeleted={onDeleted} />
    </section>
  );
}

const QUIET_DAYS = 14;

/** How the company's people are getting on, so a quiet account is easy to spot. Counts only. */
function ActivityLine({ company: c }: { company: CompanyRow }) {
  const a = c.activity;
  if (!a) return <p className="text-xs text-muted">Activity can&apos;t be read right now.</p>;
  if (a.people === 0) return <p className="text-xs text-muted">Nobody added yet.</p>;
  const quietDays = a.daysQuiet;
  const quiet = quietDays === null || quietDays >= QUIET_DAYS;
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 border-y border-line/20 py-2 text-sm nums">
      <span><strong>{a.joined}</strong> of {a.people} signed in</span>
      <span><strong>{a.activeWeek}</strong> active this week</span>
      {a.emailProblems > 0 && <span className="font-semibold text-error">{a.emailProblems} email{a.emailProblems === 1 ? "" : "s"} not delivered</span>}
      <span className="text-muted">Last active: {quietDays === null ? "never" : quietDays === 0 ? "today" : `${quietDays} day${quietDays === 1 ? "" : "s"} ago`}</span>
      {quiet && <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">Going quiet</span>}
      <a href={`/admin/b2b-activity/${c.slug}`} className="ml-auto text-xs font-bold underline underline-offset-4">See activity</a>
    </p>
  );
}

function SettingsForm({ company: c }: { company: CompanyRow }) {
  const [logo, setLogo] = useState(c.logo_url ?? "");
  const [color, setColor] = useState(c.brand_color ?? "");
  const [seats, setSeats] = useState(String(c.seat_count));
  const { busy, msg, run } = useAction();
  const swatch = /^#?[0-9a-f]{6}$/i.test(color) ? (color.startsWith("#") ? color : `#${color}`) : "#83050b";

  return (
    <form
      className="flex flex-wrap items-end gap-3 border-t border-line/20 pt-4"
      onSubmit={async (e) => {
        e.preventDefault();
        await run(() => updateCompanySettings(c.id, { logoUrl: logo, brandColor: color, seatCount: seats }), "Saved.");
      }}
    >
      <p className="w-full text-xs text-muted">
        The company&apos;s admin sets its branding at <span className="font-mono">/org/{c.slug}/branding</span>. The logo link and colour here are used only until they publish their own.
      </p>
      <label className={label}>
        Fallback logo link (https)
        <input type="url" value={logo} onChange={(e) => setLogo(e.target.value)} placeholder="https://…/logo.png" autoComplete="off" spellCheck={false} className={`${input} w-72`} />
      </label>
      <label className={label}>
        Fallback colour
        <span className="flex items-center gap-2">
          <input
            type="color" value={swatch} onChange={(e) => setColor(e.target.value)}
            aria-label={`Pick ${c.name}'s color`} className="h-9 w-10 cursor-pointer border border-line/60 bg-white p-0.5"
          />
          <input value={color} onChange={(e) => setColor(e.target.value)} placeholder="Klymb's own" maxLength={7} autoComplete="off" spellCheck={false} className={`${input} w-28 font-mono`} />
        </span>
      </label>
      <label className={label}>
        Seats
        <input type="number" min={c.members} max={100000} step={1} required value={seats} onChange={(e) => setSeats(e.target.value)} className={`${input} w-24 nums`} />
      </label>
      <button type="submit" disabled={busy} className={submit}>{busy ? "Saving…" : "Save"}</button>
      <Note msg={msg} />
    </form>
  );
}

/** Which courses the company's Upskill page shows: each one Show, Coming soon or Hide. Folded away until opened. */
function CoursesForm({ company: c, courses }: { company: CompanyRow; courses: CourseChoices }) {
  const saved = (): Record<string, CourseDisplay> => Object.fromEntries(courses.list.map((x) => [x.slug, c.course_display[x.slug] ?? "show"]));
  const [choice, setChoice] = useState(saved);
  const { busy, msg, run } = useAction();
  const count = (d: CourseDisplay) => courses.list.filter((x) => (c.course_display[x.slug] ?? "show") === d).length;
  const summary = [`${count("show")} shown`, count("soon") && `${count("soon")} coming soon`, count("hide") && `${count("hide")} hidden`].filter(Boolean).join(" · ");
  const shortcut = "text-xs font-bold underline underline-offset-4 disabled:opacity-50";

  return (
    <details className="group border-t border-line/20 pt-4">
      <summary className="flex cursor-pointer list-none flex-wrap items-baseline gap-x-3 text-sm [&::-webkit-details-marker]:hidden">
        <span className="text-xs font-bold uppercase tracking-wider text-muted">Upskill courses</span>
        <span className="nums">{summary}</span>
        <span className="ml-auto text-xs font-bold underline underline-offset-4 group-open:hidden">Choose</span>
      </summary>
      <form
        className="mt-4 flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          await run(() => updateCourseDisplay(c.id, choice), "Saved. The company's Upskill page shows these now.");
        }}
      >
        <p className="flex flex-wrap gap-x-5 gap-y-2">
          <button type="button" disabled={busy} className={shortcut} onClick={() => setChoice(courses.allShown)}>Show all</button>
          <button type="button" disabled={busy} className={shortcut} onClick={() => setChoice(courses.unbuiltSoon)}>Unbuilt as coming soon</button>
        </p>
        <ul className="flex flex-col divide-y divide-line/20 border-y border-line/20">
          {courses.list.map((x) => (
            <li key={x.slug} className="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-semibold">{x.name}</span>
              <fieldset className="flex shrink-0">
                <legend className="sr-only">{x.name}</legend>
                {DISPLAYS.map((d) => (
                  <label
                    key={d}
                    className="-ml-px cursor-pointer border border-line/60 px-3 py-1.5 text-xs font-bold first:ml-0 has-[:checked]:z-10 has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-paper has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
                  >
                    <input type="radio" name={`${c.id}-${x.slug}`} value={d} checked={choice[x.slug] === d} onChange={() => setChoice({ ...choice, [x.slug]: d })} className="sr-only" />
                    {DISPLAY_LABEL[d]}
                  </label>
                ))}
              </fieldset>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={busy} className={submit}>{busy ? "Saving…" : "Save courses"}</button>
          <Note msg={msg} />
        </div>
      </form>
    </details>
  );
}

function HrForm({ company: c }: { company: CompanyRow }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const { busy, msg, run } = useAction();

  if (c.hr_email) return <CompanyAdminLine company={c} />;
  const noSeat = c.members >= c.seat_count;

  return (
    <form
      className="flex flex-wrap items-end gap-3 border-t border-line/20 pt-4"
      onSubmit={async (e) => {
        e.preventDefault();
        await run(() => addFirstHr(c.id, email, name), "Added.");
      }}
    >
      <label className={label}>
        First admin&apos;s email
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" spellCheck={false} className={`${input} w-72`} />
      </label>
      <label className={label}>
        Name (optional)
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="off" className={`${input} w-48`} />
      </label>
      <button type="submit" disabled={busy || noSeat} className={submit}>{busy ? "Adding…" : "Add admin"}</button>
      {noSeat && !msg && <p className="w-full text-xs text-muted">Set at least one free seat first.</p>}
      <Note msg={msg} />
    </form>
  );
}

/** The same on the server and in the browser, so the page never flickers between two times. */
const sentAt = (at: string) =>
  new Date(at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** The company's admin, whether they've set up, and their welcome email sent again (after set-up it sets a new password). */
function CompanyAdminLine({ company: c }: { company: CompanyRow }) {
  const { busy, msg, run } = useAction();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line/20 pt-4 text-sm">
      <p className="min-w-0 break-words">
        <span className="text-xs font-bold uppercase tracking-wider text-muted">Company admin</span>{" "}
        <strong>{c.hr_name ?? c.hr_email}</strong>{c.hr_name && <span className="text-muted"> ({c.hr_email})</span>}
      </p>
      <p className="text-xs text-muted nums">
        {c.hr_set_up && <span className="font-semibold">Account set up · </span>}
        {c.hr_invite_at ? `Invite last sent ${sentAt(c.hr_invite_at)}` : "No invite on record"}
        {c.hr_invite_bad && <span className="font-semibold text-error"> · not delivered</span>}
        {c.hr_link_expired && !c.hr_invite_bad && !c.hr_set_up && <span className="font-semibold text-error"> · link expired</span>}
      </p>
      <button
        type="button" disabled={busy} className={`${submit} sm:ml-auto`}
        onClick={() => run(() => resendFirstHrInvite(c.id), "Sent.")}
      >
        {busy ? "Sending…" : "Resend invite"}
      </button>
      <Note msg={msg} />
    </div>
  );
}

/** Deleting a company for good, behind a confirm; explained instead when it has hiring records. */
function DeleteCompany({ company: c, onDeleted }: { company: CompanyRow; onDeleted: (message: string) => void }) {
  const { busy, msg, run } = useAction();
  const blocked = deleteBlocked({ hasHiring: c.has_hiring });
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-line/20 pt-4">
      {blocked ? (
        <p className="text-xs text-muted">{blocked}</p>
      ) : (
        <button
          type="button" disabled={busy}
          className="text-xs font-bold uppercase tracking-wider text-error underline underline-offset-4 disabled:opacity-50"
          onClick={async () => {
            if (!window.confirm(deleteQuestion(c.name, c.members))) return;
            if (await run(() => deleteCompany(c.id), "Deleted.")) onDeleted(`${c.name} was deleted.`);
          }}
        >
          {busy ? "Deleting…" : "Delete company"}
        </button>
      )}
      <Note msg={msg} />
    </div>
  );
}
