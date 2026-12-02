"use client";

import Link from "next/link";
import { useActionState } from "react";
import { setUpAccount, type SetupState } from "@/app/org/[slug]/setup/actions";
import { Button } from "@/components/ui/Button";

const input =
  "block w-full rounded-md border border-line/40 bg-card px-3 py-2.5 text-sm transition-[border-color,box-shadow] duration-200 placeholder:text-muted/70 hover:border-line/70 focus:border-ink/60 focus:ring-4 focus:ring-ink/5 focus:outline-none";

/** The welcome email's setup link: choose a password, then straight into the workspace. */
export function AccountSetupForm({ token, email, signInHref, minLength }: { token: string; email: string; signInHref: string; minLength: number }) {
  const [state, action, pending] = useActionState(setUpAccount, {} as SetupState);

  if (state.expired) {
    return (
      <div className="mt-6 flex flex-col gap-4">
        <p role="alert" className="border-2 border-error bg-error-tint p-3 text-sm font-semibold text-error">{state.error}</p>
        <p className="text-sm text-muted">Ask your company&apos;s admin to send the welcome email again.</p>
        <Link href={signInHref} className="text-sm font-semibold text-ink underline underline-offset-2">Already set up? Sign in</Link>
      </div>
    );
  }

  return (
    <form action={action} className="mt-6 flex flex-col gap-4" noValidate>
      <input type="hidden" name="t" value={token} />
      {/* For password managers: the account this password belongs to. */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <div className="flex flex-col gap-1.5 text-sm">
        <span className="font-bold text-ink">Work email</span>
        <span className="rounded-md border border-line/30 bg-surface px-3 py-2.5 text-ink">{email}</span>
      </div>
      <label className="flex flex-col gap-1.5 text-sm font-bold text-ink">
        Choose a password
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={minLength}
          maxLength={128}
          required
          autoFocus
          aria-invalid={state.field === "password" || undefined}
          className={input}
        />
        <span className="text-xs font-normal text-muted">At least {minLength} characters.</span>
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-bold text-ink">
        Type it again
        <input
          name="confirm"
          type="password"
          autoComplete="new-password"
          maxLength={128}
          required
          aria-invalid={state.field === "confirm" || undefined}
          className={input}
        />
      </label>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Setting up..." : "Set up my account"}
      </Button>
      {state.error && <p role="alert" className="border-2 border-error bg-error-tint p-3 text-sm font-semibold text-error">{state.error}</p>}
    </form>
  );
}
