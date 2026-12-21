import type { QuestionBank } from "../../genai-rag/questions";

export const module4: QuestionBank = {
  "4.1": [
    ["Ana gave the target ticket at the start of a long thread. How should the next lookup retain it?", "Pin a task fact", "Keep as recent context", "Keep as an instruction", "Omit from this call", "The identifier still determines which record can be read."],
    ["The customer just clarified what “it” refers to. Where does that exchange help the next turn?", "Keep as recent context", "Pin a task fact", "Keep as an instruction", "Omit from this call", "Recent messages preserve conversational references."],
    ["Where should the permanent rule requiring approval before updates live?", "Keep as an instruction", "Pin a task fact", "Keep as recent context", "Omit from this call", "Stable operating rules must survive conversation trimming."],
    ["A greeting from fifty messages ago cannot change this decision. How should a limited prompt treat it?", "Omit from this call", "Pin a task fact", "Keep as recent context", "Keep as an instruction", "Irrelevant text consumes space without supporting the next action."],
    ["The customer specified a deadline ten turns ago. It still affects the routing decision. What should happen?", "Pin a task fact", "Keep as recent context", "Keep as an instruction", "Omit from this call", "Preserve facts that could change the decision even when they are old."],
  ],
  "4.2": [
    ["A ticket update awaits an answer in this one conversation. Where does that belong?", "Thread state", "User preference store", "Delete the stored value", "Ask before assuming", "The pending action is specific to one thread."],
    ["Ana asks for short replies across future sessions. Where can that preference be kept?", "User preference store", "Thread state", "Delete the stored value", "Ask before assuming", "A per-user namespace lets the preference follow Ana across threads."],
    ["Ana asks the assistant to forget her saved reply style. What must the application do?", "Delete the stored value", "Thread state", "User preference store", "Ask before assuming", "Remove the value so a later read cannot recover it."],
    ["A new customer has no recorded preference and the format matters. What is appropriate?", "Ask before assuming", "Thread state", "User preference store", "Delete the stored value", "Another person's settings do not establish this user's choice."],
    ["Where should the workflow preserve the current review step across a pause?", "Thread state", "User preference store", "Delete the stored value", "Ask before assuming", "A checkpoint for the conversation holds work in progress."],
  ],
  "4.3": [
    ["The selected delivery passage explicitly covers the question. How should the answer be presented?", "Answer with a citation", "Report an evidence gap", "Ask which policy applies", "Ignore irrelevant evidence", "Include the passage or article that supports the conclusion."],
    ["Neither available article mentions depot collection. How should the assistant respond?", "Report an evidence gap", "Answer with a citation", "Ask which policy applies", "Ignore irrelevant evidence", "Say what is missing and refer the question onward."],
    ["Local and international rules differ and the customer gave no destination. What resolves the uncertainty?", "Ask which policy applies", "Answer with a citation", "Report an evidence gap", "Ignore irrelevant evidence", "Clarify which rule governs the case before selecting one."],
    ["A highly ranked billing snippet has no bearing on a delayed parcel. What should happen to that snippet?", "Ignore irrelevant evidence", "Answer with a citation", "Report an evidence gap", "Ask which policy applies", "Ranking alone does not establish relevance."],
    ["The article states an exact waiting period for the reported delay. How can the customer verify the answer?", "Answer with a citation", "Report an evidence gap", "Ask which policy applies", "Ignore irrelevant evidence", "A citation makes the stated period traceable."],
  ],
  "4.4": [
    ["A customer needs to regain access to a locked account. Which specialist should receive it?", "Access specialist", "Billing specialist", "Triage role", "Separate handoffs", "Login problems belong to access support."],
    ["A user reports a duplicate charge. Where should the triage role send it?", "Billing specialist", "Access specialist", "Triage role", "Separate handoffs", "Charges and invoices belong to billing."],
    ["Which role decides the destination before any specialist begins?", "Triage role", "Access specialist", "Billing specialist", "Separate handoffs", "Triage classifies and delegates the work."],
    ["A customer is locked out and also disputes an invoice. How should both issues be covered?", "Separate handoffs", "Access specialist", "Billing specialist", "Triage role", "Send each task with its own context and account for both replies."],
    ["Which role should receive a focused password reset request with no payment details?", "Access specialist", "Billing specialist", "Triage role", "Separate handoffs", "Only the access specialist needs that task."],
  ],
  "4.5": [
    ["Both systems reply, but only one resolves both issues. What measurement distinguishes them?", "Compare final outcomes", "Count calls", "Inspect the handoff", "Keep the simpler design", "A complete outcome includes every requested task."],
    ["Both designs finish the same work. How can you first quantify extra model usage?", "Count calls", "Compare final outcomes", "Inspect the handoff", "Keep the simpler design", "Count calls on the same set of requests."],
    ["The refund request vanished between triage and billing. Where should the investigation begin?", "Inspect the handoff", "Compare final outcomes", "Count calls", "Keep the simpler design", "Compare the source request with what reached the specialist."],
    ["One agent matches the team's quality, needs fewer calls and loses no tasks. What should you choose?", "Keep the simpler design", "Compare final outcomes", "Count calls", "Inspect the handoff", "Extra coordination needs a demonstrated benefit."],
    ["The specialist received the right request but no ticket ID. Where did required context disappear?", "Inspect the handoff", "Compare final outcomes", "Count calls", "Keep the simpler design", "Inspect what was passed from one role to the next."],
  ],
  "check-4": [
    ["Why can a last-N-message policy fail?", "An early constraint may still matter", "It always keeps every message", "It removes all recent turns", "It enforces every instruction", "Recency alone misses important older facts."],
    ["What test helps decide whether to pin a fact?", "Could it change the next decision?", "Is it the newest sentence?", "Is it the longest line?", "Was it generated by the model?", "Keep decision-relevant information."],
    ["Where should an unfinished workflow live?", "Its thread checkpoint", "A global preference list", "The policy index", "Another user's history", "Work in progress belongs to one conversation."],
    ["How should saved preferences be separated?", "By user namespace", "By model name", "By day of week", "By tool count", "A user's preferences must not leak into another user's session."],
    ["How do you verify a forget request was honoured?", "Read the key again and confirm absence", "Change the reply tone", "Start a second tab", "Keep the old value hidden in the prompt", "Deletion should change the underlying store."],
    ["What makes a policy citation useful?", "The passage supports the claim", "The document is long", "The title mentions support", "It is the first result", "A citation must justify the specific answer."],
    ["How should search be evaluated on missing information?", "Include questions with no supported answer", "Discard all failures", "Force a guess", "Accept any passage", "No-answer cases test whether the system recognises gaps."],
    ["What should a specialist receive?", "Task, relevant context and expected output", "All other customer histories", "Only a role name", "Every tool available", "A focused handoff preserves the work without unnecessary context."],
    ["Why can multiple agents cost more?", "They repeat context and add calls", "They never use tools", "Their answers are always longer", "They share no instructions", "Coordination can duplicate work."],
    ["Which comparison is fair?", "Run both designs on identical requests", "Use easier tickets for the team", "Score only successful requests", "Ignore handoff errors", "Hold the workload constant when comparing designs."],
  ],
  "final-4": [
    ["A delivery deadline disappears after trimming. What should change?", "Preserve critical facts independently of recency", "Discard the original request", "Store all conversations together", "Remove delivery support", "A decision may depend on facts outside the recent window."],
    ["Which test checks memory isolation?", "Save for Ana and look up as Ravi", "Read twice as Ana", "Increase token limits", "Clear all users first", "A second user should never inherit Ana's preference."],
    ["A retrieved paragraph discusses fees but the question concerns pickup. What is justified?", "Report that evidence is missing", "Infer permission from silence", "Cite the fees anyway", "Return the nearest heading", "Relevance requires support for the actual question."],
    ["Which measure catches one ignored issue in a two-part request?", "Number of issues resolved", "Length of the answer", "Time of day", "Number of specialists available", "A single reply can leave work unfinished."],
    ["When is the extra specialist justified?", "The observed benefit warrants the added cost", "It adds another role title", "It creates a longer trace", "It repeats existing steps", "Choose the architecture from measured outcomes."],
  ],
};
