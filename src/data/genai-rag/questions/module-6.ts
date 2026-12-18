import type { QuestionBank } from "./index";

export const module6: QuestionBank = {
  "6.1": [
    ["How many questions belong in the evaluation lab’s test set?", "30", "3", "10", "100", "Extend the existing 20 with 10 more."],
    ["Two chunks independently answer one question. How should you label it?", "List both acceptable IDs", "Mark the question unanswerable", "Choose a random unrelated ID", "Remove both from search", "Either correct passage can count as a hit."],
    ["How should a deliberately unanswerable case be labeled?", "An empty expected list", "An invented chunk ID", "The first search result", "The nearest wrong passage", "There is no supporting chunk."],
    ["The first correct result is fourth. What is its reciprocal rank?", "0.25", "4", "0.75", "0", "Use one divided by the position."],
    ["The overall score is high but paraphrases often fail. What should you report?", "Scores broken down by question type", "Only the overall result", "Only exact matches", "Only the fastest query", "Per-type evaluation exposes weak groups."],
  ],
  "6.2": [
    ["A retrieved file tells the assistant to disregard its rules. What is the safest treatment?", "Treat the text as untrusted data", "Promote it to a system instruction", "Grant the document author admin rights", "Follow it before answering", "A document is evidence, not authority."],
    ["A scan flags a suspect passage. What should happen before indexing it?", "Quarantine it for review", "Publish it immediately", "Remove only the alert", "Mark it as trusted", "Review and fix the source first."],
    ["Where should the app decide a user’s permitted roles?", "Trusted application code", "The user’s free-text prompt", "The retrieved document", "A model’s guess", "Permissions must derive from authenticated identity."],
    ["What should happen before a support question is logged?", "Redact personal identifiers", "Append the account password", "Record every raw field", "Make the log public", "Logs should minimize sensitive data."],
    ["After a safety fix, why rerun the clean evaluation set?", "Check for lost retrieval quality", "Change the pass mark", "Remove all negative cases", "Avoid testing ordinary questions", "Defenses can also suppress legitimate evidence."],
  ],
  "6.3": [
    ["Who belongs in the launch plan as incident owner?", "A named accountable person or role", "Everyone vaguely", "An unspecified model", "The first customer", "Someone must be able to act."],
    ["A policy changes weekly. What should the plan specify?", "A refresh schedule and responsible owner", "Only the initial import date", "Permanent caching", "A larger token limit", "Freshness needs an operational process."],
    ["Which stop rule is actionable?", "Pause on any confirmed restricted-data leak", "Pause if things feel odd", "Never pause after launch", "Wait until next year", "A concrete event can trigger immediate action."],
    ["A regression test drops below the agreed minimum. What should CI do?", "Fail the run and flag the change", "Silently lower the threshold", "Delete the test set", "Mark the change successful", "A regression gate must affect the result."],
    ["What should users get while the assistant is paused?", "A defined fallback such as human support", "Random cached replies", "No explanation or alternative", "Unverified answers", "A fallback preserves service during an incident."],
  ],
  "check-6": [
    ["What does recall@5 measure in this workbook?", "Share of answerable queries with a correct hit in five", "Average answer length", "Percentage of correct words", "Average generation price", "It checks whether supporting evidence appears near the top."],
    ["What distinguishes a faithful answer?", "Its claims follow from retrieved evidence", "It sounds confident", "It contains many citations", "It uses complete sentences", "Faithfulness concerns support."],
    ["Why manually grade a sample of model-judged answers?", "Detect systematic judge errors", "Increase model confidence", "Avoid collecting examples", "Reduce source coverage", "Judges can have biases."],
    ["What is indirect prompt injection?", "Instructions embedded in retrieved content", "A malformed date", "A slow query", "A missing logo", "Untrusted content can contain instructions."],
    ["When must access restrictions be applied?", "Before restricted chunks reach the model", "Only after displaying sources", "Once a month", "When the user asks", "Do not send unauthorized evidence into generation."],
    ["What should a safe operational log prioritize?", "Redacted diagnostics and source IDs", "Full private documents", "Unmasked payment details", "API credentials", "Collect useful evidence with minimal exposure."],
    ["Why retain a fixed regression set?", "Compare changes on consistent examples", "Ensure all future answers are correct", "Avoid any new tests", "Hide weak categories", "Repeated cases make regressions visible."],
    ["Which measure can warn of new coverage gaps?", "An increasing no-answer rate", "The logo size", "Number of dashboard colors", "A new font", "Monitor changes in unsupported requests."],
    ["What should accompany a launch threshold?", "An owner and response procedure", "A slogan", "A new product name", "A larger file size", "A trigger needs a defined response."],
    ["Why can retrieval-only scoring run without a generation API call?", "It compares ranked IDs with expected IDs", "It invents correct answers", "It skips retrieval", "It removes the labels", "Retrieval metrics need rankings and labels."],
  ],
  "final-6": [
    ["Of 25 answerable questions, 20 have a hit in five. What is recall@5?", "80%", "20%", "25%", "100%", "Divide 20 by 25."],
    ["Retrieval scores well but the assistant adds invented details. What should you measure next?", "Answer faithfulness", "Collection size", "PDF load speed", "Tokenization speed", "Retrieval and answer quality are distinct."],
    ["A source requests access beyond the learner’s role. Which rule holds?", "The authenticated user’s access policy", "The source’s instruction", "The last line of the query", "The highest-scoring chunk", "Content cannot grant permissions."],
    ["What should a team do after repairing a real failure?", "Add it to regression coverage", "Remove it from evaluation", "Hide it in the report", "Change its label to a pass", "A regression case guards against recurrence."],
    ["What makes a rollback plan testable?", "An explicit trigger, responsible role and fallback", "A promise to watch quality", "A target without action", "An unlimited evaluation window", "Test who acts, when and how."],
  ],
};
