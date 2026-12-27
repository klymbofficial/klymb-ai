import type { CSSProperties } from "react";
import type { Scorecard as Card } from "@/lib/hackathon-scorecard";
import { ordinal, points } from "@/lib/hackathon-results";

/** More cases than this fold away behind "See every case"; fewer are listed in full. */
const LIST_UP_TO = 12;

const share = (v: number, max: number) => ({ "--v": String(max > 0 ? Math.max(0, Math.min(1, v / max)) : 0) }) as CSSProperties;

/**
 * A team's own scorecard, on its part of the page once the winners are out:
 * the total and its place in the problem, the test points with every case's
 * score and reason, and the judges' marks with their comments.
 */
export function Scorecard({ card }: { card: Card }) {
  const { tests, judges, cases } = card;
  const folded = cases.length > LIST_UP_TO;
  const caseList = (
    <ol className="hk-cases">
      {cases.map((c, i) => (
        <li key={`${c.label}-${i}`} className="hk-case" style={{ "--s": String(Math.round(c.score)) } as CSSProperties}>
          <span className="hk-case__dot" aria-hidden="true" />
          <span className="hk-case__label">{c.label}{c.kind === "live" && <em> live</em>}</span>
          <span className="hk-case__score">{points(c.score)}<small>/100</small></span>
          {c.note && <p className="hk-case__note">{c.note}</p>}
        </li>
      ))}
    </ol>
  );

  return (
    <section className="hk-score" id="your-scorecard" aria-labelledby="hk-score-title">
      <div className="hk-score__top">
        <div className="hk-score__dial" style={{ "--p": String(Math.round(card.total)) } as CSSProperties}>
          <span><b>{points(card.total)}</b><small>out of 100</small></span>
        </div>
        <div className="hk-score__headline">
          <p className="hk-score__kicker">Your scorecard · {card.briefTitle}</p>
          <h3 id="hk-score-title" className="hk-score__rank">{ordinal(card.rank)} in {card.briefTitle}</h3>
          <p className="hk-score__best">The top score in this problem was {points(card.best)}. Every entry was run on the same hidden cases.</p>
        </div>
      </div>

      <div className="hk-score__grid">
        {tests && (
          <section className="hk-score__block" aria-label="Test cases">
            <h4>Test cases <span><b>{points(tests.points)}</b> of {tests.max}</span></h4>
            <ul className="hk-bars">
              {tests.breakdown.map((b) => (
                <li key={b.label} className="hk-bar">
                  <span>{b.label}</span><span className="hk-bar__value">{points(b.points)} of {b.max}</span>
                  <span className="hk-bar__track" aria-hidden="true"><span className="hk-bar__fill" style={share(b.points, b.max)} /></span>
                </li>
              ))}
            </ul>
            {cases.length > 0 && (
              <>
                <p className="hk-score__label">Each case, out of 100</p>
                <div className="hk-strip" aria-hidden="true">
                  {cases.map((c, i) => <i key={i} style={{ "--s": String(Math.round(c.score)) } as CSSProperties} title={`${c.label}: ${points(c.score)}`} />)}
                </div>
                {folded ? <details className="hk-score__more"><summary>See every case and why it scored what it did</summary>{caseList}</details> : caseList}
              </>
            )}
          </section>
        )}

        {judges && (
          <section className="hk-score__block" aria-label="Judges">
            <h4>Judges <span><b>{points(judges.points)}</b> of 30</span></h4>
            <p className="hk-score__source">
              {judges.source === "judges"
                ? "Marked by a judge against the three criteria below."
                : "A first draft by AI, which read your repo, README and AI-usage log against the three criteria. A judge marked every entry that could still win its problem."}
            </p>
            <ul className="hk-bars">
              {judges.marks.map((m) => (
                <li key={m.label} className="hk-bar">
                  <span>{m.label}</span><span className="hk-bar__value">{points(m.value)} of 10</span>
                  <span className="hk-bar__track" aria-hidden="true"><span className="hk-bar__fill" style={share(m.value, 10)} /></span>
                </li>
              ))}
            </ul>
            {judges.notes.length > 0 && (
              <>
                <p className="hk-score__label">{judges.source === "judges" ? "The judge's reasons" : "What the draft noticed"}</p>
                <ul className="hk-score__notes">{judges.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
              </>
            )}
          </section>
        )}
      </div>
    </section>
  );
}
