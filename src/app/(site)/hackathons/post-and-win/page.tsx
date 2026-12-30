import type { Metadata } from "next";
import { headers } from "next/headers";
import { auth, verifiedEmailFrom } from "@/auth";
import { PostContestForm } from "@/components/hackathon/PostContestForm";
import { Countdown } from "@/components/hackathon/landing/Countdown";
import { HackathonSignIn } from "@/components/hackathon/landing/HackathonSignIn";
import { POST_CONTEST, postContestStage } from "@/data/hackathon/post-contest";
import { contestPerson } from "@/lib/hackathon-posts";
import { inAppBrowser } from "@/lib/sd-offer";
import "@/components/hackathon/landing/hackathon.css";

const title = "Post your hackathon project, win goodies";
const description = "Built a project for the Klymb hackathon? Post it on LinkedIn, tag Klymb.ai and Xpectrum, and submit your link. The post with the most engagement wins.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: "Klymb.ai", locale: "en_IN", title, description },
  twitter: { card: "summary_large_image", site: "@KlymbAI", title, description },
};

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

  const steps = [
    { title: "Post your project on LinkedIn", body: "Show what you built and how you built it. Keep the post public so we can see it." },
    {
      title: "Tag Klymb.ai and Xpectrum",
      body: <>Type @ in your post and pick both company pages: {c.tags.map((t, i) => <span key={t.name}>{i > 0 && " and "}<a href={t.url} target="_blank" rel="noopener noreferrer" className={link}>{t.name}</a></span>)}.</>,
    },
    { title: "Submit your post link", body: <>Paste it on this page by <b>{c.closesLabel}</b>.</> },
  ];

  return (
    <div className="hk">
      <header className="hk-section text-center">
        <h1 className="hk-hero__title">Post your project. <em>Win goodies.</em></h1>
        <p className="hk-hero__sub" style={{ margin: "20px auto 0" }}>Built something for the hackathon? Share it on LinkedIn. The one post with the most engagement wins prize goodies from us.</p>
        {stage === "open" ? (
          <>
            <div className="mt-8"><Countdown targetIso={c.closesUtc} label="Time left to submit your post" /></div>
            <p className="hk-dates">Submit by <b>{c.closesLabel}</b></p>
            <a href="#register" className="hk-btn hk-btn--primary mt-6">{saved ? "See my post" : "Submit my post"}</a>
          </>
        ) : (
          <p className="hk-dates">{stage === "counting" ? <>Submissions have closed. We count engagement on <b>{c.countLabel}</b>.</> : "This contest has ended. Thank you to everyone who posted."}</p>
        )}
      </header>

      <section className="hk-section" aria-labelledby="who-title">
        <div className="hk-card">
          <h2 id="who-title" className="hk-h2">Open to everyone who built a project</h2>
          <p className="hk-lede">It makes no difference whether you won the hackathon or not. There is just one condition: you created a project for the Vibe Code Hackathon or the Klymb × Xpectrum Workflow Hackathon.</p>
        </div>
      </section>

      <section className="hk-section" aria-labelledby="how-title">
        <h2 id="how-title" className="hk-h2">How to take part</h2>
        <ol className="hk-cards md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="hk-card">
              <p className="display text-2xl text-red-deep" aria-hidden="true">{i + 1}</p>
              <h3 className="mt-2 text-lg font-extrabold text-ink">{s.title}</h3>
              <p className="mt-2 text-sm text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="hk-section" aria-labelledby="win-title">
        <h2 id="win-title" className="hk-h2">How the winner is chosen</h2>
        <p className="hk-lede">We add up the reactions, comments and reposts on every submitted post on <b>{c.countLabel}</b>. The post with the highest total wins, and there is one winner. Your post keeps gaining engagement after submissions close, right up to the count.</p>
      </section>

      <section id="register" className="hk-section hk-mine" aria-labelledby="submit-title">
        <h2 id="submit-title" className="hk-h2">{saved ? "Your post" : "Submit your post"}</h2>
        <div className="mt-6 max-w-2xl">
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
              <PostContestForm saved={saved} projectUrl={person.projectUrl} closesLabel={c.closesLabel} />
              <p className="mt-5 text-xs text-muted">One post per person. Submitting as {person.name} ({email}).</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
