"use client";

import { useActionState } from "react";
import { submitContestPost, type PostResult } from "@/app/(site)/hackathons/post-and-win/actions";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormField";

/** One person's LinkedIn post and the project it is about; it can be changed until the links close. */
export function PostContestForm({ saved, projectUrl, closesLabel }: { saved: { postUrl: string; projectUrl: string } | null; projectUrl: string; closesLabel: string }) {
  const [state, action, pending] = useActionState<PostResult, FormData>(submitContestPost, null);
  const v = state?.values;
  return (
    <form key={v ? JSON.stringify(v) : saved ? `${saved.postUrl} ${saved.projectUrl}` : "new"} action={action} className="flex flex-col gap-5" noValidate>
      <TextField id="postUrl" label="Link to your LinkedIn post" type="url" maxLength={1000} defaultValue={v?.postUrl ?? saved?.postUrl ?? ""} placeholder="https://www.linkedin.com/posts/…" error={state?.errors?.postUrl} />
      <TextField id="projectUrl" label="Link to the project you built for the hackathon" type="url" maxLength={500} defaultValue={v?.projectUrl ?? saved?.projectUrl ?? projectUrl} placeholder="https://" error={state?.errors?.projectUrl} />
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" soft disabled={pending} aria-busy={pending}>{pending ? "Saving…" : saved ? "Update my post" : "Submit my post"}</Button>
        {state?.ok && !pending && <p role="status" className="text-sm font-bold text-red-deep">You&rsquo;re in. You can change your links until {closesLabel}.</p>}
        {state?.message && !pending && <p role="alert" className="text-sm font-semibold text-error">{state.message}</p>}
      </div>
    </form>
  );
}
