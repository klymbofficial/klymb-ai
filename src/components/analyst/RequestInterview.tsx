"use client";

import { useState, useTransition } from "react";
import { requestAnalystInterview } from "@/app/(site)/courses/data-analyst/actions";

const WORDS: Record<string, string> = {
  "signed-out": "Please sign in again, then try once more.",
  "no-seat": "This account does not have the course.",
  "not-yet": "Some modules or quizzes are still open. Check the list above.",
  "no-details": "We have no contact details for this seat. Write to team@klymb.ai and we will arrange your interview.",
  error: "We could not save your request. Please try again.",
};

/** The finisher's button. The server decides whether it is earned; this only asks and reports. */
export function RequestInterview({ requested }: { requested: boolean }) {
  const [done, setDone] = useState(requested);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (done) return <p role="status" className="font-semibold">Your interview is requested. We will contact you on the phone number and email you gave.</p>;

  return (
    <div>
      <button
        type="button"
        disabled={pending}
        className="crs-btn"
        onClick={() => start(async () => {
          setMessage(null);
          const r = await requestAnalystInterview();
          if (r.ok) setDone(true);
          else setMessage(WORDS[r.reason] ?? WORDS.error);
        })}
      >
        {pending ? "Requesting…" : "Request my interview"}
      </button>
      {message && <p role="alert" style={{ marginTop: 8, color: "var(--c-pri)", fontWeight: 600 }}>{message}</p>}
    </div>
  );
}
