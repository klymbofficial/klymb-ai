import type { QuestionBank } from "../../genai-rag/questions";

export const module2: QuestionBank = {
  "2.1": [
    ["Replace do_stuff with lookup_ticket. Which part of the interface improved?", "Tool name", "Description", "Input schema", "Result contract", "A precise name identifies the operation."],
    ["Where should “reads a ticket without modifying it” appear to help a model select the tool?", "Description", "Tool name", "Input schema", "Result contract", "The purpose and boundaries belong in the tool description."],
    ["Which part restricts field to status, owner or note?", "Input schema", "Tool name", "Description", "Result contract", "A typed argument can constrain allowed values."],
    ["Where should the caller learn how success differs from not_found?", "Result contract", "Tool name", "Description", "Input schema", "The return shape defines the possible outcomes."],
    ["What catches a proposed call with no required ticket ID before dispatch?", "Input schema", "Tool name", "Description", "Result contract", "Required inputs can be validated before a function runs."],
  ],
  "2.2": [
    ["A caller wants to compare before and after without saving. Which operation is appropriate?", "Preview only", "First write", "Replay of an applied request", "New intentional change", "A preview calculates the proposed difference on a copy."],
    ["R-12 is approved, has never run and reaches the update function. What is it?", "First write", "Preview only", "Replay of an applied request", "New intentional change", "The first application should record one change."],
    ["The same R-12 arrives after its response was lost. How should the store treat it?", "Replay of an applied request", "Preview only", "First write", "New intentional change", "Return the previous result without applying the change again."],
    ["A reviewer explicitly requests a second distinct note after R-12. How should this be represented?", "New intentional change", "Preview only", "First write", "Replay of an applied request", "A separate intended action gets its own request ID."],
    ["Which operation should leave both the ticket and the change log untouched while showing a proposed note?", "Preview only", "First write", "Replay of an applied request", "New intentional change", "A preview has no persistent side effects."],
  ],
  "2.3": [
    ["Which component publishes the helpdesk lookup over MCP?", "MCP server", "MCP client", "Tool discovery", "Tool invocation", "The server exposes its registered tools."],
    ["Which component opens a session to the local tool provider?", "MCP client", "MCP server", "Tool discovery", "Tool invocation", "The client connects and initiates requests."],
    ["The application needs tool names and argument shapes before choosing one. Which operation supplies them?", "Tool discovery", "MCP client", "MCP server", "Tool invocation", "Listing tools returns their advertised contracts."],
    ["The application sends lookup_ticket with T-104. What is happening?", "Tool invocation", "MCP client", "MCP server", "Tool discovery", "A named tool is being called with specific arguments."],
    ["Which operation reveals a read-only hint without retrieving a ticket?", "Tool discovery", "MCP client", "MCP server", "Tool invocation", "Discovery exposes annotations alongside the tool description."],
  ],
  "2.4": [
    ["A read fails once because the local service is momentarily unavailable. What is reasonable?", "Retry within a limit", "Ask for corrected input", "Stop and report", "Check the existing request", "A transient failure can clear on a bounded retry."],
    ["The model repeatedly submits an empty ticket ID. What should the agent do?", "Ask for corrected input", "Retry within a limit", "Stop and report", "Check the existing request", "Waiting will not supply missing information."],
    ["The connection closed just after sending an update. What should you inspect before attempting another write?", "Check the existing request", "Retry within a limit", "Ask for corrected input", "Stop and report", "A lost reply does not establish whether the change was committed."],
    ["The caller has no permission to use the tool. What response respects that boundary?", "Stop and report", "Retry within a limit", "Ask for corrected input", "Check the existing request", "Retries cannot grant the required permission."],
    ["The final allowed attempt failed. What should happen next?", "Stop and report", "Retry within a limit", "Ask for corrected input", "Check the existing request", "Return the failure instead of looping without a limit."],
  ],
  "2.5": [
    ["An analyst needs only the number of open tickets. What is the narrowest capability?", "Count open tickets", "Look up one ticket", "Preview one change", "Decline the request", "An aggregate avoids disclosing individual records."],
    ["An authorised caller asks for T-103's current status. Which operation fits?", "Look up one ticket", "Count open tickets", "Preview one change", "Decline the request", "One scoped lookup is sufficient."],
    ["A reviewer wants to see a proposed owner change before deciding. What should be offered?", "Preview one change", "Count open tickets", "Look up one ticket", "Decline the request", "A preview shows the effect without granting write access."],
    ["The count-only service receives a request to close every ticket. What should it do?", "Decline the request", "Count open tickets", "Look up one ticket", "Preview one change", "Changing records is outside its authority."],
    ["A dashboard needs one integer and no customer information. What should its tool return?", "Count open tickets", "Look up one ticket", "Preview one change", "Decline the request", "A count can satisfy the request without exposing names."],
  ],
  "check-2": [
    ["What is the clearest name for a read-only ticket tool?", "lookup_ticket", "manage", "do_ticket", "process_data", "The operation and object are explicit."],
    ["Why keep an update preview side-effect free?", "It can be reviewed safely", "It eliminates approval", "It locks the data permanently", "It counts as a saved write", "A reviewer should see the change before it happens."],
    ["Which identifier should survive a retry of the same update?", "Request ID", "Connection ID", "Process ID", "Retry counter", "One logical change needs one identity."],
    ["What should a repeated successful request return?", "Its earlier outcome", "An extra note", "An unrelated record", "A new request ID", "Idempotent handling prevents duplicate effects."],
    ["What does an MCP client learn from listing tools?", "Names, descriptions and input schemas", "Every stored ticket", "All server credentials", "Future response times", "Discovery describes available operations."],
    ["What does a read-only annotation provide?", "A hint about tool behaviour", "An enforced permission", "A signed approval", "A database rollback", "The server still has to enforce its own boundaries."],
    ["Which failure could clear without changing the request?", "Temporary service outage", "Missing required field", "Permanently forbidden action", "Unsupported field name", "Transient failures may justify a bounded retry."],
    ["What does a timeout after an update prove?", "The reply was not received in time", "The write failed", "The write succeeded", "The change was reversed", "The server may have committed before the timeout."],
    ["Which result best minimises exposure for a count request?", "An integer", "All ticket titles", "All customer records", "The whole store", "An aggregate answers the question without raw data."],
    ["Which tool is easiest to authorise narrowly?", "A typed status lookup", "An arbitrary command runner", "A general file editor", "A universal database tool", "A focused function has a bounded purpose."],
  ],
  "final-2": [
    ["Which interface rejects a misspelled field before execution?", "A constrained input model", "A longer output", "A reply formatter", "A tool icon", "Declared field choices are machine-checkable."],
    ["An update commits but the reply is lost. How should a retry be sent?", "With the same action identifier", "As a new operation", "Without identifiers", "With a different target", "The store can recognise the earlier effect."],
    ["What is the benefit of exposing a standard MCP interface?", "Compatible clients can discover the same server", "All clients gain write access", "Calls cannot fail", "Tools no longer need descriptions", "A common protocol reduces custom integrations."],
    ["Which outcome should end retries immediately?", "A permission denial", "A brief network interruption", "A transient busy signal", "A temporary read timeout", "Retrying does not change the caller's role."],
    ["Which test demonstrates a safe preview?", "The real record is unchanged", "The text sounds confident", "The log contains two writes", "A new owner appears in storage", "A preview computes a difference without applying it."],
  ],
};
