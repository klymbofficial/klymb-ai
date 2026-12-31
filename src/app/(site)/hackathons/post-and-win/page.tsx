import type { Metadata } from "next";
import { headers } from "next/headers";
import { auth, verifiedEmailFrom } from "@/auth";
import { PostExamples, type PostExample } from "@/components/hackathon/PostExamples";
import { PostContestForm } from "@/components/hackathon/PostContestForm";
import { Countdown } from "@/components/hackathon/landing/Countdown";
import { HackathonSignIn } from "@/components/hackathon/landing/HackathonSignIn";
import { POST_CONTEST, postContestStage } from "@/data/hackathon/post-contest";
import { contestPerson } from "@/lib/hackathon-posts";
import { inAppBrowser } from "@/lib/sd-offer";
import "@/components/hackathon/landing/hackathon.css";
import "@/components/hackathon/post-contest.css";

const title = "Post your hackathon project, win goodies";
const description = "Built a project for the Klymb hackathon? Post it on LinkedIn, tag Klymb.ai and Xpectrum, and submit your link. The post with the most engagement wins.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: "Klymb.ai", locale: "en_IN", title, description },
  twitter: { card: "summary_large_image", site: "@KlymbAI", title, description },
};

const EXAMPLES: PostExample[] = [
  {
    title: "Show the demo",
    hint: "Best with a screen recording or a screenshot of it working.",
    text: `I built [project name] in 48 hours. 🚀

It helps [who it is for] to [what it does].

Here is how it works:
1. [First step]
2. [Second step]
3. [The result]

Built for the hackathon by @Klymb.ai and @Xpectrum.

Try it here: [your link]
What would you add next?

#KlymbAIHackathon`,
  },
  {
    title: "Tell the story",
    hint: "Best with a photo of you or your team building.",
    text: `48 hours. One idea. A lot of chai. ☕

At the start, all we had was [the problem you picked].

Halfway through, [what broke or went wrong].

So we [what you changed], and it finally worked.

Meet [project name]: [one line on what it does].

Thank you @Klymb.ai and @Xpectrum for the push.

Have you ever built something in a weekend?

#KlymbAIHackathon`,
  },
  {
    title: "Share what you learned",
    hint: "Best with a picture of your workflow or your code.",
    text: `3 things I learned by building [project name] with AI:

1. [What AI did well]
2. [What you had to fix yourself]
3. [What you would do differently]

It does [what it does], and I built it for the @Klymb.ai and @Xpectrum hackathon.

Which one surprised you most?

#KlymbAIHackathon`,
  },
];

/** The LinkedIn post contest for everyone who built a project for the December hackathons. */
export default async function PostAndWinPage({ searchParams }: { searchParams: Promise<{ signin?: string }> }) {
  const c = POST_CONTEST;
  const stage = postContestStage();
  const email = verifiedEmailFrom(await auth());
  const person = email ? await contestPerson(email) : null;
  const saved = person && person !== "unavailable" ? person.saved : null;
  const inApp = inAppBrowser((await headers()).get("user-agent") ?? "");
  const signInFailed = (await searchParams).signin === "failed";
  const link = "font-bold text-red-deep underline underline-offset-2";
  const open = stage === "open";

  const steps = [
    { title: "Post your project", body: "On LinkedIn. Show what you built and how. Keep the post public so we can see it." },
    {
      title: "Tag both of us",
      body: <>Type @ in your post and pick {c.tags.map((t, i) => <span key={t.name}>{i > 0 && " and "}<a href={t.url} target="_blank" rel="noopener noreferrer" className="pw-link">{t.name}</a></span>)}. <b>This is mandatory:</b> posts without both tags won&rsquo;t be counted.</>,
    },
    { title: "Submit your link", body: "Copy the link to your post and paste it at the bottom of this page." },
  ];

  return (
    <div className="pw">
      <div className="hk">
        <header className="hk-section pw-hero">
          <div>
            <p className="pw-badge">LinkedIn challenge</p>
            <h1>Post your project. <em>Win goodies.</em></h1>
            <p className="pw-hero__sub">Built something for the hackathon? Show it off on LinkedIn. The one post with the most engagement wins prize goodies from us.</p>
            {open ? (
              <>
                <Countdown targetIso={c.closesUtc} label="Time left to submit your post" />
                <p className="pw-hero__by">Submit by <b>{c.closesLabel}</b></p>
                <div className="pw-actions">
                  <a href="#register" className="pw-btn pw-btn--main">{saved ? "See my post" : "Submit my post"}</a>
                  <a href="#examples" className="pw-btn pw-btn--ghost">See example posts</a>
                </div>
              </>
            ) : (
              <p className="pw-hero__by">{stage === "counting" ? <>Submissions have closed. We count engagement on <b>{c.countLabel}</b>.</> : "This contest has ended. Thank you to everyone who posted."}</p>
            )}
          </div>
          <div className="pw-top">
            <p className="pw-top__crown"><span aria-hidden="true">🏆 </span>Top post</p>
            <div className="pw-li">
              <div className="pw-li__who"><span className="pw-li__face" aria-hidden="true" /><span><strong>You</strong><small>Your headline · Now</small></span></div>
              <p className="pw-li__text">I built this in 48 hours at the <b>@Klymb.ai</b> and <b>@Xpectrum</b> hackathon 🚀 Here&rsquo;s what it does and how I made it 👇</p>
              <div className="pw-shot"><small>MY HACKATHON PROJECT</small><span>Your demo, screenshot or video goes here.</span></div>
              <p className="pw-stats"><span><span aria-hidden="true">❤️ </span>1.2k<span className="sr-only"> reactions</span></span><span><span aria-hidden="true">💬 </span>248<span className="sr-only"> comments</span></span><span><span aria-hidden="true">🔁 </span>96<span className="sr-only"> reposts</span></span></p>
            </div>
            <p className="pw-top__note">An example. Yours could be the top post.</p>
          </div>
        </header>

        <section className="hk-section pw-strip" aria-labelledby="who-title">
          <h2 id="who-title"><span aria-hidden="true">🎁 </span>Won or not, <em>you can enter</em></h2>
          <p>Hackathon results make no difference here. There is just one condition: you created a project for the Vibe Code Hackathon or the Klymb × Xpectrum Workflow Hackathon.</p>
        </section>

        <section className="hk-section" aria-labelledby="how-title">
          <h2 id="how-title" className="pw-h2">Three steps to enter</h2>
          <ol className="pw-steps">
            {steps.map((s, i) => (
              <li key={s.title}>
                <span className="pw-steps__n" aria-hidden="true">{i + 1}</span>
                <div><h3>{s.title}</h3><p>{s.body}</p></div>
              </li>
            ))}
          </ol>
        </section>

        {open && (
          <section id="examples" className="hk-section" aria-labelledby="examples-title">
            <h2 id="examples-title" className="pw-h2">Not sure what to write? Start with one of these.</h2>
            <p className="pw-lede">Copy an example, fill in the highlighted parts and make it sound like you.</p>
            <PostExamples examples={EXAMPLES} />
            <p className="pw-tip"><b>Tags don&rsquo;t copy over.</b> After you paste, delete @Klymb.ai and @Xpectrum, type @ again and pick each page from LinkedIn&rsquo;s list. A real tag turns into a link.</p>
          </section>
        )}

        <section className="hk-section" aria-labelledby="win-title">
          <h2 id="win-title" className="pw-h2">Most engagement wins</h2>
          <div className="pw-cards">
            <div className="pw-card"><h3>What we count</h3><p>Reactions, comments and reposts, added together.</p></div>
            <div className="pw-card"><h3>When we count</h3><p><b>{c.countLabel}</b>. Your post keeps growing until then, so post early.</p></div>
            <div className="pw-card"><h3>Who wins</h3><p>One winner: the submitted post with the highest total that tags both Klymb.ai and Xpectrum.</p></div>
          </div>
        </section>

        <section id="register" className="hk-section pw-form" aria-labelledby="submit-title">
          <div>
            <h2 id="submit-title" className="pw-h2">{saved ? "Your post" : "Submit your post"}</h2>
            {open && <p className="pw-lede">{saved ? "You\u2019re in. You can change your link" : "Posted already? Paste your link here"} until {c.closesLabel}.</p>}
          </div>
          <div>
          {stage !== "open" ? (
            <div className="hk-card text-sm">
              {person === "unavailable"
                ? "Submissions have closed. We couldn\u2019t load your post just now."
                : saved
                ? <>We have your post: <a href={saved.postUrl} target="_blank" rel="noopener noreferrer" className={`${link} break-all`}>{saved.postUrl}</a></>
                : "Submissions have closed."}
            </div>
          ) : !email ? (
            <HackathonSignIn purpose="post" inAppBrowser={inApp} failed={signInFailed} hackathonSlug={c.slug} />
          ) : person === "unavailable" ? (
            <div className="hk-card text-sm" role="alert">We couldn&rsquo;t load your registration just now. Please refresh the page in a minute.</div>
          ) : !person ? (
            <div className="hk-card">
              <p className="font-bold text-ink">This Google account isn&rsquo;t registered for either hackathon.</p>
              <p className="mt-1 mb-5 text-sm text-muted">You&rsquo;re signed in as {email}. Continue with the account you registered with.</p>
              <HackathonSignIn purpose="post" bare inAppBrowser={inApp} failed={signInFailed} hackathonSlug={c.slug} />
            </div>
          ) : (
            <div className="hk-card">
              <PostContestForm savedUrl={saved?.postUrl ?? null} closesLabel={c.closesLabel} />
              <p className="mt-5 text-xs text-muted">One post per person. Submitting as {person.name} ({email}).</p>
            </div>
          )}
          </div>
        </section>
      </div>
    </div>
  );
}
