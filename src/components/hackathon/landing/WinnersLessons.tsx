export interface Lesson {
  place: number;
  team: string;
  problem: string | null;
  title: string;
  body: string;
  /** The winner's own log or journal, where the move came from. */
  href: string | null;
}

type Props = { lessons: Lesson[]; lede: string; linkLabel: string };

/**
 * Under the podium: one move from each winner's own log or build journal,
 * told in our words, so the next hackathon starts from what won this one.
 */
export function WinnersLessons({ lessons, lede, linkLabel }: Props) {
  if (!lessons.length) return null;
  return (
    <section className="hk-section hk-lessons" aria-labelledby="hk-lessons-title">
      <p className="hk-lessons__kicker">Learn from the winners</p>
      <h2 className="hk-h2" id="hk-lessons-title">What the winners did differently</h2>
      <p className="hk-lede">{lede}</p>
      <ol className="hk-lessons__list">
        {lessons.map((l) => (
          <li key={l.place} className="hk-lesson" data-n={`0${l.place}`}>
            <p className="hk-lesson__who">#{l.place} · {l.team}{l.problem ? ` · ${l.problem}` : ""}</p>
            <h3 className="hk-lesson__title">{l.title}</h3>
            <p className="hk-lesson__body">{l.body}</p>
            {l.href && <a className="hk-lesson__link" href={l.href} target="_blank" rel="noopener noreferrer nofollow">{linkLabel} <span aria-hidden="true">↗</span></a>}
          </li>
        ))}
      </ol>
    </section>
  );
}
