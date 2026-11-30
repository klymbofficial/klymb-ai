import Link from "next/link";
import { RequestInterview } from "@/components/analyst/RequestInterview";
import { ANALYST_OPENINGS } from "@/data/analyst-openings";
import type { Course } from "@/data/courses/types";
import { analystOffer } from "@/data/legal";
import { ANALYST_JOIN_PATH, ANALYST_PRICE, interviewStatus } from "@/lib/analyst-course";
import { formatINR } from "@/lib/format";
import type { Progress } from "@/components/course/course-progress";

/** Where the course page speaks about the interview: the offer to someone without a seat, and the way to it for someone with one. */
export function AnalystPanel({ course, enrolled, progress, requested }: { course: Course; enrolled: boolean; progress: Progress; requested: boolean }) {
  if (!enrolled) {
    return (
      <div className="crs-frame">
        <div className="crs-frame-title">{formatINR(ANALYST_PRICE)}, and a guaranteed interview when you finish</div>
        <p className="crs-frame-how">{analystOffer.promise}</p>
        <p style={{ margin: "0 0 8px" }}><strong>What finishing means.</strong> {analystOffer.finishing}</p>
        <p style={{ margin: "0 0 8px" }}>{analystOffer.notAJob}</p>
        {ANALYST_OPENINGS.length > 0 && (
          <>
            <p style={{ margin: "12px 0 4px", fontWeight: 700 }}>Open roles</p>
            <ul style={{ margin: 0 }}>
              {ANALYST_OPENINGS.map((o) => <li key={`${o.title}-${o.where}`}><strong>{o.title}</strong> · {o.where}. {o.summary}</li>)}
            </ul>
          </>
        )}
        <p style={{ margin: "12px 0" }}><Link href={ANALYST_JOIN_PATH} className="crs-btn">Join for {formatINR(ANALYST_PRICE)} →</Link></p>
        <p className="crs-frame-cap">{analystOffer.refund} Terms in the <Link href="/refund-policy">refund policy</Link>.</p>
      </div>
    );
  }

  const status = interviewStatus(course.modules.map((m) => m.slug), progress);
  const titleOf = (slug: string) => course.modules.find((m) => m.slug === slug)?.title ?? slug;
  return (
    <div className="crs-frame">
      <div className="crs-frame-title">Your interview</div>
      <p className="crs-frame-how">{analystOffer.promise}</p>
      <p style={{ margin: "0 0 8px" }}>
        <strong>{status.done} of {status.total}</strong> modules complete · <strong>{status.passed} of {status.total}</strong> quizzes passed at 70% or more.
      </p>
      {requested || status.eligible ? (
        <RequestInterview requested={requested} />
      ) : (
        <>
          <p style={{ margin: "0 0 4px" }}>Still to do:</p>
          <ul style={{ margin: 0 }}>
            {status.missing.slice(0, 4).map((m) => (
              <li key={m.module}>
                <Link href={`/learn/courses/${course.slug}/${m.module}`}>{titleOf(m.module)}</Link>
                {" "}({m.needs === "both" ? "read it and pass its quiz" : m.needs === "complete" ? "mark it complete" : "pass its quiz"})
              </li>
            ))}
          </ul>
          {status.missing.length > 4 && <p style={{ margin: "4px 0 0" }}>and {status.missing.length - 4} more.</p>}
        </>
      )}
      <p className="crs-frame-cap">{analystOffer.notAJob}</p>
    </div>
  );
}
