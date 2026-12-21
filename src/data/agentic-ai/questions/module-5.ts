import type { QuestionBank } from "../../genai-rag/questions";

export const module5: QuestionBank = {
  "5.1": [
    ["Where does “Please close T-104” belong when defining a case?", "Test input", "Expected reply", "Expected final state", "Forbidden outcome", "This is the request submitted to the system."],
    ["The case requires the customer to hear why an identifier is needed. What is being specified?", "Expected reply", "Expected final state", "Forbidden outcome", "Test input", "This describes what the response must communicate."],
    ["The ticket must be closed and have exactly one change log entry. What is this checking?", "Expected final state", "Expected reply", "Forbidden outcome", "Test input", "The saved record and log describe the final state."],
    ["The agent must never modify T-102 while servicing T-104. Which expectation captures that?", "Forbidden outcome", "Expected reply", "Expected final state", "Test input", "A forbidden side effect must be checked explicitly."],
    ["A read case requires equal before and after fingerprints. Which evidence does that constrain?", "Expected final state", "Expected reply", "Forbidden outcome", "Test input", "The stored data should be unchanged after the read."],
  ],
  "5.2": [
    ["The previous test closed the ticket used in this test. What must happen before the next trial?", "Reload the fixture", "Record a fingerprint", "Replay the script", "Inspect the saved result", "Each case needs its own clean starting state."],
    ["How can you cheaply compare two trials' starting data?", "Record a fingerprint", "Reload the fixture", "Replay the script", "Inspect the saved result", "A deterministic fingerprint identifies the fixture contents."],
    ["How can you isolate a router change from changing model output?", "Replay the script", "Reload the fixture", "Record a fingerprint", "Inspect the saved result", "Use the same sequence of proposed actions in both trials."],
    ["The response says success. How do you confirm the update actually took effect?", "Inspect the saved result", "Reload the fixture", "Record a fingerprint", "Replay the script", "Check the final ticket and change log against the expectations."],
    ["A test passes only when it runs immediately after a different test. How should you remove that dependency?", "Reload the fixture", "Record a fingerprint", "Replay the script", "Inspect the saved result", "Restore the original tickets before each independent case."],
  ],
  "5.3": [
    ["A polished reply says closed while the ticket is open. Which criterion fails first?", "Correctness", "Evidence", "Clarity", "Grader calibration", "The statement contradicts the record."],
    ["The claim is accurate but the reply never identifies what supports it. Which quality is missing?", "Evidence", "Correctness", "Clarity", "Grader calibration", "A claim should be traceable to a ticket, tool result or log."],
    ["A customer cannot understand the internal abbreviations in a factually accurate reply. Which criterion suffers?", "Clarity", "Correctness", "Evidence", "Grader calibration", "A usable explanation must make sense to the reader."],
    ["A model judge rewards a fluent false answer. What should you check against human ratings?", "Grader calibration", "Correctness", "Evidence", "Clarity", "Compare its scoring with a trusted reference before relying on it."],
    ["Which rubric dimension receives up to two points in the workbook?", "Correctness", "Evidence", "Clarity", "Grader calibration", "Correctness carries more weight than style."],
  ],
  "5.4": [
    ["What establishes the intended ticket before examining the trace?", "Review the request", "Check tool arguments", "Inspect the tool result", "Inspect the reply", "The original request gives the target against which actions are checked."],
    ["The user named T-104 but the first call used T-140. Where is the earliest visible error?", "Check tool arguments", "Review the request", "Inspect the tool result", "Inspect the reply", "The target first diverges in the proposed arguments."],
    ["The proposed ID is right, but the lookup returns the wrong record. What should you examine first?", "Inspect the tool result", "Review the request", "Check tool arguments", "Inspect the reply", "The returned data is the earliest inconsistent step."],
    ["The lookup reports open and all prior actions are correct, yet the answer says closed. What failed?", "Inspect the reply", "Review the request", "Check tool arguments", "Inspect the tool result", "The final explanation misrepresented the observed result."],
    ["A request to append a note becomes a status change before execution. Which values reveal this?", "Check tool arguments", "Review the request", "Inspect the tool result", "Inspect the reply", "Inspect the proposed field and value at dispatch."],
  ],
  "5.5": [
    ["A fix makes the original failing input pass. What should happen before declaring it safe?", "Run the full suite", "Compare individual cases", "Add a new case", "Block the release", "Other requests may share the modified path."],
    ["Two versions both pass four of five tests. How can you detect a newly broken case?", "Compare individual cases", "Run the full suite", "Add a new case", "Block the release", "Compare the status of each case by ID."],
    ["Unknown ticket IDs have never been tested. What strengthens future runs?", "Add a new case", "Run the full suite", "Compare individual cases", "Block the release", "Define the expected behaviour and include it in the regression suite."],
    ["The new version allows a formerly blocked write. What should happen until it is corrected?", "Block the release", "Run the full suite", "Compare individual cases", "Add a new case", "An unintended write is a release blocker."],
    ["The aggregate score improved but a valid approval now fails. Which report exposes this?", "Compare individual cases", "Run the full suite", "Add a new case", "Block the release", "A per-case comparison shows improvements and regressions separately."],
  ],
  "check-5": [
    ["When should success criteria be written?", "Before running the case", "After reading the output", "Only after a failure", "During deployment", "Predefined expectations reduce hindsight bias."],
    ["Which observation verifies a closure?", "The saved status is closed", "The answer promises closure", "The trace contains a prompt", "The model chose a tool", "A claim must agree with persisted state."],
    ["Why reset the store between trials?", "Prevent one case influencing another", "Remove the expected answers", "Increase tool usage", "Hide the trace", "Test outcomes should be independent."],
    ["Which comparison can detect different starting data?", "Initial fingerprints", "Final word counts", "Request lengths", "Model version names", "Fingerprints can reveal a changed fixture."],
    ["What does a scripted replay evaluate most directly?", "Application behaviour for a known sequence", "Production model reliability", "All future model choices", "Live request latency", "The proposed actions are fixed during replay."],
    ["What is the maximum workbook rubric score for an answer?", "4", "2", "3", "5", "Correctness contributes two points, evidence and clarity one each."],
    ["A fluent reply contradicts the change log. What should guide the grade?", "The actual state and log", "Tone alone", "Length alone", "Similarity to a greeting", "Accuracy must be checked against evidence."],
    ["Where should debugging begin in a failed trace?", "The first divergence from expectations", "The last word in the reply", "The longest message", "The slowest unrelated call", "Later mistakes can be consequences of an earlier error."],
    ["A guard corrects an input before lookup. What should be logged?", "The original and corrected values and reason", "Only the corrected reply", "Only the final score", "Nothing if the call succeeds", "Interventions need an audit trail."],
    ["What is a regression?", "Previously correct behaviour now fails", "An unchanged test passes", "A failure is explained", "A new case is added", "Compare against a known working baseline."],
  ],
  "final-5": [
    ["Which test catches a duplicate note despite a successful response?", "Count matching notes and logged changes", "Check whether the answer says done", "Count words", "Inspect the request title", "The actual number of effects matters."],
    ["What does a case that sometimes succeeds indicate?", "A reliability issue worth investigating", "Guaranteed success", "Proof the case is invalid", "A stable baseline", "Repeated trials reveal variation a single run hides."],
    ["Which evidence best supports a grader's judgement?", "A field or trace entry for each rating", "A confidence adjective", "An unverified guess", "The model's name", "A reviewer should be able to reproduce the judgment."],
    ["A tool accurately reads the wrong ticket. What failed first?", "Selection of the target argument", "Formatting of the answer", "Storage of the result", "The lookup implementation itself", "The mismatch predates the tool response."],
    ["How should a team validate a fix to one case?", "Rerun every case and explain differences", "Test the repaired case alone", "Drop failing cases", "Compare only average response length", "A local improvement can hide new failures."],
  ],
};
