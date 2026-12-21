import type { QuestionBank } from "../../genai-rag/questions";

export const module1: QuestionBank = {
  "1.1": [
    ["Summarise a supplied ticket in three lines. What is the simplest sufficient design?", "Single prompt", "Fixed workflow", "Bounded agent", "Human review", "All the input is present and only one transformation is needed."],
    ["Every status request requires a lookup, followed by a draft. Who should control this sequence?", "Fixed workflow", "Single prompt", "Bounded agent", "Human review", "The steps are known in advance, so code can enforce the order."],
    ["Ana's parcel is late. Each result determines which of several read tools to try next. Which design allows that choice?", "Bounded agent", "Single prompt", "Fixed workflow", "Human review", "A bounded loop can select the next lookup from the evidence it receives."],
    ["A customer disputes a refund decision outside the prototype's authority. Where should the decision go?", "Human review", "Single prompt", "Fixed workflow", "Bounded agent", "A person must make the exception decision."],
    ["Rewrite an attached reply in simpler language without checking or changing a record. What is enough?", "Single prompt", "Fixed workflow", "Bounded agent", "Human review", "A single call can transform the supplied text."],
  ],
  "1.2": [
    ["The lookup receives T-104 from the original fixture. Which result is expected?", "Successful lookup", "Missing input", "Invalid ID format", "Ticket not found", "The fixture contains Ana's delivery ticket."],
    ["The store accepts the shape of T-999 but has no matching row. What should it return?", "Ticket not found", "Successful lookup", "Missing input", "Invalid ID format", "A well-formed identifier can refer to a missing record."],
    ["The ticket field is an empty string. Which outcome asks for the absent value?", "Missing input", "Successful lookup", "Invalid ID format", "Ticket not found", "An empty field needs a value before lookup."],
    ["The supplied identifier is “order 12”. What should validation report?", "Invalid ID format", "Successful lookup", "Missing input", "Ticket not found", "The input does not follow the T-### pattern."],
    ["A valid lookup finds a ticket whose owner is null. Which outcome applies to the lookup itself?", "Successful lookup", "Missing input", "Invalid ID format", "Ticket not found", "A missing owner does not make the ticket disappear."],
  ],
  "1.3": [
    ["A scripted reply sets priority to a label outside the permitted list. Which step catches this?", "Schema validation", "Evidence check", "Keep a null value", "Accept the extraction", "An enumerated field rejects unsupported labels."],
    ["The JSON is valid but the reply invents a staff member. What detects the problem?", "Evidence check", "Schema validation", "Keep a null value", "Accept the extraction", "Compare the proposed owner with the original message."],
    ["No owner appears in the message. What should happen to the optional owner field?", "Keep a null value", "Schema validation", "Evidence check", "Accept the extraction", "An unknown owner must remain unknown."],
    ["A required string comes back as a list. Where should it fail first?", "Schema validation", "Evidence check", "Keep a null value", "Accept the extraction", "The declared type constrains the shape of the data."],
    ["Every required field validates and all extracted claims match the source. What comes next?", "Accept the extraction", "Schema validation", "Evidence check", "Keep a null value", "Both structural and meaning checks have passed."],
  ],
  "1.4": [
    ["The next scripted response is waiting. Which step identifies what the model wants?", "Read the proposal", "Execute an allowed tool", "Record the result", "Stop the loop", "Read the proposed action before dispatch."],
    ["A lookup has passed the name and argument checks. Which step retrieves the ticket?", "Execute an allowed tool", "Read the proposal", "Record the result", "Stop the loop", "Only the dispatcher runs an approved function."],
    ["The lookup returned not_found. Which step makes that visible on the next turn?", "Record the result", "Read the proposal", "Execute an allowed tool", "Stop the loop", "Add the result to the history and trace."],
    ["The last allowed step ended without a final answer. What should the controller do?", "Stop the loop", "Read the proposal", "Execute an allowed tool", "Record the result", "Enforce the step limit and record the reason."],
    ["A final response has been produced. What happens before another tool is requested?", "Stop the loop", "Read the proposal", "Execute an allowed tool", "Record the result", "A final answer terminates the loop."],
  ],
  "1.5": [
    ["The trace contains a successful T-104 lookup with status open. What can the prototype now do?", "Draft a status reply", "Request a corrected ID", "Reject an unsupported claim", "Investigate a state change", "It can use the observed status to prepare a draft."],
    ["T-999 returns not_found. What is the helpful response?", "Request a corrected ID", "Draft a status reply", "Reject an unsupported claim", "Investigate a state change", "Ask for a valid identifier instead of inventing a status."],
    ["A draft cites T-104 but the trace contains no calls. What should verification do?", "Reject an unsupported claim", "Draft a status reply", "Request a corrected ID", "Investigate a state change", "A citation alone does not prove that a lookup ran."],
    ["The store fingerprint differs after a read-only run. What needs attention?", "Investigate a state change", "Draft a status reply", "Request a corrected ID", "Reject an unsupported claim", "A lookup and draft should leave the data identical."],
    ["The trace mentions only T-101 but the draft attributes a status to T-104. Which action is justified?", "Reject an unsupported claim", "Draft a status reply", "Request a corrected ID", "Investigate a state change", "The call must match the ticket named in the draft."],
  ],
  "check-1": [
    ["Which decision belongs to a model in an agent loop?", "Propose the next action", "Grant a permission", "Run Python directly", "Set its own step budget", "The controller validates and executes each proposal."],
    ["Why use scripted replies in the first prototype?", "Repeat a trace reliably", "Predict live model accuracy", "Eliminate validation", "Test API uptime", "Identical proposals isolate behaviour in your code."],
    ["A tool returns a ticket by reference. What could go wrong?", "The caller can mutate the store", "The ID becomes invalid", "The tool stops being readable", "The model gains more context", "Returning a copy protects stored data."],
    ["Which pair makes a tool call actionable?", "Tool name and arguments", "Temperature and cost", "Summary and citation", "User name and date", "The dispatcher needs a target function and its inputs."],
    ["How should a controller react to an unknown tool name?", "Reject it with a clear error", "Use the closest spelling", "Dispatch it dynamically", "Repeat until recognised", "Only explicitly allowed tools should execute."],
    ["Why allow owner to be null?", "The message may name nobody", "It makes every reply valid", "It disables type checking", "It assigns the current user", "An optional field can represent missing evidence honestly."],
    ["Which observation proves a lookup ran?", "A matching call and result in the trace", "A convincing reply", "An ID in the prompt", "A tool description", "Trace records distinguish execution from a claim."],
    ["When is planning unnecessary for a status response?", "The sequence is always lookup then draft", "The next action is unknown", "The request is ambiguous", "Several tools could resolve it", "Fixed paths suit a workflow."],
    ["What bounds the cost of a model that keeps asking for another step?", "A controller-enforced maximum", "A longer prompt", "A longer tool list", "An optional owner", "The step budget is checked independently of the model."],
    ["Why separate a draft from ticket storage?", "Reviewing wording cannot edit the record", "It guarantees correct wording", "It verifies the owner", "It removes the lookup", "Drafting and changing state have different effects."],
  ],
  "final-1": [
    ["A customer asks for a translation of a supplied sentence. What is sufficient?", "A single prompt", "A routing graph", "An update tool", "A memory database", "All necessary information is already present."],
    ["What does valid JSON alone establish?", "The text can be parsed", "The facts are true", "The owner was named", "The lookup happened", "Syntax can be valid even when the content is wrong."],
    ["What must happen before a proposed lookup runs?", "Validate the tool and inputs", "Write a reply", "Mark the task complete", "Edit the ticket", "The application controls tool execution."],
    ["The first lookup finds no match. What would be misleading?", "Claiming the ticket was closed", "Reporting the missing record", "Asking for the ID", "Logging the failure", "Missing data provides no evidence of closure."],
    ["What should a bounded loop retain for later diagnosis?", "Actions and their outcomes", "Only the final text", "Only the model name", "Only the duration", "The trace connects decisions with evidence."],
  ],
};
