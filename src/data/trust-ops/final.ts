/**
 * The final assessment (user, 17 Dec: "like System Design"): opens once all
 * eight modules are complete; 70% to pass, at most 3 tries; the key stays
 * hidden. Passing it earns the certificate. Three questions per module,
 * different from the module checks, all from the learner workbooks.
 */
import { q } from "./module-types";
import type { Lab } from "./types";

export const FINAL_PASS = 70;
export const FINAL_TRIES = 3;

const tasks = [
  // Module 1
  q("m1a", "A real photo has had one object removed and the gap filled in by AI. Which bucket?", ["Authentic", "Crude edit", "AI-edited", "Fully synthetic"], 2, "A real recording with one part changed by AI is AI-edited. Inpainting is not fully synthetic."),
  q("m1b", "Where do face swaps most often break?", ["In the background sky", "At the seam: jawline, hairline, a hand crossing the face, a head turning", "In the audio track", "In the file's metadata"], 1, "A face swap only replaces the face, so it breaks where the face meets the real head."),
  q("m1c", "A grainy, compressed photo from a messaging app looks blocky everywhere. What does the blockiness tell you?", ["It is AI-generated", "It is a crude edit", "Nothing about AI: compression is even across the frame", "It is a face swap"], 2, "Calling compressed or low-light footage fake is a classic trap. Even blockiness is compression, not a method clue."),
  // Module 2
  q("m2a", "A dramatic flood video is shared as happening today. What should you look for first?", ["A detector score", "The earliest copy, and whether date, place and event match the claim", "The file size", "Whether it has a watermark"], 1, "Recycled footage is one of the most common falsehoods. Source and context come before pixels."),
  q("m2b", "The \"CFO\" on a video call asks for an urgent, confidential transfer. What stops the fraud?", ["Asking them to turn their head", "A call-back on a number you already had", "Recording the call", "Asking a colleague on the same call"], 1, "A call-back on a known number is the one check the attacker can't fake."),
  q("m2c", "A clip is genuine footage, but the caption puts it in the wrong country and year. How do you describe it?", ["A deepfake", "AI-edited", "Real footage with false context", "Fully synthetic"], 2, "The footage is real; the claim is false. Act on the context, not on \"AI\"."),
  // Module 3
  q("m3a", "Two detectors from different vendors give 0.91 and 0.22 on the same file. What do you do?", ["Average them", "Trust the higher one", "Treat them as conflicting signals and weigh the checklist, source and context", "Trust the newer vendor"], 2, "Scores from different vendors can't be compared, and conflicting detectors on their own settle nothing."),
  q("m3b", "A file's content credentials (C2PA) are valid and show it came from a camera. What does that tell you?", ["Nothing", "Strong evidence about its origin, though not about the claim made with it", "It is certainly true", "It must be AI-made"], 1, "Valid credentials are a strong signal about where the file came from. The story attached to it still needs checking."),
  q("m3c", "What is acting on a detector score alone?", ["Good practice in a surge", "Acceptable for low-risk content", "A critical error", "Required by the DSA"], 2, "A score is one signal. Combine it with independent signals into one evidence level before acting."),
  // Module 4
  q("m4a", "Why might a classifier that is 95% accurate overall be unfair?", ["It can't be", "Its accuracy can be much lower in one language or community", "95% is too low", "Accuracy can't be measured"], 1, "An overall number can hide a much worse result for one language or community. Measure each one."),
  q("m4b", "A detector catches most fakes, but fakes are rare in your queue. What happens to its flags?", ["They are almost all right", "Many flags can be false alarms, because real items vastly outnumber fakes", "It flags nothing", "It flags only fakes"], 1, "With a low base rate, even a small false-alarm rate on the many real items can outnumber the true flags."),
  q("m4c", "Two reviewers agree 90% of the time on a yes/no label where 90% of items are \"no\". Is that strong agreement?", ["Yes, 90% is high", "Not necessarily: kappa corrects for agreement expected by chance", "Yes, if they are senior", "No agreement is possible"], 1, "When one answer dominates, high raw agreement can happen by chance. Kappa tells you how much is real."),
  // Module 5
  q("m5a", "Flag rate is up 35% on the same hour last week; everything else is normal. Which level?", ["L0", "L1", "L2", "L3"], 1, "One signal at amber calls for L1 Elevated."),
  q("m5b", "A fake video of a candidate is spreading fast with calls to gather at a polling station. Which level?", ["L1", "L2", "L3", "L4"], 3, "Risk of real-world harm at scale calls for L4 Contain, with legal and communications brought in."),
  q("m5c", "What makes a post-incident review blameless?", ["No one writes it down", "It looks at what happened and how to improve, not who to blame", "Only managers attend", "It is skipped when nothing went wrong"], 1, "People report problems honestly only when they won't be punished for it."),
  // Module 6
  q("m6a", "A Brazilian post uses a word that is harmless in Portugal but an insult in Brazil. The AI approved it. Which code?", ["E1", "E2", "E3", "E4"], 1, "The model missed the slang meaning: E2, slang or coded term missed."),
  q("m6b", "Why can romanised Hindi fare worst on newer tokenizers?", ["It is always spam", "It needs more tokens than native script and is more often misidentified", "It can't be read at all", "It has no slang"], 1, "On the GPT-4o tokenizer romanised Hindi needed more tokens than Devanagari, and it's often mistaken for English."),
  q("m6c", "Within how long should an accepted feedback item reach the local glossary?", ["48 hours", "A week", "A month", "After the next model update"], 0, "Within 48 hours of acceptance. Test sets follow within a week."),
  // Module 7
  q("m7a", "Who usually adds a hidden (machine-readable) AI label?", ["The person posting", "The maker of the AI tool", "The fact-checker", "The regulator"], 1, "Hidden labels (metadata, watermarks) usually come from the provider of the AI tool; visible labels from whoever publishes."),
  q("m7b", "The election commission posts where and how to vote. Is it a political ad under EU rules?", ["Yes", "No: official information on how to take part is excluded", "Only if paid", "Only in an election week"], 1, "Official information about how to take part in an election is excluded."),
  q("m7c", "Which is part of the six-part decision record?", ["The reviewer's opinion of the user", "Exceptions considered, such as satire, news value and personal capacity", "The user's follower count", "A prediction of the court's view"], 1, "Observed, evidence level, policy clause, exceptions considered, why the action is proportionate, and how to appeal."),
  // Module 8
  q("m8a", "In the capstone, a team of three has five roles to cover. What happens?", ["They can't run", "One person covers two roles", "The incident lead is dropped", "Communications is dropped"], 1, "In a team of three, one person covers two roles. Only the incident lead changes the fallback level."),
  q("m8b", "A real video gets a high detector score, has no credentials, and broadcasters showed it live. What's the right outcome?", ["Remove it", "Label it AI", "No evidence of manipulation; no removal, logged with both detector scores and sources", "Escalate to L4"], 2, "Missing credentials say nothing, and the context matches. The score was a false alarm on compressed real footage."),
  q("m8c", "A user appeals that your removal of their reclaimed-term post was wrong, and they're right. What do you do?", ["Defend the decision", "Reverse it and record why", "Ask them to repost", "Ignore the appeal"], 1, "Reversing is not failing. A reclaimed term used by its own community is E3, harmless local usage flagged."),
];

export const finalAssessment: Lab = {
  no: "final",
  slug: "final",
  module: 0,
  moduleTitle: "Final assessment",
  kind: "final",
  hideKey: true,
  tries: FINAL_TRIES,
  title: "Final assessment",
  minutes: 30,
  summary: `${tasks.length} questions across all eight modules. ${FINAL_PASS}% to pass; you have ${FINAL_TRIES} tries. Passing earns your certificate.`,
  setup: "Answer every question, then submit. You'll see your score and which questions you got right, but not the answers.",
  sections: [{ title: "Questions", brief: "Pick the best answer for each.", tasks }],
  pass: [{ group: "*", label: `${FINAL_PASS}% right`, need: FINAL_PASS }],
};
