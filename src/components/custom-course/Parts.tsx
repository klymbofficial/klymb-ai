import clsx from "clsx";
import { Badge } from "@/components/company/HiringParts";
import { STATUS_LABEL, STATUS_TONE, type Question, type RequestStatus } from "@/lib/custom-course/rules";

/**
 * Pieces the custom-course pages share, for the company and the Klymb team.
 * No hooks, so server pages can use them.
 */

export const FIELD = "block w-full min-h-10 rounded-md border border-line/50 bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none aria-[invalid=true]:border-error disabled:bg-paper disabled:text-muted";
export const LABEL = "mb-1.5 block text-sm font-semibold";
export const HINT = "mt-1 text-xs text-muted";
export const EYEBROW = "text-[0.7rem] font-extrabold uppercase tracking-[0.12em] text-muted";

export function StatusBadge({ status }: { status: RequestStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>;
}

/** A thin bar with what's done out of how many. */
export function ProgressBar({ done, total, label }: { done: number; total: number; label?: string }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-3 text-xs text-muted">
        <span>{label ?? "Videos"}</span>
        <span className="tabular-nums font-semibold text-ink">{total > 0 ? `${done} of ${total}` : "—"}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={label ?? "Videos ready"}>
        <div className="h-full rounded-full bg-red-strong transition-[width]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

const STEPS: { label: string; on: RequestStatus[] }[] = [
  { label: "Brief", on: ["draft"] },
  { label: "Outline", on: ["outlining", "outline_ready"] },
  { label: "Production", on: ["producing"] },
  { label: "Delivered", on: ["delivered"] },
];

/** Where a course is in its life, as four steps. */
export function Stepper({ status }: { status: RequestStatus }) {
  const current = STEPS.findIndex((s) => s.on.includes(status));
  return (
    <ol className="flex items-center gap-2 overflow-x-auto text-xs sm:gap-3" aria-label="Course progress">
      {STEPS.map((s, i) => {
        const done = i < current || status === "delivered";
        const on = i === current && status !== "delivered";
        return (
          <li key={s.label} className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span
              aria-current={on ? "step" : undefined}
              className={clsx(
                "flex items-center gap-2 rounded-full border px-3 py-1.5 font-bold",
                done && "border-transparent bg-ink text-paper",
                on && "border-red-strong bg-white text-ink ring-2 ring-red-strong/15",
                !done && !on && "border-line/40 bg-white text-muted",
              )}
            >
              <span className={clsx("grid size-4 place-items-center rounded-full text-[0.6rem]", done ? "bg-paper text-ink" : on ? "bg-red-strong text-white" : "bg-surface text-muted")}>
                {done ? "✓" : i + 1}
              </span>
              {s.label}
            </span>
            {i < STEPS.length - 1 && <span aria-hidden="true" className={clsx("h-px w-4 sm:w-8", i < current ? "bg-ink" : "bg-line/40")} />}
          </li>
        );
      })}
    </ol>
  );
}

const LETTERS = ["A", "B", "C", "D"];

/** A set of questions with the right answer marked and explained. */
export function QuestionList({ questions, showAnswers = true }: { questions: Question[]; showAnswers?: boolean }) {
  return (
    <ol className="space-y-4">
      {questions.map((q, i) => (
        <li key={i} className="rounded-md border border-line/25 bg-paper/40 p-4">
          <p className="text-sm font-semibold"><span className="mr-1.5 tabular-nums text-muted">{i + 1}.</span>{q.q}</p>
          <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {q.options.map((o, j) => {
              const right = showAnswers && j === q.answer;
              return (
                <li key={j} className={clsx("flex gap-2 rounded border px-2.5 py-1.5 text-sm", right ? "border-[#14532d]/40 bg-[#e4f2ec] text-[#14532d]" : "border-line/25 bg-white")}>
                  <span className="font-bold">{LETTERS[j]}</span>
                  <span className="min-w-0">{o}</span>
                  {right && <span className="sr-only">(right answer)</span>}
                </li>
              );
            })}
          </ul>
          {showAnswers && (
            <p className="mt-3 text-xs text-muted">
              <span className="font-bold text-ink">Why: </span>{q.explanation}
              {q.cites && <span className="ml-1.5 whitespace-nowrap rounded bg-surface px-1.5 py-0.5 font-mono text-[0.65rem] text-ink">{q.cites}</span>}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}

export function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}

export function fmtSize(chars: number): string {
  if (chars < 1000) return `${chars} characters`;
  const words = Math.round(chars / 6);
  return words >= 1000 ? `${(words / 1000).toFixed(1)}k words` : `${words} words`;
}
