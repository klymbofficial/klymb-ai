import type { QuestionBank } from "./index";

export const module1: QuestionBank = {
  "1.1": [
    ["The bill counts 800 prompt tokens and 200 reply tokens. Which count uses the output rate?", "200", "800", "1000", "600", "The provider charges generated tokens at the output rate."],
    ["A 4096-token context has 3800 input tokens. How much room remains for a reply?", "296 tokens", "4096 tokens", "3800 tokens", "No upper limit", "Input and output share the stated budget."],
    ["Which change isolates the effect of temperature?", "Change only temperature", "Switch models and temperatures", "Use a new email each time", "Change the system role too", "Keep the other inputs fixed to make the comparison useful."],
    ["Which measurement should replace a word-count estimate in the cost sheet?", "Usage reported by the API", "Letters in the prompt", "Sentences in the email", "Time to first token", "Token boundaries depend on the model’s tokenizer."],
    ["A reply repeats a false date at low temperature. What should you do?", "Verify it against a source", "Set temperature to zero again", "Ask for more decimals", "Count the tokens again", "Lower randomness cannot supply missing evidence."],
  ],
  "1.2": [
    ["Where should the script read its API key?", "An environment variable", "A shared notebook cell", "A tracked settings file", "A committed test prompt", "Keep credentials outside version control."],
    ["Your script works in one shell but cannot import the SDK in another. What do you compare first?", "The active Python environments", "The prompt word count", "The API quota", "The model output length", "Different interpreters can have different packages installed."],
    ["The API reports a rate limit. What is a reasonable next action?", "Wait and retry with backoff", "Retry continuously", "Increase the prompt size", "Print the key for debugging", "Backoff reduces request pressure."],
    ["A request fails before returning text. What is useful to log?", "A redacted error and status", "The full authorization header", "The entire private input", "The contents of .env", "Diagnostics should exclude secrets and personal data."],
    ["The program returns no answer text. What should the caller do?", "Handle the empty response explicitly", "Record an invented success", "Reuse yesterday’s answer", "Index the first character", "Check the response before using the content."],
  ],
  "1.3": [
    ["You need one support category per email. What should the instruction include?", "Allowed labels and an output rule", "A general request to be helpful", "A long model biography", "A request for many alternatives", "A bounded set makes responses comparable."],
    ["Which addition turns a zero-shot classifier into a few-shot one?", "Labeled input and output examples", "A longer role description", "A smaller output limit", "A second API key", "Examples demonstrate the mapping."],
    ["Which change best separates the customer email from the classification rules?", "Delimit the email as input data", "Put rules in the email body", "Remove all boundaries", "Append a random sentence", "Boundaries clarify which text is data."],
    ["How should four prompt versions be compared?", "Use the same labeled emails", "Pick different examples per prompt", "Keep only each best answer", "Count punctuation marks", "Control the input set and compare against known labels."],
    ["A prompt fails on messages with two issues. Which example will help most?", "A mixed case with the priority rule", "Another simple greeting", "An unrelated product list", "An unlabeled complaint", "Demonstrate the ambiguous case and how to resolve it."],
  ],
  "1.4": [
    ["An email gives no amount. What should a nullable amount field hold?", "null", "0", "The average amount", "A plausible estimate", "Absence is different from a zero amount."],
    ["The model returns an object without a required name. What catches this?", "Schema validation", "A token count", "Lower temperature", "A larger context", "A required field must be present."],
    ["A response parses as JSON but gives the wrong invoice total. What detects that?", "Compare it with the original email", "Parse the same JSON again", "Sort the object keys", "Reformat the indentation", "Valid syntax cannot verify values against a source."],
    ["Which retry is most useful after a type error?", "Send the field error and required type", "Ask for prettier formatting", "Accept the broken value", "Remove the schema", "Specific validation feedback targets the defect."],
    ["How do you preserve a customer code like 0017?", "Use a string field", "Cast to an integer", "Round to two decimals", "Convert to a boolean", "A string retains leading zeros."],
  ],
  "1.5": [
    ["No return deadline appears in the supplied policy. What should the assistant say?", "The policy does not specify it", "Assume 30 days", "Reuse a competitor’s rule", "Guess based on store size", "Missing evidence calls for abstention."],
    ["Which evidence supports an exception for opened drones?", "The exact opened-drone clause", "The page title alone", "A general returns slogan", "The model’s confidence", "The exception needs a passage that states it."],
    ["The model gives a plausible but unsupported figure. How should you mark it?", "Unsupported", "Correct because it sounds normal", "Correct if it is repeated", "Verified by grammar", "Check whether the source supports the claim."],
    ["What should remain fixed when testing with and without the policy?", "The same set of questions", "The generated answer", "The total prompt length", "The citation text", "Paired questions isolate the effect of adding evidence."],
    ["A quoted line mentions headphones but the answer concerns drones. What failed?", "The citation does not support the claim", "The answer is too short", "The token counter failed", "The language is informal", "A reference must substantiate the specific answer."],
  ],
  "check-1": [
    ["What does an autoregressive language model predict at each generation step?", "The next token", "The source URL", "The exact invoice balance", "The number of real facts", "It samples from a distribution over possible continuations."],
    ["Why can two equally long strings have different API costs?", "Tokenization may differ", "All characters have identical prices", "Costs depend only on line count", "Every word uses two tokens", "The tokenizer may split the strings differently."],
    ["Which file belongs in .gitignore for a local model client?", ".env", "requirements.txt", "README.md", "The schema source", "A local environment file can contain secrets."],
    ["Which error should usually be fixed before retrying the same API request?", "An invalid credential", "A temporary timeout", "A short rate limit", "A brief service outage", "An invalid credential will remain invalid on retry."],
    ["What does a system instruction usually establish?", "Role and behavioral constraints", "The API account balance", "The number of model weights", "The machine’s Python version", "It sets the behavior expected across inputs."],
    ["Which instruction makes a classification easiest to score?", "Return exactly one of three named labels", "Give your thoughts", "Describe the case creatively", "Write a detailed essay", "A fixed vocabulary allows exact comparison."],
    ["What is the purpose of a Pydantic model in extraction?", "Define and validate the expected fields", "Train new language model weights", "Count API requests", "Store the API token", "Types and required fields define the response contract."],
    ["Which error survives a valid date format check?", "A real date copied from the wrong message", "A missing required date", "An impossible month number", "A list instead of a date", "A valid date can still be the wrong one."],
    ["What is a hallucination in a support response?", "A fabricated policy stated as fact", "A cautious refusal", "A quote backed by evidence", "A timeout", "Fluent generated text can contain invented claims."],
    ["What is the strongest test of grounding?", "Check each claim against the supplied passage", "Compare answer lengths", "Request a confidence percentage", "Count headings", "Grounded claims follow from the evidence."],
  ],
  "final-1": [
    ["Input costs $2 per million tokens. What does 500,000 input tokens cost?", "$1", "$2", "$4", "$0.10", "Half a million uses half the stated rate."],
    ["Why reserve output space before adding a long policy?", "To avoid exhausting the context budget", "To train the tokenizer", "To remove the need for validation", "To disable billing", "The model needs room for the generated reply."],
    ["Which prompt test best checks generalization?", "Evaluate on labeled cases absent from examples", "Reuse only demonstrations", "Remove the expected labels permanently", "Test a single easy case", "Held-out cases expose overfitting to examples."],
    ["Which response can be valid JSON yet violate a numeric schema?", "An amount written as a word", "An unmatched brace", "An unclosed string", "A trailing comma", "A quoted word is valid JSON data but has the wrong type."],
    ["The same question produces two conflicting refund rules. How should the team decide?", "Consult the current authoritative policy", "Select the longer answer", "Use the first generation", "Average the two deadlines", "Consistency and length do not establish truth."],
  ],
};
