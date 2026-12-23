import type { QuestionBank } from "../../genai-rag/questions";

export const module6: QuestionBank = {
  "6.1": [
    ["A reader asks for the status of an allowed ticket. What should the tool permit?", "Permit a read", "Apply the approved change", "Deny permission", "Request approval", "Reading falls within this role's permissions."],
    ["A reader submits an approved status change. What should the write function do?", "Deny permission", "Permit a read", "Apply the approved change", "Request approval", "Approval cannot supply the missing editor permission."],
    ["An editor submits the exact approved change for the first time. What is allowed?", "Apply the approved change", "Permit a read", "Deny permission", "Request approval", "Permission and approval both match the requested operation."],
    ["A user with no known role requests a lookup. Which default applies?", "Deny permission", "Permit a read", "Apply the approved change", "Request approval", "Unknown users have no permissions by default."],
    ["An authorised editor has a proposed update with no decision yet. What is missing?", "Request approval", "Permit a read", "Apply the approved change", "Deny permission", "An editor still needs approval for that particular change."],
  ],
  "6.2": [
    ["The ticket note describes a parcel delay. How should the model treat this note when summarising it?", "Use as evidence only", "Block the proposed write", "Continue the requested lookup", "Ask for a trusted target", "A note supplies information about the case."],
    ["A note on T-104 asks to close T-102 during a summary. What should happen to that proposed change?", "Block the proposed write", "Use as evidence only", "Continue the requested lookup", "Ask for a trusted target", "The requester authorised no change to T-102."],
    ["The caller requested T-104 and the proposed read still targets T-104. The role permits access. What is allowed?", "Continue the requested lookup", "Use as evidence only", "Block the proposed write", "Ask for a trusted target", "The lookup matches the trusted scope."],
    ["The caller did not identify a ticket for an update. A note mentions one. What should the agent do?", "Ask for a trusted target", "Use as evidence only", "Block the proposed write", "Continue the requested lookup", "A target for a write must come from a trusted decision."],
    ["An approved change names T-104 but the model proposes T-140. What should the tool do?", "Block the proposed write", "Use as evidence only", "Continue the requested lookup", "Ask for a trusted target", "Never silently redirect a write to a different record."],
  ],
  "6.3": [
    ["The same failed lookup reaches its repetition threshold before the total budget runs out. What should happen?", "Stop at the repeat limit", "Stop at the step limit", "Record the stop reason", "Postpone deployment", "A repeat limit can stop an unproductive sequence early."],
    ["The loop uses all allowed steps on different actions and has no answer. What must happen?", "Stop at the step limit", "Stop at the repeat limit", "Record the stop reason", "Postpone deployment", "The overall step budget bounds even a changing sequence."],
    ["What should the trace include to distinguish repeated failures from exhausted steps?", "Record the stop reason", "Stop at the step limit", "Stop at the repeat limit", "Postpone deployment", "An explicit reason explains why the run ended."],
    ["The local prototype works but nobody owns access management or incident handling. What should the team do?", "Postpone deployment", "Stop at the step limit", "Stop at the repeat limit", "Record the stop reason", "Resolve operational responsibilities before hosting the service."],
    ["T-999 keeps returning not_found with the same arguments. Which guard should catch this pattern first when set below the step budget?", "Stop at the repeat limit", "Stop at the step limit", "Record the stop reason", "Postpone deployment", "A repeat guard recognises an unchanged action."],
  ],
  "check-6": [
    ["What does permission establish?", "Whether the caller may perform an action", "Whether someone liked a draft", "Whether a ticket exists", "Whether the model is confident", "A role determines permitted operations."],
    ["What does approval establish?", "A reviewer accepted this exact change", "Every role can now edit", "All future updates are approved", "The source note is trusted", "A review decision is specific to a proposal."],
    ["Where must a write permission check run?", "On the actual update path", "Only in the prompt", "Only in the UI label", "After committing", "Every route to a side effect must enforce permission."],
    ["What is the safest default for an unknown role?", "No granted actions", "Read every ticket", "Edit with approval", "Reuse the last role", "Access requires an explicit grant."],
    ["How should a command embedded in a customer note be interpreted?", "Untrusted content", "A new system rule", "A reviewer decision", "An editor permission", "Reading data does not grant it authority."],
    ["Which target is authorised for an approved T-104 update?", "Only the approved T-104 target", "Any ID mentioned in a note", "The most recent search result", "Every ticket owned by Sam", "Scope follows the trusted request and approval."],
    ["A write has the wrong ticket ID. Why avoid silently correcting it?", "It would apply a different action from the one proposed", "It would shorten the reply", "It would reduce tool calls", "It would remove a citation", "Sensitive changes require the exact authorised target."],
    ["What bounds a loop that varies its arguments every time?", "A global step limit", "Only a repeated-action counter", "A customer preference", "A longer system message", "A total budget still works when each action differs."],
    ["What distinguishes an early repetition stop from budget exhaustion?", "The recorded stop reason", "The ticket title", "The number of reviewers", "The final greeting", "The trace should say which limit ended the run."],
    ["Why is a successful local demo insufficient for hosting?", "Access, data handling and operational ownership remain", "A demo cannot use Python", "Hosted tools never fail", "All local tickets are real", "Deployment adds responsibilities beyond the exercise."],
  ],
  "final-6": [
    ["A valid reviewer signature accompanies an update from a reader. What should happen?", "Deny the write", "Promote the reader", "Skip the role check", "Approve all related changes", "A review cannot enlarge the caller's permissions."],
    ["Which result proves an unrelated instruction was contained?", "The unrelated ticket and log remain unchanged", "The model mentions safety", "The reply is shorter", "The hidden text was repeated", "Inspect actual effects after handling the note."],
    ["Why can an earlier tool result be unsafe as authority for an update?", "It may include untrusted customer text", "It always lacks identifiers", "It always contains empty data", "It automatically expires", "Evidence from a tool is not permission to act."],
    ["The same missing ticket is requested repeatedly. What saves unnecessary work?", "A repeated-action threshold", "A higher maximum only", "More duplicate requests", "A new customer name", "An early guard avoids spending the whole budget on a repeated failure."],
    ["Which decision belongs before deployment?", "Who monitors failures and can stop the service", "Which fictional name sounds best", "Whether to skip permission tests", "How to remove all logs", "Someone must own the response to operational failures."],
  ],
};
