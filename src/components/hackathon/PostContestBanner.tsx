import Link from "next/link";
import { POST_CONTEST, postContestStage } from "@/data/hackathon/post-contest";

/** The way to the LinkedIn post contest from the hackathon pages. Gone once its links close. */
export function PostContestBanner() {
  if (postContestStage() !== "open") return null;
  return (
    <aside aria-labelledby="post-contest-title" className="flex flex-col items-start gap-4 rounded-card bg-[#83050b] p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-7">
      <div>
        <h2 id="post-contest-title" className="m-0 text-lg font-extrabold text-white">Built a project? Post it on LinkedIn and win goodies.</h2>
        <p className="m-0 mt-1 text-sm text-white/85">Open to everyone who built one, whether you won or not. Submit your post by {POST_CONTEST.closesLabel}.</p>
      </div>
      <Link href={`/hackathons/${POST_CONTEST.slug}`} className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-white px-6 text-sm font-bold text-[#83050b] hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">See how to enter</Link>
    </aside>
  );
}
