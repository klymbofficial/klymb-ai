"use client";

import { useActionState } from "react";
import { submitContestPost, type PostResult } from "@/app/(site)/hackathons/post-and-win/actions";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormField";

/** One person's LinkedIn post; it can be changed until the links close. */
export function PostContestForm({ savedUrl, closesLabel }: { savedUrl: string | null; closesLabel: string }) {
  const [state, action, pending] = useActionState<PostResult, FormData>(submitContestPost, null);
  const v = state?.values;
  return (
    <form key={v?.postUrl ?? savedUrl ?? "new"} action={action} className="flex flex-col gap-5" noValidate>
      <TextField id="postUrl" label="Link to your LinkedIn post" type="url" maxLength={1000} defaultValue={v?.postUrl ?? savedUrl ?? ""} placeholder="https://www.linkedin.com/posts/…" error={state?.errors?.postUrl} />
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" soft disabled={pending} aria-busy={pending}>{pending ? "Saving…" : savedUrl ? "Update my post" : "Submit my post"}</Button>
        {state?.ok && !pending && <p role="status" className="text-sm font-bold text-red-deep">You&rsquo;re in. You can change your link until {closesLabel}.</p>}
        {state?.message && !pending && <p role="alert" className="text-sm font-semibold text-error">{state.message}</p>}
      </div>
    </form>
  );
}
