/**
 * The ask to every Claude bootcamp learner: post on LinkedIn and drop the
 * link in the group. WhatsApp can't send to many people from a link, so the
 * button opens WhatsApp with this typed in and the admin picks the group or a
 * broadcast list there.
 */
import { normaliseEmail } from "@/lib/email";

/** Only these admins see the button (the Klymb account and Sarthak, 4 Dec), not every admin. */
const SENDERS = ["klymbofficial@gmail.com", "sarthakgupta.ksj@gmail.com"];
export const canSendClaudeLinkedinAsk = (email: unknown) => SENDERS.includes(normaliseEmail(email) ?? "");

export const CLAUDE_LINKEDIN_MESSAGE = `Hi everyone 👋

One small ask from Team Klymb.ai: *tell LinkedIn you're joining the Claude AI Engineer Bootcamp* 🚀

Why it matters:
✅ Recruiters and our partner companies can see your work and reach out
✅ It shows you're building with AI, not just using it
✅ Your network grows with people learning the same skills

How (2 minutes):
1️⃣ Open klymb.ai/dashboard and copy your poster prompt and caption
2️⃣ Make your poster in ChatGPT or Gemini with your photo
3️⃣ Post it on LinkedIn and tag *Klymb.ai*
4️⃣ Share your post link here in the group 👇

We'll like, comment and reshare your posts so they reach more people. Let's get you noticed! 💪`;

export function ClaudeLinkedinShare() {
  return (
    <a
      href={`https://wa.me/?text=${encodeURIComponent(CLAUDE_LINKEDIN_MESSAGE)}`}
      target="_blank"
      rel="noopener noreferrer"
      title="Opens WhatsApp with the message typed in. Pick the Claude group or a broadcast list, then send."
      className="inline-flex items-center gap-2 bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
    >
      Claude: send LinkedIn ask on WhatsApp
    </a>
  );
}
