/**
 * The open days of the Claude Challenge: the 10-day journey for engineers.
 * `stage` groups the squares that share a phase.
 */
export const CLAUDE_DAYS: readonly { title: string; stage: string }[] = [
  { title: "Your First API Call", stage: "10-day journey" },
  { title: "Build a Chatbot", stage: "10-day journey" },
  { title: "Prompting for Developers", stage: "10-day journey" },
  { title: "Getting JSON Back", stage: "10-day journey" },
  { title: "Images and PDFs", stage: "10-day journey" },
  { title: "Answer From Your Documents", stage: "10-day journey" },
  { title: "Tool Use", stage: "10-day journey" },
  { title: "Test Your AI App", stage: "10-day journey" },
  { title: "Build Faster with Claude Code", stage: "10-day journey" },
  { title: "Capstone", stage: "10-day journey" },
];

/** The challenge runs 30 days. Days 11 to 30 are locked while their content is rewritten, so their titles are not shipped to the page. */
export { CLAUDE_TOTAL_DAYS } from "@/data/challenge-settings";
