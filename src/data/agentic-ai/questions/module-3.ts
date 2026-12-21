import type { QuestionBank } from "../../genai-rag/questions";

export const module3: QuestionBank = {
  "3.1": [
    ["A status query always runs lookup then draft. Which path fits?", "Fixed chain", "Route to review", "Ask for clarification", "Split the request", "A chain gives predictable order for fixed steps."],
    ["The request asks to close T-104. Where does it go after preview?", "Route to review", "Fixed chain", "Ask for clarification", "Split the request", "A proposed change requires a decision before applying it."],
    ["The router cannot classify a request. Which default protects the store?", "Ask for clarification", "Fixed chain", "Route to review", "Split the request", "Unknown intent must not silently become a write."],
    ["One request asks for a status and a separate owner change. What keeps their permissions separate?", "Split the request", "Fixed chain", "Route to review", "Ask for clarification", "Handle the read and proposed write independently."],
    ["A second routine lookup needs the exact same two operations. What is the simplest execution path?", "Fixed chain", "Route to review", "Ask for clarification", "Split the request", "A known sequence does not require a planning loop."],
  ],
  "3.2": [
    ["The requested status and ticket ID are both explicit. How should execution begin?", "Use the direct path", "Add a lookup to the plan", "Ask the requester", "Stop after completion", "A complete routine request needs no extra plan."],
    ["The ticket ID is absent but an approved search can find the only matching ticket. What should the plan do?", "Add a lookup to the plan", "Use the direct path", "Ask the requester", "Stop after completion", "Add a step that obtains the required input."],
    ["Two tickets match the customer and neither is otherwise identified. What resolves the ambiguity?", "Ask the requester", "Use the direct path", "Add a lookup to the plan", "Stop after completion", "Only the requester can distinguish the intended record."],
    ["A proposal needs a new owner and the request gives no clue who that is. What should happen?", "Ask the requester", "Use the direct path", "Add a lookup to the plan", "Stop after completion", "Do not invent a field required for a change."],
    ["The intended output has been produced and verified. Which plan action avoids wasted calls?", "Stop after completion", "Use the direct path", "Add a lookup to the plan", "Ask the requester", "There is no reason to keep planning after the goal is met."],
  ],
  "3.3": [
    ["Where does the ticket ID travel between graph steps?", "State", "Node", "Conditional edge", "Trace", "Shared state carries the inputs and updates."],
    ["What implements the function that looks up the ticket?", "Node", "State", "Conditional edge", "Trace", "A node performs a unit of work."],
    ["What chooses between drafting and asking for a valid ID after lookup?", "Conditional edge", "State", "Node", "Trace", "A conditional edge selects the next node using state."],
    ["Which record proves the order in which the nodes ran?", "Trace", "State", "Node", "Conditional edge", "The trace records the actual execution path."],
    ["The draft step needs the lookup result written by an earlier step. What should it read?", "State", "Node", "Conditional edge", "Trace", "The graph passes the accumulated state forward."],
  ],
  "3.4": [
    ["What stores a recoverable snapshot of the workflow?", "Checkpoint", "Thread ID", "Interrupt", "Stable request ID", "A checkpoint persists state across a pause."],
    ["Which value selects the correct conversation when resuming?", "Thread ID", "Checkpoint", "Interrupt", "Stable request ID", "Each independent thread needs its own identity."],
    ["What pauses a graph at a deliberate review point?", "Interrupt", "Checkpoint", "Thread ID", "Stable request ID", "An interrupt suspends execution until a response arrives."],
    ["A node runs again after resume. What lets the store recognise a repeated write?", "Stable request ID", "Checkpoint", "Thread ID", "Interrupt", "A stable action identifier allows the store to deduplicate the replay."],
    ["The process stops between steps. What provides the last saved state?", "Checkpoint", "Thread ID", "Interrupt", "Stable request ID", "A persisted checkpoint lets the graph recover prior progress."],
  ],
  "3.5": [
    ["The reviewer has seen the proposal but has not answered. What should the workflow do?", "Wait for review", "Apply once", "Record rejection", "Seek fresh approval", "Silence is not approval."],
    ["A permitted editor has approved this exact proposal and it has not run. What may happen?", "Apply once", "Record rejection", "Seek fresh approval", "Wait for review", "The matching approval authorises one application."],
    ["A reviewer explicitly says no. How should the workflow end?", "Record rejection", "Apply once", "Seek fresh approval", "Wait for review", "Record the decision without modifying the ticket."],
    ["The proposed owner changes after a reviewer approved the first owner. What is required?", "Seek fresh approval", "Apply once", "Record rejection", "Wait for review", "The old decision was bound to a different proposal."],
    ["The ticket ID changes but the requested field and value stay the same. Which step must repeat?", "Seek fresh approval", "Apply once", "Record rejection", "Wait for review", "The target is part of what the reviewer approved."],
  ],
  "check-3": [
    ["Which step distinguishes routing from a fixed chain?", "Classifying intent before choosing a path", "Calling a model", "Saving a reply", "Loading a ticket", "Routing selects among paths based on the request."],
    ["What is a safe default for unknown intent?", "Stop and clarify", "Attempt a write", "Select the most common action", "Approve the proposal", "Unknown intent cannot authorise a change."],
    ["A requested action lacks a required input. What makes a plan useful?", "It can add a step to obtain it", "It guarantees the input exists", "It skips the check", "It removes uncertainty by guessing", "Planning exposes missing prerequisites."],
    ["What does a graph node return in the workbook workflow?", "Updates to state", "A new project folder", "An approval by default", "A list of all users", "Nodes read state and return updates."],
    ["Which graph element selects the next step after a lookup?", "Conditional edge", "Thread identifier", "Ticket field", "Checkpoint store", "The edge reads the result and routes execution."],
    ["What verifies a graph refactor preserved behaviour?", "Matching results on the same requests", "More nodes", "A longer trace", "A new model", "Run equivalent inputs before and after the change."],
    ["Why use a separate thread ID per conversation?", "Keep saved workflow states separate", "Increase context size", "Approve updates automatically", "Shorten tool names", "Each thread addresses its own checkpoint history."],
    ["Where can a paused node restart on resume?", "At the beginning of the node", "After every prior write", "At the end of the graph", "Only at the next node", "Code before the interrupt can run again."],
    ["What binds a reviewer decision to a specific proposal?", "A fingerprint of the proposed action", "A generic yes", "The model temperature", "The current time alone", "Changing the target or value changes the fingerprint."],
    ["What should a rejected request leave behind?", "A recorded decision and unchanged ticket", "An applied change", "A silent retry", "A new approval", "Rejection should be visible without applying the proposal."],
  ],
  "final-3": [
    ["Which path suits a request that changes ticket priority?", "Preview then human review", "Read then auto-apply", "Draft and forget", "Skip validation", "Reviewers need the exact proposed effect."],
    ["A search produces two possible targets. What should the planner avoid?", "Selecting one arbitrarily", "Showing the ambiguity", "Requesting clarification", "Pausing execution", "The intended ticket has not been established."],
    ["Which piece of workflow state should survive a deliberate pause?", "The pending proposal", "A new unrelated target", "A fabricated result", "An assumed approval", "The reviewer needs the actual proposed change."],
    ["Which design prevents duplicate effects when a resumed node repeats a write?", "Deduplication using a stable request ID", "A new ID on each call", "A longer delay", "A second identical prompt", "The server recognises the same intended action."],
    ["An edit changes the proposed value. Which decision is still valid?", "Only approval of the revised proposal", "Any approval in the thread", "The approval of the first draft", "The model's original suggestion", "The reviewer must authorise what will actually run."],
  ],
};
