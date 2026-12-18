"use client";

import { useRef, useState, type ReactNode } from "react";
import { IconArrowRight } from "@/components/landing/parts";

const FACES = ["Overview", "Outline"] as const;

/**
 * One course on the For Teams page. On wide screens the dark overview and
 * the outline sit side by side. On phones (user, 18 Dec: the stacked card
 * was far too long) the two are faces of one card: an Overview | Outline
 * switch on top, and the visitor swipes or taps between them, so the card
 * is only as tall as its taller face (teams.css, .tm-track).
 */
export function CourseCard({ titleId, overview, outline }: { titleId: string; overview: ReactNode; outline: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [face, setFace] = useState(0);

  const show = (i: number) => {
    const t = track.current;
    const el = t?.children[i] as HTMLElement | undefined;
    const first = t?.children[0] as HTMLElement | undefined;
    if (!t || !el || !first) return;
    t.scrollTo({ left: el.offsetLeft - first.offsetLeft, behavior: "smooth" });
    setFace(i);
  };

  // Swiping moves the switch's pill along with the card.
  const onScroll = () => {
    const t = track.current;
    if (!t || !t.clientWidth) return;
    const i = Math.round(t.scrollLeft / t.clientWidth);
    if (i !== face) setFace(i);
  };

  return (
    <article className="tm-course" aria-labelledby={titleId} data-reveal="">
      <div className="tm-switch" data-face={face}>
        <span className="tm-switch-pill" aria-hidden="true" />
        {FACES.map((f, i) => (
          <button key={f} type="button" aria-pressed={face === i} onClick={() => show(i)}>
            {f}
          </button>
        ))}
      </div>
      <div ref={track} className="tm-track" onScroll={onScroll}>
        <div className="tm-course-side">
          {overview}
          <button type="button" className="tm-to-outline" onClick={() => show(1)}>
            See the outline <IconArrowRight size={16} />
          </button>
        </div>
        <div className="tm-course-outline">{outline}</div>
      </div>
    </article>
  );
}
