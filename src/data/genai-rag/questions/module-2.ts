import type { QuestionBank } from "./index";

export const module2: QuestionBank = {
  "2.1": [
    ["Which source deserves a place in a returns assistant?", "Current approved returns policy", "Retired draft", "Unrelated staff survey", "Duplicate cover page", "The collection should answer user questions with current evidence."],
    ["Who belongs in the owner column?", "The team responsible for updates", "The last person who searched", "The embedding provider", "The first customer", "An accountable owner verifies changes."],
    ["A frequent question has no document. What should you record?", "A coverage gap", "An inferred rule", "An arbitrary top result", "A second copy of a related file", "Missing knowledge needs a verified source."],
    ["A file contains private staff records. What should you do for a public pilot?", "Exclude it from the public collection", "Label it as public", "Rename it to obscure the content", "Add a disclaimer only", "Do not expose restricted records in a public collection."],
    ["How do you justify keeping a proposed source?", "Name the questions it answers", "List its file size", "Record its font", "Count its pages", "Relevance is tied to real questions."],
  ],
  "2.2": [
    ["A scanned page produces three characters. What is the next check?", "Inspect the image and use OCR if needed", "Assume the page is empty", "Discard the entire PDF", "Increase chunk overlap", "Image-only text often needs recognition."],
    ["The same site menu appears above every HTML article. What should the loader target?", "Main content and headings", "Navigation links only", "Script tags", "Stylesheet text", "Targeting the article reduces irrelevant boilerplate."],
    ["Which marker helps trace extracted text back to a PDF?", "Original page number", "Output file size", "Parser speed", "Word count", "Page markers preserve location."],
    ["A DOCX fee table loses the amounts. What should the loader include?", "Table cells in row order", "Only paragraph runs", "Only document properties", "Just the header", "A paragraph-only walk can skip tables."],
    ["What is a reliable check for a two-column extraction?", "Compare reading order with the page", "Count nonempty files", "Verify the extension", "Sort words alphabetically", "Columns can interleave even when the text looks complete."],
  ],
  "2.3": [
    ["An identical footer occurs on every page. How should you handle it?", "Remove the confirmed footer pattern", "Remove every repeated word", "Delete the shortest paragraph", "Drop every last page", "Target verified boilerplate."],
    ["Two documents have identical content hashes. What should you review?", "Which canonical copy to retain", "Whether to concatenate them", "How to rank both first", "Which has more headings", "Identical copies waste retrieval slots."],
    ["Two policies differ only in refund days. What should you do?", "Review versions with the owner", "Automatically merge the dates", "Delete both as duplicates", "Keep only the shortest", "A small difference may change the policy."],
    ["Cleaning changed £49 into 49. What was lost?", "Currency meaning", "A duplicate page", "A navigation label", "The file format", "Symbols may carry essential meaning."],
    ["What belongs in a before-and-after cleaning note?", "Original text, change and reason", "Only the final file name", "The model temperature", "An unrelated paragraph", "Examples make changes auditable."],
  ],
  "2.4": [
    ["A character cut splits the phrase “15% fee”. What could help?", "Prefer sentence boundaries", "Remove separators", "Reduce chunk size to one word", "Sort by character", "Natural boundaries preserve related terms."],
    ["A 500-character window overlaps by 50. How far does it advance?", "450 characters", "550 characters", "50 characters", "500 characters", "Stride is size minus overlap."],
    ["Which strategy naturally groups a policy by its named sections?", "Heading-based splitting", "Random cuts", "One chunk per letter", "Sorting paragraphs by length", "Headings signal topic boundaries."],
    ["Every adjacent result repeats the same passage. What should you review?", "Excessive overlap", "PDF creation date", "Document owner name", "The API key", "Large overlaps duplicate evidence."],
    ["What should be compared besides chunk counts?", "Whether sampled answers retain context", "Only the shortest chunk", "Only the script runtime", "Alphabetical order", "Good boundaries preserve usable evidence."],
  ],
  "2.5": [
    ["Which fields let a reader locate a cited passage?", "Source and page", "Owner and price", "File size and count", "Chunk length and date", "A citation needs a location."],
    ["A document is replaced. What should happen to obsolete chunks?", "Remove them and index the replacement", "Append the new ones only", "Rename stale chunks", "Keep both as current", "Old chunks can still answer queries."],
    ["Which metadata is needed for role filtering?", "Access level", "Character count", "Image height", "Parser version", "Access labels express visibility."],
    ["What detects changes to the same file between runs?", "A stored content hash", "Its extension alone", "Its owner alone", "The directory name", "A changed fingerprint identifies revised content."],
    ["What is one valid JSONL record?", "One complete chunk object on a line", "An unclosed list", "A CSV header", "Two unseparated objects", "Each line must parse independently."],
  ],
  "check-2": [
    ["What should guide initial document selection?", "Frequently asked questions", "All available folders", "Largest files first", "Alphabetical order", "The goal is useful coverage."],
    ["Why record a source’s effective date?", "Resolve competing versions", "Estimate the token price", "Determine page width", "Generate a password", "Dates help identify the current version."],
    ["Which input most clearly needs OCR?", "A photo of a printed policy", "Plain UTF-8 text", "A text-based HTML page", "A JSON object", "OCR converts pictured text into characters."],
    ["Which element should survive parsing for section-aware chunks?", "Heading hierarchy", "Tracking pixel", "Cookie banner", "Font color alone", "Headings preserve document structure."],
    ["Why flag near duplicates for review?", "Small edits can change meaning", "They are always identical", "They never share text", "They cannot be compared", "Human review protects meaningful differences."],
    ["Which practice makes cleaning reversible?", "Keep raw inputs separately", "Overwrite the original files", "Remove all page markers", "Delete the source manifest", "Raw data allows a clean rerun."],
    ["What is a common risk of very small chunks?", "Losing a condition or exception", "Increasing the context window", "Eliminating all duplication", "Turning text into images", "The rule and qualifier may separate."],
    ["What does a fixed window overlap preserve?", "Text around a cut", "The initial file permissions", "The full table of contents", "The tokenizer’s vocabulary", "Boundary text appears in both windows."],
    ["Which field uniquely identifies one retrieved chunk?", "Chunk ID", "Shared document title", "Team owner", "Access category", "A stable identifier distinguishes individual chunks."],
    ["A source is withdrawn. What must the next update handle?", "Deletion of its indexed chunks", "Only renaming its owner", "Doubling its overlap", "Keeping it as a fallback", "Withdrawn material must leave search results."],
  ],
  "final-2": [
    ["Which source audit best exposes missing knowledge?", "Map expected questions to approved documents", "Count all PDFs", "Measure disk space", "Compare file names", "The mapping exposes unanswered needs."],
    ["A loader returns full pages with interleaved columns. What failed?", "Reading order", "OCR licensing", "Chunk freshness", "Access control", "Extraction must preserve sequence."],
    ["What should a deduplication report distinguish?", "Exact matches and suspected near matches", "Queries and prompts", "Prices and delays", "Labels and vectors", "Near matches require judgment."],
    ["A section exceeds the available chunk budget. What is appropriate?", "Split within it and retain the heading", "Silently truncate the section", "Discard the heading", "Duplicate the entire file", "Smaller pieces still need context."],
    ["Two chunks have the same title and page. What disambiguates them?", "A unique chunk identifier", "Their common owner", "Their file extension", "The shared date", "Multiple passages can share a page."],
  ],
};
