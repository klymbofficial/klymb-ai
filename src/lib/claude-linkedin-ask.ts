import { normaliseEmail } from "@/lib/email";

/** Only these admins get the per-learner WhatsApp buttons (the Klymb account and Sarthak, 4 Dec), not every admin. */
const SENDERS = ["klymbofficial@gmail.com", "sarthakgupta.ksj@gmail.com"];
export const canSendClaudeLinkedinAsk = (email: unknown) => SENDERS.includes(normaliseEmail(email) ?? "");

/**
 * The personal WhatsApp ask to one Claude bootcamp learner: post on LinkedIn
 * and drop the link in the group. {name} becomes their first name and
 * {group} the group invite; it can still be edited in WhatsApp before sending.
 */
export const CLAUDE_LINKEDIN_MESSAGE = `Hi {name} 👋 This is Team Klymb.ai.

Welcome to the Claude AI Engineer Bootcamp! One small ask: *tell LinkedIn you're joining* 🚀

Why it matters:
✅ Recruiters and our partner companies can see your work and reach out
✅ It shows you're building with AI, not just using it
✅ Your network grows with people learning the same skills

How (2 minutes):
1️⃣ Open klymb.ai/dashboard and copy your poster prompt and caption
2️⃣ Make your poster in ChatGPT or Gemini with your photo
3️⃣ Post it on LinkedIn and tag *Klymb.ai*
4️⃣ Share your post link in our bootcamp WhatsApp group: {group}

We'll like, comment and reshare your post so it reaches more people. Let's get you noticed! 💪`;
