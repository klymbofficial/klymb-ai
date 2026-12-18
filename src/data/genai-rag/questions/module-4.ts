import type { QuestionBank } from "./index";

export const module4: QuestionBank = {
  "4.1": [
    ["Which data should the generator receive after retrieval?", "Relevant passages with stable labels", "Only the similarity scores", "The entire vector matrix", "Only a file count", "The model needs readable evidence."],
    ["A wrong answer has no relevant passage in the top five. What do you inspect first?", "The retrieval stage", "The answer font", "Token billing", "Chat colors", "Generation lacks the needed evidence."],
    ["Which item should be separate from the source block?", "The user question", "The source title", "The passage text", "The source ID", "Keep instructions and queries distinct from evidence."],
    ["A question is outside the collection. Which behavior should you test?", "A clear no-evidence response", "A plausible invented answer", "A random source link", "A forced positive answer", "A grounded assistant should abstain."],
    ["What helps diagnose a failed sample answer?", "Save the retrieved IDs alongside the response", "Keep only the final word", "Hide the evidence", "Round the score to one", "The trace separates retrieval and generation failures."],
  ],
  "4.2": [
    ["An answer cites S9 but the prompt contains S1 to S5. What should the validator do?", "Flag the unknown citation", "Link it to S1", "Trust the model", "Create a ninth document", "Only provided IDs can be valid references."],
    ["What should a reviewer compare with a claimed deadline?", "The cited text on the original page", "The number of sources", "The answer’s tone", "The question length", "A valid ID may still point to irrelevant text."],
    ["A reply has a correct price and an invented delivery date. What is the verdict?", "Partly unsupported", "Fully grounded", "Missing only formatting", "Fully verified by the price", "Each factual claim needs support."],
    ["How many missing-answer cases belong in the ten-question lab?", "Three", "Zero", "One", "All ten", "The lab specifies seven answerable and three unanswerable cases."],
    ["The model guesses on missing evidence. Which instruction should be tightened?", "The explicit rule for abstaining", "The greeting style", "The invoice date format", "The maximum number of headings", "Make the fallback unambiguous."],
  ],
  "4.3": [
    ["A learner asks about a drone and then “What if it’s open?” What should search receive?", "The opened-drone return question", "Only “open”", "Only the previous answer", "The entire chat without filtering", "A standalone query resolves the reference."],
    ["Which turn normally needs no history rewrite?", "A self-contained first question", "“What about that one?”", "“And for Plus?”", "“How long then?”", "A complete question already identifies its subject."],
    ["What must a rewrite preserve when a model number appears?", "The exact model number", "Only its first letter", "The previous model instead", "A similar popular model", "Changing the entity changes the question."],
    ["How can you tell whether rewriting caused a bad hit?", "Compare the user message with the search query", "Count the response tokens", "Sort citations", "Change the interface theme", "The rewritten query exposes lost context."],
    ["The customer switches from returns to delivery. What should you avoid?", "Carrying the old topic into the new search", "Retrieving fresh sources", "Using the new delivery terms", "Recognizing a topic change", "Old context can contaminate a new request."],
  ],
  "4.4": [
    ["The chat disappears on a Streamlit rerun. What should hold messages?", "Session state", "A page title", "A local variable recreated on rerun", "The button caption", "Session state survives reruns for the user."],
    ["Where should the app expose supporting passages?", "An expandable source panel", "Only the server console", "A hidden environment variable", "A private developer file", "Users need a way to verify answers."],
    ["How should the app handle waiting for a response?", "Show a visible busy indicator", "Appear frozen", "Send the query repeatedly", "Erase the conversation", "Visible progress prevents confusion."],
    ["A user clears the chat. What must also reset?", "The history used for rewriting", "The permanent source library", "Every other user’s session", "The application credentials", "Cleared messages should stop affecting queries."],
    ["A colleague cannot find the source for a claim. What should you note?", "The task and where they got stuck", "Only whether the server started", "Their password", "Their typing speed", "Usability feedback records observed friction."],
  ],
  "4.5": [
    ["What should be identical in a five-versus-two-chunk comparison?", "The test questions", "The input token total", "The latency", "The resulting citations", "Change one setting at a time."],
    ["Which usage value typically falls with fewer passages?", "Input tokens", "Number of policies on disk", "Account age", "Embedding dimensions", "Shorter evidence blocks reduce input size."],
    ["At $0.002 per answer, what do 1000 answers cost?", "$2", "$0.02", "$20", "$200", "Multiply unit cost by request count."],
    ["Two chunks are cheaper but omit the right evidence. What should your report include?", "Both savings and missed sources", "Only savings", "Only model name", "Only average answer length", "Cost must be balanced with quality."],
    ["Where should pricing assumptions be documented?", "With model, rates and measurement date", "Only in chat history", "In the customer prompt", "In the document title", "Rates can change and comparisons need context."],
  ],
  "check-4": [
    ["Which sequence implements basic RAG?", "Retrieve, build prompt, generate", "Generate, delete, index", "Cite, train, label", "Generate, train, retrieve", "Search supplies the context for generation."],
    ["What is the purpose of source labels in a prompt?", "Map claims to retrieved passages", "Raise temperature", "Encrypt source text", "Replace retrieval", "Labels let answers refer to evidence."],
    ["What does a grounded answer require?", "Support for each factual claim", "A confident tone", "A minimum of five paragraphs", "A long list of links", "Evidence determines grounding."],
    ["Why include unanswerable questions in an evaluation?", "Test whether the system abstains", "Increase context length", "Guarantee a high score", "Measure file size", "Missing evidence is a realistic failure case."],
    ["What does query rewriting accomplish in a chat?", "Resolve references before retrieval", "Invent facts for a reply", "Change source permissions", "Rewrite the source document", "Follow-ups often rely on earlier context."],
    ["Which source is authoritative for a follow-up answer?", "Current retrieved evidence", "The previous assistant guess", "The user’s assumption", "A generated title", "Chat history can contain mistakes."],
    ["What should a source expander show?", "A readable citation and passage", "Only a vector dimension", "Secret configuration", "Another user’s chat", "Readers need verifiable evidence."],
    ["Why keep conversations in separate sessions?", "Prevent mixing different users’ context", "Make the model larger", "Merge unrelated histories", "Avoid retrieving evidence", "Session isolation keeps chats separate."],
    ["How should token cost be estimated?", "Price input and output separately then sum", "Multiply words by latency", "Count only responses", "Use document count", "Input and output may have different rates."],
    ["What would justify a cheaper model in production?", "Comparable quality on representative cases", "Its name is shorter", "A single fast greeting", "A smaller screenshot", "Evaluate quality together with cost and speed."],
  ],
  "final-4": [
    ["A correct passage is retrieved but contradicted by the answer. Which stage failed?", "Grounded generation", "Source ingestion", "Candidate coverage", "Document storage", "The generator ignored available evidence."],
    ["What does checking citation IDs alone fail to establish?", "Whether each passage supports the claim", "Whether the ID exists", "Whether the label was supplied", "Whether a citation was emitted", "Reference validity and factual support differ."],
    ["Why show the original follow-up in chat after rewriting?", "Preserve what the user actually asked", "Prevent all future retrieval", "Hide evidence permanently", "Change the user’s intent", "A search rewrite is an internal aid."],
    ["Which app feature most helps investigate an unsupported reply?", "Inspectable source passages", "A custom logo", "A longer greeting", "A different button color", "Passages let reviewers check claims."],
    ["A change halves latency but doubles unsupported replies. What should determine release?", "The quality and speed requirements together", "Latency alone", "Tokens alone", "API uptime alone", "A faster system must still meet quality limits."],
  ],
};
