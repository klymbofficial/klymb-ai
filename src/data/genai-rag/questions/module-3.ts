import type { QuestionBank } from "./index";

export const module3: QuestionBank = {
  "3.1": [
    ["A query contains BL-DR-0207. Which token should be preserved?", "BL-DR-0207", "Only BL", "Only DR", "Only the last digit", "The whole identifier singles out the product."],
    ["Which term carries more IDF weight in a product catalog?", "A rare fault code", "The word the", "A common brand in every row", "A repeated footer", "Rare terms are more discriminative."],
    ["A query says “won’t boot” while the manual says “startup failure”. Why might keyword search miss it?", "No matching terms", "The document is too recent", "The query is too short to embed", "The page is public", "Lexical matching needs shared tokens."],
    ["Which value should be stored as expected for a test query?", "The verified answer chunk ID", "The current top hit by default", "The length of the question", "A random ID", "Independent labels let you measure mistakes."],
    ["The expected ID is at rank 6. How should a top-five test count it?", "A miss", "A first-place hit", "Half a hit", "An irrelevant test", "Rank six falls outside the cutoff."],
  ],
  "3.2": [
    ["A model creates 384 values per text. What shape represents 20 texts as rows?", "20 by 384", "384 by 384", "20 by 20", "1 by 20", "Each row holds one embedding."],
    ["Which vectors make dot product equal to cosine similarity?", "Unit-length vectors", "Integer vectors only", "All zero vectors", "Vectors sorted by value", "Unit norms remove the denominator."],
    ["What is a useful positive pair for the similarity lab?", "Two paraphrases of the same fault", "Two unrelated invoices", "A password and a color", "A greeting and a warranty date", "Paraphrases test semantic matching."],
    ["A sentence embedding returns 0.82 similarity. What does it represent?", "Closeness in vector space", "82% factual accuracy", "82 matching words", "A guaranteed correct answer", "Similarity is a ranking signal."],
    ["Two near-identical product codes score highly. What should you verify?", "Whether the exact ID matches", "Whether the vectors are alphabetical", "Whether the model changed the date", "Whether the cost is zero", "A small code change can identify a different product."],
  ],
  "3.3": [
    ["The same load is run twice. Which result indicates a correct ID-based upsert?", "The record count stays stable", "The record count doubles", "All IDs change", "The index becomes empty", "Upserts update existing IDs."],
    ["How do you limit results to D01?", "Apply a doc_id metadata filter", "Add D01 to every passage", "Increase top k only", "Sort by title length", "A filter limits eligible records."],
    ["The store reports cosine distance 0.2. What similarity should you display?", "0.8", "0.2", "1.2", "2", "For cosine distance use one minus distance."],
    ["You reopen the app and the collection is missing. What should you check?", "The persistent storage path", "The prompt style", "The citation numbering", "The question count", "Reopen the same persisted collection."],
    ["A document is re-chunked into fewer parts. What prevents stale hits?", "Remove its previous records first", "Keep all old IDs forever", "Double the result count", "Reduce the query length", "Upserts alone may leave unmatched old chunks."],
  ],
  "3.4": [
    ["What should you hold fixed when comparing search methods?", "The query set and expected IDs", "Each method’s ranking", "The raw scores", "Each method’s runtime", "Evaluate methods on the same task."],
    ["Which method is a useful baseline for an exact ticket number?", "Keyword search", "Random order", "Alphabetical order", "Longest chunk first", "Exact identifiers favor lexical matches."],
    ["A paraphrase has no overlapping words. Which method may recover it?", "Semantic retrieval", "Exact string lookup", "Case-sensitive grep", "Filename sorting", "Embeddings can match related meaning."],
    ["Two methods return the same chunk. What does RRF do?", "Add its reciprocal rank contributions", "Keep two duplicate results", "Average the raw distances", "Drop the repeated chunk", "Agreement raises the combined rank."],
    ["Hybrid finds 18 of 20 expected chunks. What is the hit rate?", "90%", "18%", "80%", "95%", "Divide 18 by 20."],
  ],
  "3.5": [
    ["The answer is ranked 12th. Which candidate pool could a reranker promote it from?", "Top 20", "Top 10", "Top 5", "Top 1", "The candidate must reach the reranker."],
    ["Which inputs should a cross-encoder score together?", "Query and candidate passage", "Two file dates", "Model name and price", "Only the index size", "It evaluates relevance jointly."],
    ["What should you record with the before-and-after ranks?", "Time per question", "Dashboard color", "File extension only", "The order of source folders", "Better rankings can cost extra latency."],
    ["A rewrite removes an error code. What should you correct?", "Preserve identifiers in the rewrite", "Remove all numbers", "Use only stop words", "Discard the query", "The code can be the decisive search term."],
    ["A reranker improves no ranks and adds a delay. What should you consider?", "Keep the simpler baseline", "Always deploy the extra model", "Double every request", "Stop measuring latency", "Added complexity needs a measured benefit."],
  ],
  "check-3": [
    ["Which property helps BM25 distinguish rare terms?", "Inverse document frequency", "Embedding dimension", "File timestamp", "Prompt temperature", "IDF rewards informative terms."],
    ["What does BM25 length normalization help control?", "Long chunks matching by sheer length", "Unequal API prices", "Duplicate identifiers", "Different file extensions", "Length affects how often words occur."],
    ["What does an embedding encode?", "A numerical representation of meaning", "A document permission list", "An answer citation", "A user account", "Vectors allow semantic comparison."],
    ["Why use compatible embedding models for queries and chunks?", "Their vectors share a representation space", "They create shorter text", "They encrypt the source", "They guarantee exact codes", "Distances need comparable coordinates."],
    ["What is stored with vectors to support filtered search?", "Metadata", "Only the prompt", "A second password", "A generated answer", "Filters use associated fields."],
    ["Which result ranks first under cosine distance?", "The smallest distance", "The largest distance", "The newest source by default", "The longest chunk", "Closer vectors have lower distance."],
    ["What makes a search hybrid?", "Combining lexical and semantic retrieval", "Running BM25 twice", "Storing two copies", "Generating an answer first", "The methods provide different signals."],
    ["Why use ranks for fusion?", "Raw score scales can differ", "Ranks identify file owners", "Ranks are access policies", "Raw scores are always equal", "Rank fusion avoids mixing incompatible units."],
    ["What can reranking change?", "Order within the candidate set", "The authoritative policy", "Missing documents on disk", "The original embedding model", "It reorders retrieved passages."],
    ["Which metric distinguishes a first-place hit from a fifth-place hit?", "Reciprocal rank", "Top-five hit alone", "Document count", "Vector dimension", "Higher positions earn more credit."],
  ],
  "final-3": [
    ["An exact part number consistently loses to similar numbers. Which change targets this?", "Add a lexical retrieval path", "Increase temperature", "Discard all punctuation and digits", "Use fewer test cases", "Exact tokens complement semantic search."],
    ["Why re-embed the collection after changing models?", "Old vectors may occupy a different space", "Text now has more pages", "Metadata is no longer valid", "BM25 cannot read it", "Queries and indexed vectors must remain compatible."],
    ["A filtered query returns nothing. What should you inspect first?", "Stored metadata values and filter types", "The answer tone", "The output price", "The generation seed", "A mismatched filter excludes valid rows."],
    ["RRF uses 1/(60 + rank). What does rank 1 contribute?", "1/61", "1/60", "1/59", "1", "Add the one-based rank to the constant."],
    ["A relevant answer never enters the top 20. Which stage needs work before reranking?", "Candidate retrieval", "Citation styling", "Answer formatting", "Text-to-speech", "Reranking cannot recover absent candidates."],
  ],
};
