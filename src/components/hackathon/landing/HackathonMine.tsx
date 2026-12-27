import { EntryForm } from "@/components/hackathon/EntryForm";
import { NotifyButton } from "@/components/hackathon/NotifyButton";
import { RegisterForm } from "@/components/hackathon/RegisterForm";
import { TeamRoster } from "@/components/hackathon/TeamRoster";
import { rosterOpen, type HackathonConfig, type HackathonPhase } from "@/data/hackathon";
import type { myTeam, publishedResults } from "@/lib/hackathon";
import type { Scorecard as Card } from "@/lib/hackathon-scorecard";
import { HackathonSignIn } from "./HackathonSignIn";
import { Scorecard } from "./Scorecard";

type Props = {
  phase: HackathonPhase;
  results: Awaited<ReturnType<typeof publishedResults>>;
  team: Awaited<ReturnType<typeof myTeam>>;
  /** Null when signed out: the section then offers Google sign-in. */
  email: string | null;
  interested: boolean;
  /** Prefill for the form, from the profile and the Google account. */
  defaults: { name: string; phone: string; college: string; graduationYear: string };
  /** The visitor's browser is an app webview, where Google refuses to sign anyone in. */
  inAppBrowser: boolean;
  /** Came back from Google without signing in. */
  signInFailed: boolean;
  hackathon: HackathonConfig;
  /** The team's own scorecard, once the winners are out. */
  scorecard?: Card | null;
};

/**
 * The person's own part of the hackathon page, under the hero: sign in with
 * Google, then register (no course needed, any Google account); once in,
 * their team, its code and their entry. Shared by /hackathons and /learn/hackathon.
 */
export function HackathonMine({ phase, results, team, email, interested, defaults, inAppBrowser, signInFailed, hackathon: h, scorecard = null }: Props) {

  if (!team) {
    return (
      <section id="register" aria-labelledby="register-title" className="hk-section hk-mine">
        {phase === "registration" ? (
          <>
            <h2 id="register-title" className="hk-h2">Register</h2>
            <p className="hk-lede">{h.registrationClosesLabel}. Free, and no course needed: solo or a team of up to three, one entry per person.</p>
            <div className="mt-6">
              {email
                ? <RegisterForm maxTeamSize={h.maxTeamSize} defaults={defaults} hackathonSlug={h.slug} />
                : <HackathonSignIn purpose="register" inAppBrowser={inAppBrowser} failed={signInFailed} hackathonSlug={h.slug} />}
            </div>
          </>
        ) : phase === "coming-soon" ? (
          <div className="hk-card">
            <h2 id="register-title" className="text-xl font-extrabold text-ink">The next hackathon is coming</h2>
            <p className="mt-1 mb-5 text-sm text-muted">Dates are being set. Get an email the moment registration opens.</p>
            {email ? <NotifyButton already={interested} hackathonSlug={h.slug} /> : <HackathonSignIn purpose="notify" bare inAppBrowser={inAppBrowser} failed={signInFailed} hackathonSlug={h.slug} />}
          </div>
        ) : (
          <div className="hk-card">
            <h2 id="register-title" className="text-xl font-extrabold text-ink">{phase === "results" ? "Took part?" : "Registration has closed"}</h2>
            <p className="mt-1 text-sm text-muted">
              {phase === "results"
                ? email ? "This Google account isn\u2019t on a team for this hackathon. Sign in with the one you registered with to see your scorecard." : "Sign in with the Google account you registered with to see your team\u2019s scorecard: every test case and the judges\u2019 reasons."
                : email ? "You can still follow along on this page." : "Registered already? Sign in to see your team and entry."}
            </p>
            {!email && <div className="mt-5"><HackathonSignIn purpose="team" bare inAppBrowser={inAppBrowser} failed={signInFailed} hackathonSlug={h.slug} /></div>}
          </div>
        )}
      </section>
    );
  }

  const canEditRoster = rosterOpen(undefined, h.rosterLockUtc) && (phase === "registration" || phase === "closed");
  const placed = results.find((r) => r.teamId === team.id);

  // While the build is live the entry is what people come for, so it goes first.
  const teamCard = (
    <div className="hk-card">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-extrabold text-ink">{team.name || (team.members.length > 1 ? "Your team" : "You're entered solo")}</h3>
          <p className="mt-1 text-sm text-muted">{team.members.length} of {h.maxTeamSize} · {canEditRoster ? (h.rosterLockUtc ? "The roster can change until it locks." : "The roster can change until kickoff.") : "The roster is locked."}</p>
        </div>
        {team.members.length < h.maxTeamSize && phase === "registration" && (
          <div className="rounded-lg bg-surface px-4 py-3 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Team code</p>
            <p className="display mt-1 text-2xl tracking-[0.2em] text-ink">{team.code}</p>
            <p className="mt-1 text-xs text-muted">Teammates join with this</p>
          </div>
        )}
      </div>
      <div className="mt-5">
        <TeamRoster canEdit={canEditRoster} iLead={team.me.isLeader} hackathonSlug={h.slug} members={team.members.map((m) => ({ id: m.id, name: m.name, isLeader: m.isLeader, isMe: m.email === email }))} />
      </div>
    </div>
  );
  const entryCard = (
    <div id="your-entry" className="hk-card">
      <h3 className="text-xl font-extrabold text-ink">Your entry</h3>
      {phase === "live" ? (
        <div className="mt-5"><EntryForm briefs={h.briefs.map((b) => ({ id: b.id, title: b.title }))} entry={team.entry} deadlineLabel={h.deadlineLabel} hackathonSlug={h.slug} fields={h.entryFields} /></div>
      ) : team.entry ? (
        <dl className="mt-4 space-y-2 text-sm">
          <div><dt className="inline font-bold">Problem: </dt><dd className="inline">{h.briefs.find((b) => b.id === team.entry!.briefId)?.title}</dd></div>
          {h.entryFields.map((f) => [f.short, team.entry![f.key]] as const).map(([l, u]) => (
            <div key={l}><dt className="inline font-bold">{l}: </dt><dd className="inline"><a href={u} target="_blank" rel="noopener noreferrer" className="break-all underline underline-offset-2">{u}</a></dd></div>
          ))}
        </dl>
      ) : (
        <p className="mt-2 text-sm text-muted">{phase === "registration" || phase === "closed" || phase === "coming-soon" ? `You'll submit here. The form opens at kickoff${h.kickoffLabel ? `, ${h.kickoffLabel}` : ""}, and stays open until ${h.deadlineLabel || "the deadline"}.` : "No entry was submitted."}</p>
      )}
    </div>
  );

  return (
    <section id="your-team" aria-labelledby="team-title" className="hk-section hk-mine">
      {placed && (
        <div className="mb-6 rounded-card bg-red-strong p-6 text-white">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-white/70">#{placed.place}</p>
          <p className="display mt-1 text-2xl">{placed.title}. Congratulations!</p>
        </div>
      )}
      {h.whatsappGroup && (
        <div className="hk-card mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-lg font-extrabold text-ink">You&rsquo;re in! Join the hackathon WhatsApp group</p>
            <p className="mt-1 text-sm text-muted">Kickoff updates, announcements and other builders to team up with.</p>
          </div>
          <a href={h.whatsappGroup} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25d366] px-5 py-2.5 text-sm font-bold text-[#0b3d1f] hover:brightness-95">
            Join on WhatsApp <span aria-hidden="true">→</span>
          </a>
        </div>
      )}
      <h2 id="team-title" className="hk-h2">{phase === "live" ? "Your entry and team" : scorecard ? "Your results" : "Your team"}</h2>
      {scorecard && <div className="mt-6"><Scorecard card={scorecard} /></div>}
      <div className="hk-cards lg:grid-cols-2">
        {phase === "live" ? <>{entryCard}{teamCard}</> : <>{teamCard}{entryCard}</>}
      </div>
    </section>
  );
}
