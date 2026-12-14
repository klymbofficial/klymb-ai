"use client";

/**
 * A person's name anywhere on an Upskill course page that opens their panel
 * in the progress table (UpskillPeople listens for OPEN_PERSON), without
 * leaving the page.
 */
export const OPEN_PERSON = "upskill:open-person";

export function OpenPerson({ email, className, children }: { email: string; className?: string; children: React.ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new CustomEvent(OPEN_PERSON, { detail: email }))}>
      {children}
    </button>
  );
}
