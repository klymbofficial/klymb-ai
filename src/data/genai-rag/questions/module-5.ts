import type { QuestionBank } from "./index";

export const module5: QuestionBank = {
  "5.1": [
    ["A team asks for revenue totals from CRM exports. Which design fits?", "Table or SQL retrieval", "Paragraph search only", "Image retrieval", "A synonym list", "Totals require calculations over rows."],
    ["A manual search frequently misses exact fault codes. What should you try?", "Hybrid retrieval", "A graph of company owners", "Image captioning only", "A longer greeting", "Combine exact tokens with natural-language matches."],
    ["A compliance team traces ownership through three companies. Which structure helps?", "A relationship graph", "A single nearest paragraph", "An image thumbnail", "A token counter", "Paths represent multi-hop links."],
    ["A helpdesk receives greetings and ticket lookups. Which design can choose a tool?", "Agentic routing", "A fixed document prompt only", "Image OCR", "Bigger text chunks", "Different intents may require different actions."],
    ["Which comparison should accompany an advanced design?", "Test it against a simpler baseline", "Compare logo designs", "Choose by novelty", "Measure only the setup time", "Extra complexity should solve a measured problem."],
  ],
  "5.2": [
    ["Which text is searched in a parent-child pipeline?", "Small child passages", "Only the generated reply", "The whole database schema", "Only the user profile", "Small spans target specific matches."],
    ["A retrieved child lacks an exception. What should the generator receive?", "Its broader parent passage", "The child ID alone", "An unrelated sibling document", "Only a similarity score", "The parent restores surrounding meaning."],
    ["Which field joins a child to its full section?", "parent_id", "request_cost", "model_version", "elapsed_ms", "A stable link retrieves the original parent."],
    ["Several top children share a parent. What should you do before prompting?", "Deduplicate the parents", "Repeat the parent each time", "Drop all parent text", "Duplicate the user query", "Remove repetition to save context."],
    ["How do you isolate the effect of contextual prefixes?", "Compare the same children with and without prefixes", "Change model and corpus together", "Test different queries each time", "Change all parent boundaries", "Control other factors."],
  ],
  "5.3": [
    ["Which SQL operation answers total revenue?", "SUM over the revenue column", "MAX over order dates", "COUNT of products", "MIN over prices", "Sum aggregates monetary amounts."],
    ["What should be supplied to the SQL generator before a query?", "Available tables and column definitions", "Only the expected total", "A list of arbitrary field names", "The API secret", "The query should reference the actual schema."],
    ["The model proposes a DELETE during analysis. How should the app respond?", "Reject the write", "Execute it for verification", "Run it if it looks short", "Retry with more privileges", "Analysis access should be read-only."],
    ["How do you verify a January total?", "Independently sum rows for January", "Read the most similar row", "Use the table title", "Count the SQL keywords", "An independent calculation checks filters and aggregation."],
    ["Why show the executed query with the result?", "Review grouping and filters", "Hide assumptions", "Replace the returned rows", "Change table permissions", "Readers can inspect how the number was derived."],
  ],
  "5.4": [
    ["Which triple records that a drone has fault E-17?", "Drone, has fault, E-17", "E-17, E-17, E-17", "Drone, cost, blue", "Price, title, page", "A triple connects a subject and object by a relation."],
    ["A product appears under two spellings. What should you resolve?", "Entity aliases", "Token rates", "API limits", "Page numbers", "A single entity should not fragment into two nodes."],
    ["Why retain the source chunk on an edge?", "Verify the relationship", "Increase graph depth", "Change the object label", "Skip evidence review", "The source supports the extracted link."],
    ["A relevant node has no connections. What should you inspect?", "Missing or misnamed edges", "The output font", "The model’s price", "The column total", "An isolated node cannot support traversal."],
    ["The answer is shown only in a diagram. Which input is missing from a text-only pipeline?", "Image evidence", "A larger word overlap", "A second question", "An extra text label alone", "Visual layout may contain essential information."],
  ],
  "5.5": [
    ["A user asks for an exact SKU. Which tool should the agent favor?", "Keyword search", "General conversation", "A random chunk", "No tool and a guess", "Exact codes benefit from lexical matching."],
    ["A customer describes a symptom with no technical terms. Which tool fits?", "Vector search", "Exact SKU lookup only", "A time calculator", "No search by default", "Meaning can match despite different words."],
    ["What is the most economical response to a simple greeting?", "Reply without retrieval", "Search every collection", "Run two rerankers", "Ask the database for a greeting", "No external evidence is needed."],
    ["The agent repeatedly chooses the wrong tool. What should you clarify first?", "The tool descriptions and use cases", "The chat background", "The customer’s name", "The number of pages", "Descriptions guide routing."],
    ["An agent keeps searching without new evidence. What should stop it?", "A tool-call limit and fallback", "A larger unlimited loop", "Repeated identical queries", "Higher randomness alone", "Bound the work and decline unsupported answers."],
  ],
  "check-5": [
    ["Which factor should drive the choice of RAG variant?", "Question type and evidence structure", "Framework popularity", "The number of developers", "The longest possible prompt", "Choose a design for the actual task."],
    ["What does advanced RAG commonly improve?", "Steps before or after retrieval", "Monitor brightness", "File permissions by default", "The model’s training date", "Rewriting and reranking are examples."],
    ["Why search small children and return larger parents?", "Combine precise matching with context", "Eliminate the index", "Avoid storing IDs", "Remove all surrounding text", "Search and generation benefit from different spans."],
    ["What is a contextual prefix meant to add?", "Information about where a chunk fits", "A random serial number", "The API key", "A model confidence score", "Standalone fragments may otherwise be ambiguous."],
    ["Why can top-five text search miss an accurate total?", "Relevant rows may lie outside the five hits", "Numbers cannot be stored", "A table has no dates", "SUM always ignores rows", "Aggregation often needs all matching rows."],
    ["Which control directly restricts database writes?", "A read-only database connection", "A polite instruction alone", "A short question", "A lower temperature", "Enforce restrictions independently of the model."],
    ["What does graph traversal recover?", "Paths across linked entities", "A token price", "Only neighboring pixels", "A formatted spreadsheet", "Paths connect related facts."],
    ["Which task most benefits from multimodal evidence?", "Interpret a labeled equipment diagram", "Count text rows", "Look up one exact ID", "Sort a text list", "Visual relationships matter."],
    ["What distinguishes an agentic retrieval workflow?", "The model chooses whether and how to call tools", "An index always has more chunks", "The user must write SQL", "Every turn runs the same search", "Tool choice depends on the task."],
    ["Which log helps compare an agent with fixed RAG?", "Tool choices, queries, results and cost", "Only message length", "Only successful runs", "Only installation time", "A trace reveals decision quality and overhead."],
  ],
  "final-5": [
    ["A narrow passage matches a rule but misses the qualifier above. Which variant targets this?", "Parent-child retrieval", "SQL averaging", "A greeting router", "A character counter", "Retrieve the surrounding section."],
    ["A query asks for mean sales by region. Which method fits?", "GROUP BY region with AVG", "Nearest paragraph only", "A graph of aliases", "One selected sales row", "Use all relevant rows per group."],
    ["What can break a two-hop relationship query?", "One entity split across two aliases", "A shorter page heading", "A lower output cost", "A different chart color", "Broken identity can disconnect a path."],
    ["A prototype needs image evidence only for diagrams. What should a comparison measure?", "Accuracy on diagram questions and extra cost", "Only text-only latency", "The number of tools installed", "A single greeting", "Measure benefits on the intended slice."],
    ["When is a fixed search pipeline preferable to an agent?", "It matches quality at lower cost and latency", "The agent has more tools", "A new tool is announced", "All questions require unpredictable actions", "A simpler design is preferable when measured quality matches."],
  ],
};
