import Link from "next/link";
import type { HackathonConfig, HackathonPhase } from "@/data/hackathon";
import { PostContestBanner } from "../PostContestBanner";
import "./hackathon-hub.css";

type HubItem = { hackathon: HackathonConfig; phase: HackathonPhase; enrolled: boolean };

const PHASE_LABEL: Record<HackathonPhase, string> = {
  "coming-soon": "Coming soon",
  registration: "Enrollment live",
  closed: "Enrollment closed",
  live: "Building now",
  judging: "Judging",
  results: "Results live",
};

function WorkflowMap() {
  const nodes = ["Trigger", "Understand", "Branch", "Approve", "Output"];
  return (
    <ol className="hkh-flow" aria-label="Example Xpectrum workflow: trigger, understand, branch, approve, output">
      {nodes.map((node, index) => (
        <li key={node}>
          <span>{node}</span>
          {index < nodes.length - 1 && <i aria-hidden="true" />}
        </li>
      ))}
    </ol>
  );
}

export function HackathonHub({ items }: { items: HubItem[] }) {
  return (
    <main className="hkh">
      <header className="hkh-head">
        <p className="hkh-eyebrow">Klymb build arena</p>
        <h1>Two ways to build.<br /><em>Pick your arena.</em></h1>
        <p>Ship a complete product in the live vibe-code sprint, or turn a real process into an agentic workflow with Xpectrum.</p>
        <div className="hkh-legend" aria-label="Hackathon format">
          <span>Free enrollment</span><span>Solo or teams of 3</span><span>Students and professionals</span>
        </div>
      </header>

      <div className="mx-auto mt-10 w-full max-w-[1320px] empty:hidden"><PostContestBanner /></div>

      <section className="hkh-grid" aria-label="Open hackathons">
        {items.map(({ hackathon, phase, enrolled }, index) => {
          const xpectrum = hackathon.brand === "xpectrum";
          return (
            <article key={hackathon.eventId} className={`hkh-card ${xpectrum ? "hkh-card--xpectrum" : "hkh-card--klymb"}`}>
              <div className="hkh-card__top">
                <div className="hkh-brand">
                  {xpectrum ? <><b>klymb.ai</b><i>×</i><strong><img src="/partners/xpectrum-logo.svg" alt="" width={30} height={17} />Xpectrum AI</strong></> : <strong>klymb.ai</strong>}
                </div>
                <span className="hkh-status"><i aria-hidden="true" />{enrolled ? "You’re enrolled" : PHASE_LABEL[phase]}</span>
              </div>

              <div className="hkh-card__copy">
                <p className="hkh-card__number">{String(index + 1).padStart(2, "0")}</p>
                <h2>{hackathon.shortName}</h2>
                <p>{hackathon.tagline}</p>
                {xpectrum && <p><strong>🎁 $20 Xpectrum credit for every participant, from a $200,000 pool</strong></p>}
              </div>

              {xpectrum ? (
                <div className="hkh-xp-demo">
                  <p>Build the process, not another dashboard.</p>
                  <WorkflowMap />
                </div>
              ) : (
                <div className="hkh-live-demo" aria-label="48 hour online build sprint">
                  <span><b>48</b> hours</span>
                  <span><b>3</b> builders max</span>
                  <span><b>1</b> live product</span>
                </div>
              )}

              <div className="hkh-briefs">
                <p>{xpectrum ? "How it works" : "What you’ll do"}</p>
                <ul>
                  {xpectrum
                    ? <>
                        <li>Enroll</li>
                        <li>Choose a workflow</li>
                        <li>Build on Xpectrum</li>
                        <li>Share the run</li>
                      </>
                    : <>
                        <li>Pick a problem at kickoff</li>
                        <li>Build with the AI tools you choose</li>
                        <li>Deploy and submit before Sunday</li>
                      </>}
                </ul>
              </div>

              <div className="hkh-card__foot">
                <p>{hackathon.registrationClosesLabel}</p>
                <Link href={`/hackathons/${hackathon.slug}${enrolled ? "#your-team" : "#register"}`}>
                  {enrolled ? "Open your team" : "View event & register"}
                </Link>
              </div>
            </article>
          );
        })}
      </section>

      <aside className="hkh-note">
        <p><strong>Not sure which one?</strong> Choose the live sprint if you want to code and deploy a product. Choose Xpectrum if you want to map a real process, connect AI decisions and build the reliable path around them.</p>
      </aside>
    </main>
  );
}
