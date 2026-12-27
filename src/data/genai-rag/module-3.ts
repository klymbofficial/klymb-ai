import type { Section } from "./types";

export const sections: Section[] = [
  {
    slug: "overview",
    title: "What you will build in this module",
    duration: "2:17",
    blocks: [
      {
        type: "h",
        text: "Why this module exists"
      },
      {
        type: "p",
        text: "In RAG, the model can only answer from what search hands it. If the right chunk isn't in the top few results, the best model in the world will either say \"not found\" or, worse, answer from the wrong chunk. Retrieval decides what the model gets to read."
      },
      {
        type: "p",
        text: "There are two families of search, and they fail in opposite ways:"
      },
      {
        type: "ul",
        items: [
          "Keyword search matches the words you typed. It is excellent on names, codes and exact terms, and blind to synonyms.",
          "Semantic search matches meaning. It finds \"laptop won't switch on\" under \"Laptop does not start\", but can stumble on product codes and on \"not\"."
        ]
      },
      {
        type: "p",
        text: "In this module you'll build both, measure them on your own questions, combine them, and add a reranker. By the end you'll choose a search method on evidence, not on fashion."
      },
      {
        type: "h",
        text: "What you'll be able to do by the end"
      },
      {
        type: "table",
        head: [
          "Outcome",
          "How you'll show it",
          "Passes when"
        ],
        rows: [
          [
            "Build BM25 keyword search and explain where it wins and fails",
            "day- 11/keyword_search.py and results",
            "Both pushed, 10 test questions"
          ],
          [
            "Embed text with a free local model and read cosine similarity",
            "day-12/embed.py and a neighbours example",
            "Both pushed"
          ],
          [
            "Store embeddings in Chroma and filter by metadata",
            "day- 13/vector_search.py",
            "Pushed, with a filtered query"
          ],
          [
            "Compare keyword, semantic and hybrid search on 20 questions",
            "day-14/compare.md",
            "A table for all 20 questions"
          ],
          [
            "Add a reranker and judge whether it helps",
            "day-15/rerank.py and a before-and-after table",
            "Both pushed"
          ]
        ]
      },
      {
        type: "ul",
        items: [
          "Module 3 passes when all five checks (3.1 to 3.5) pass, and the comparison table covers 20 questions."
        ]
      },
      {
        type: "h",
        text: "How the module runs"
      },
      {
        type: "table",
        head: [
          "#",
          "Learn (about 20 min)",
          "Build (about 40 min)",
          "Check"
        ],
        rows: [
          [
            "3.1",
            "Build a keyword search engine with BM25",
            "BM25 search over your chunks; run 10 test questions",
            "day- 11/keyword_search.py"
          ],
          [
            "3.2",
            "Search by meaning with embeddings",
            "Embed your chunks locally; find each sentence's nearest neighbours",
            "day-12/embed.py"
          ],
          [
            "3.3",
            "Set up a vector database with Chroma",
            "Load chunks into Chroma; search with a filter by source",
            "day- 13/vector_search.py"
          ],
          [
            "3.4",
            "Build a hybrid search engine: keyword plus semantic",
            "Run 20 questions through all three; note which found the right chunk",
            "day-14/compare.md"
          ],
          [
            "3.5",
            "Sharpen results with reranking and query rewriting",
            "Add a reranker; compare the top 5 before and after",
            "day-15/rerank.py"
          ]
        ]
      },
      {
        type: "h",
        text: "Tools you'll use"
      },
      {
        type: "table",
        head: [
          "Tool",
          "What it's for"
        ],
        rows: [
          [
            "rank_bm25",
            "BM25 keyword scoring (3.1)"
          ],
          [
            "sentence-transformers",
            "Running free embedding and reranking models on your own laptop (3.2, 3.5)"
          ],
          [
            "all-MiniLM-L6-v2",
            "A small English embedding model: 384 numbers per text, fast on a laptop CPU"
          ],
          [
            "ms-marco-MiniLM-L6-v2",
            "A small cross-encoder reranker (3.5)"
          ],
          [
            "chromadb",
            "A vector store that runs locally and saves to disk (3.3)"
          ]
        ]
      },
      {
        type: "code",
        text: "pip install rank_bm25 sentence-transformers chromadb"
      },
      {
        type: "ul",
        items: [
          "First run downloads the models (about 200 MB together) from Hugging Face and caches them. After that, everything runs offline. Add data/chroma/ and *.npy to .gitignore: they are rebuilt from your chunks, and don't belong in Git."
        ]
      },
      {
        type: "h",
        text: "The test questions you'll write once and use all module"
      },
      {
        type: "p",
        text: "Search can only be judged against questions whose right answer you already know. In 3.1 you'll write 20 questions in day-11/questions.json, each with the id of the chunk that answers it. Mix three kinds:"
      },
      {
        type: "ul",
        items: [
          "Exact terms: codes, product names, error numbers (\"What is BL-DR-0207?\").",
          "Paraphrases: the way a real person asks, with none of the document's words (\"My card was rejected at checkout\").",
          "Ordinary questions that share some words with the answer (\"Do gift cards expire?\")."
        ]
      },
      {
        type: "code",
        text: `[
 {"q": "What is BL-DR-0207?", "expected": "D04-p1-c6"},
 {"q": "What does error E-17 mean?", "expected": "D05-p1-c5"},
 {"q": "How much is BL-HP-0043?", "expected": "D04-p1-c3"},
 {"q": "Price of SKU BL-SH-0221", "expected": "D04-p1-c9"},
 …16 more
]`
      }
    ]
  },
  {
    slug: "3-1",
    title: "Build a keyword search engine with BM25",
    duration: "4:13",
    blocks: [
      {
        type: "h",
        text: "How BM25 ranks text"
      },
      {
        type: "p",
        text: "BM25 is the standard keyword ranking formula, used for decades by search engines such as Elasticsearch, OpenSearch and Lucene. It scores each chunk for a query using three ideas:"
      },
      {
        type: "table",
        head: [
          "Idea",
          "In plain words",
          "Effect"
        ],
        rows: [
          [
            "Term frequency",
            "A chunk that mentions \"drone\" three times is more about drones than one that mentions it once, but with diminishing returns",
            "The tenth mention adds little"
          ],
          [
            "Rarity (IDF)",
            "Rare words count for more. \"E-17\" appears in one chunk; \"the\" appears in all of them",
            "Codes and names dominate the score"
          ],
          [
            "Length normalisation",
            "A long chunk mentions everything a bit; it shouldn't win just by being long",
            "Short, focused chunks aren't penalised"
          ]
        ]
      },
      {
        type: "h",
        text: "Where it wins, and where it fails"
      },
      {
        type: "ul",
        items: [
          "Wins on exact terms: SKUs, error codes, policy names, people, acronyms. If the user types the same rare word the document uses, BM25 almost never misses.",
          "Fails on synonyms: \"earphones\" won't match \"headphones\"; \"quit the membership\" won't match \"Cancelling\". No shared words means a score of zero.",
          "Gets distracted by common words. \"How much\" in a question about a product price can pull in \"How much does delivery cost?\""
        ]
      },
      {
        type: "h",
        text: "Tokenising matters"
      },
      {
        type: "p",
        text: "BM25 compares tokens, so how you split text decides what can match. A naive splitter turns \"BL-DR-0207\" into \"bl\", \"dr\" and \"0207\", and every product code shares \"bl\". The tokenizer below keeps hyphenated codes whole, so \"bl-dr- 0207\" is one rare, decisive token."
      },
      {
        type: "h",
        text: "The code"
      },
      {
        type: "p",
        text: "Save as day-11/keyword_search.py. Later parts import load_chunks, searchable and KeywordIndex from it."
      },
      {
        type: "code",
        text: `"""3.1: BM25 keyword search over the knowledge base, tested on 10 questions."""
import json
import re
from pathlib import Path

from rank_bm25 import BM25Okapi

ROOT = Path(__file__).resolve().parent.parent
CHUNKS = ROOT / "day-10" / "chunks.jsonl"
QUESTIONS = Path(__file__).parent / "questions.json"


def load_chunks() -> list[dict]:
    return [json.loads(line) for line in CHUNKS.read_text(encoding="utf-8").splitlines()]


def searchable(chunk: dict) -> str:
    """What gets indexed: title and section help match questions that name them."""
    return f"{chunk['title']}\\n{chunk['section']}\\n{chunk['text']}"


def tokenize(text: str) -> list[str]:
    """Lower-case words; keeps codes like bl-dr-0207 and e-17 as one token."""
    return re.findall(r"[a-z0-9]+(?:-[a-z0-9]+)*", text.lower())


class KeywordIndex:
    def __init__(self, chunks: list[dict]):
        self.chunks = chunks
        self.bm25 = BM25Okapi([tokenize(searchable(c)) for c in chunks])

    def search(self, query: str, k: int = 5) -> list[tuple[dict, float]]:
        scores = self.bm25.get_scores(tokenize(query))
        best = sorted(range(len(scores)), key=lambda i: scores[i], reverse=True)[:k]
        return [(self.chunks[i], float(scores[i])) for i in best]


if __name__ == "__main__":
    index = KeywordIndex(load_chunks())
    questions = json.loads(QUESTIONS.read_text(encoding="utf-8"))[:10]
    print("| # | Question | Top result | Score | Expected found at |")
    print("|---|---|---|---|---|")
    for n, item in enumerate(questions, start=1):
        results = index.search(item["q"], k=5)
        ids = [c["id"] for c, _ in results]
        found = f"rank {ids.index(item['expected']) + 1}" if item["expected"] in ids else "not in top 5"
        top, score = results[0]
        print(f"| {n} | {item['q']} | {top['id']} {top['section'][:30]} | {score:.2f} | {found} |")`
      },
      {
        type: "h",
        text: "Worked example: BM25 on Brightline's first 10 questions"
      },
      {
        type: "table",
        head: [
          "#",
          "Question",
          "Top result",
          "Score",
          "Expected found at"
        ],
        rows: [
          [
            "1",
            "What is BL-DR-0207?",
            "D04-p1-c6 Skylark Mini drone (SKU BL-DR-",
            "4.99",
            "rank 1"
          ],
          [
            "2",
            "What does error E-17 mean?",
            "D05-p1-c5 Error E-17 on Skylark drones",
            "10.79",
            "rank 1"
          ],
          [
            "3",
            "How much is BL-HP-0043?",
            "D02-p1-c3 How much does delivery cost?",
            "9.94",
            "rank 2"
          ],
          [
            "4",
            "Price of SKU BL-SH-0221",
            "D04-p1-c9 Glow smart bulb, pack of 4 (SK",
            "9.61",
            "rank 1"
          ],
          [
            "5",
            "Do you price-match Volta Electronics?",
            "D01-p2-c8 7. Price matching",
            "7.60",
            "rank 1"
          ],
          [
            "6",
            "My laptop is completely dead and won't switch on",
            "D05-p1-c2 Headphones won't pair with my",
            "10.68",
            "not in top 5"
          ],
          [
            "7",
            "Bluetooth earphones not showing up on my mobile",
            "D05-p1-c2 Headphones won't pair with my",
            "7.86",
            "rank 1"
          ],
          [
            "8",
            "Can I get my money back if I quit the membership straight away?",
            "D02-p1-c4 Can I change my delivery addre",
            "15.50",
            "not in top 5"
          ],
          [
            "9",
            "How long until the money reaches my bank after I send something back?",
            "D02-p1-c4 Can I change my delivery addre",
            "13.35",
            "not in top 5"
          ],
          [
            "10",
            "My card was rejected at checkout",
            "D07-p1-c5 Why was my payment declined?",
            "10.49",
            "rank 1"
          ]
        ]
      },
      {
        type: "ul",
        items: [
          "Codes and names: perfect. BL-DR-0207, E-17, BL-SH-0221 and Volta Electronics all came first.",
          "Question 3 slipped to rank 2. \"How much\" matched the delivery-cost heading word for word, and outscored the product.",
          "Questions 6, 8 and 9 failed completely. \"Dead and won't switch on\", \"quit the membership\", \"money reaches my bank\": none of those words appear in the answers."
        ]
      }
    ],
    lab: {
      no: "3.1",
      title: "Keyword search over your chunks",
      questions: [
        {
          q: "Why does a rare word such as \"E-17\" have so much influence on a BM25 score?",
          a: "BM25 weights words by rarity (IDF). A word found in only one chunk is highly informative, so it dominates the score."
        },
        {
          q: "A user asks \"Can I cancel Plus?\" and the document says \"Cancelling\". Will BM25 match? Why, or why not?",
          a: "No. \"cancel\" and \"cancelling\" are different tokens to our tokenizer, and BM25 only scores shared tokens. (Stemming, which cuts words to a root, would help here.)"
        },
        {
          q: "Why does the tokenizer keep \"bl-dr-0207\" as one token?",
          a: "So the whole code is one rare token. Split into \"bl\", \"dr\" and \"0207\", it would share \"bl\" with every product."
        },
        {
          q: "In the worked example, why did \"How much is BL-HP-0043?\" rank the delivery chunk first?",
          a: "\"How much\" matched the heading \"How much does delivery cost?\" word for word, and those matches outscored the code."
        }
      ],
      blocks: [
        {
          type: "ol",
          start: 1,
          items: [
            "Write day-11/questions.json: 20 questions about your own documents, mixing the three kinds above. For each, open day-10/chunks.jsonl and copy the id of the chunk that answers it.",
            "Create day-11/keyword_search.py and run it: python day-11/keyword_search.py > day-11/results.md. It tests the first 10 questions.",
            "For every question that failed, write one line on why: no shared words, common words, a split code, or something else."
          ]
        }
      ],
      worksheet: [
        "Low-ranked question 1 · What did BM25 miss and why?",
        "Low-ranked question 2 · What did BM25 miss and why?",
        "Low-ranked question 3 · What did BM25 miss and why?"
      ],
      file: "lab-3-1.md",
      review: "day-11/keyword_search.py and its results (results.md) are ready, with questions.json."
    }
  },
  {
    slug: "3-2",
    title: "Search by meaning with embeddings",
    duration: "4:30",
    blocks: [
      {
        type: "h",
        text: "Meaning as numbers"
      },
      {
        type: "p",
        text: "An embedding model turns a piece of text into a list of numbers, a vector. The model we use gives 384 numbers for any text, whether it's one word or a paragraph. It was trained so that texts with similar meaning get similar vectors, even when they share no words. \"My laptop won't switch on\" and \"Laptop does not start\" end up close together; \"Do gift cards expire?\" ends up far away."
      },
      {
        type: "h",
        text: "Cosine similarity: how close two meanings are"
      },
      {
        type: "p",
        text: "Picture each vector as an arrow. Cosine similarity measures the angle between two arrows: 1 means they point the same way (same meaning), 0 means unrelated. If every vector is scaled to length 1 first, which normalize_embeddings=True does, then cosine similarity is simply the dot product. That's one multiplication per number, and very fast."
      },
      {
        type: "p",
        text: "Scores are relative, not absolute. A similarity of 0.5 can be the best match in one collection and poor in another. Compare scores within one model and one search; never read them as percentages."
      },
      {
        type: "h",
        text: "Choosing an embedding model"
      },
      {
        type: "table",
        head: [
          "Question",
          "What to check"
        ],
        rows: [
          [
            "Language",
            "all-MiniLM-L6-v2 is trained on English. For other languages, use a multilingual model such as paraphrase-multilingual-MiniLM-L12-v2, and test it on your own text"
          ],
          [
            "Input length",
            "Every model has a limit. Ours reads up to 256 word-pieces and silently ignores the rest. Keep chunks within the limit (Module 2)"
          ],
          [
            "Quality",
            "The public MTEB leaderboard ranks models on many tasks. Use it to shortlist, then test the top few on your questions"
          ],
          [
            "Size and speed",
            "Bigger models are often better, and slower to embed thousands of chunks on a laptop"
          ],
          [
            "Where it runs",
            "Local models are free and keep text on your machine. Embedding APIs, including Gemini's, cost per token, and send your text to the provider"
          ]
        ]
      },
      {
        type: "ul",
        items: [
          "Rule for this module: embed your chunks and your questions with the same model. Vectors from different models aren't comparable, even if they have the same number of dimensions."
        ]
      },
      {
        type: "h",
        text: "What embedding costs"
      },
      {
        type: "p",
        text: "You embed every chunk once, when it's indexed or changed, and every question once, when it's asked. With a local model the cost is your computer's time: on a laptop CPU, our 48 chunks took a few seconds. With an API you pay per token. Each chunk is paid for once per re-index, so the cost is usually small next to generating answers. Remember it when you re-index often."
      },
      {
        type: "h",
        text: "The code"
      },
      {
        type: "p",
        text: "Save as day-12/embed.py. It embeds every chunk, saves the vectors, and prints nearest neighbours for three sentences and similarity for three sentence pairs."
      },
      {
        type: "code",
        text: `"""3.2: embed every chunk with a free local model, then find nearest neighbours."""
import sys
from pathlib import Path

import numpy as np
from sentence_transformers import SentenceTransformer

ROOT = Path(__file__).resolve().parent.parent
sys.path.append(str(ROOT / "day-11"))
from keyword_search import load_chunks, searchable

MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"  # small, fast, English; 384 numbers per text
OUT = Path(__file__).parent


def embed(model: SentenceTransformer, texts: list[str]) -> np.ndarray:
    # normalize_embeddings=True makes every vector length 1, so a dot product IS cosine similarity
    return model.encode(texts, normalize_embeddings=True, show_progress_bar=False)


def nearest(query_vec: np.ndarray, matrix: np.ndarray, k: int = 3) -> list[tuple[int, float]]:
    scores = matrix @ query_vec
    best = np.argsort(-scores)[:k]
    return [(int(i), float(scores[i])) for i in best]


if __name__ == "__main__":
    model = SentenceTransformer(MODEL_NAME)
    chunks = load_chunks()
    vectors = embed(model, [searchable(c) for c in chunks])
    np.save(OUT / "embeddings.npy", vectors)
    print(f"Embedded {len(chunks)} chunks into a {vectors.shape[0]} x {vectors.shape[1]} matrix\\n")

    sentences = ["My laptop is completely dead and won't switch on",
                 "Can I pay in instalments?",
                 "What is BL-DR-0207?"]
    for sentence in sentences:
        print(f'Nearest chunks to: "{sentence}"')
        for i, score in nearest(embed(model, [sentence])[0], vectors):
            print(f"  {score:.2f}  {chunks[i]['id']}  {chunks[i]['section'][:50]}")
        print()

    pairs = [("The laptop won't turn on", "My computer doesn't power up"),
             ("The laptop won't turn on", "The laptop is turned on"),
             ("The laptop won't turn on", "Do gift cards expire?")]
    print("Sentence pairs (cosine similarity):")
    for a, b in pairs:
        va, vb = embed(model, [a, b])
        print(f"  {float(va @ vb):.2f}  {a!r} vs {b!r}")`
      },
      {
        type: "h",
        text: "Worked example: what the neighbours show"
      },
      {
        type: "code",
        text: `$ python day-12/embed.py
Embedded 48 chunks into a 48 x 384 matrix

Nearest chunks to: "My laptop is completely dead and won't switch on"
  0.52  D05-p1-c3  Laptop does not start
  0.24  D05-p1-c2  Headphones won't pair with my phone
  0.22  D04-p1-c4  Nimbus 14 laptop (SKU BL-LT-1410)

Nearest chunks to: "Can I pay in instalments?"
  0.30  D07-p1-c2  Which payment methods do you accept?
  0.23  D07-p1-c3  I was charged twice
  0.21  D07-p1-c1  Payments FAQ

Nearest chunks to: "What is BL-DR-0207?"
  0.36  D04-p1-c7  Skylark Pro drone (SKU BL-DR-0310)
  0.30  D04-p1-c8  Beacon smart speaker (SKU BL-SH-0118)
  0.29  D04-p1-c9  Glow smart bulb, pack of 4 (SKU BL-SH-0221)

Sentence pairs (cosine similarity):
  0.70  "The laptop won't turn on" vs "My computer doesn't power up"
  0.73  "The laptop won't turn on" vs 'The laptop is turned on'
  0.06  "The laptop won't turn on" vs 'Do gift cards expire?'`
      },
      {
        type: "ul",
        items: [
          "Meaning without shared words. \"Completely dead and won't switch on\" found \"Laptop does not start\" at 0.52. BM25 couldn't find it at all.",
          "Codes are a weak spot. \"What is BL-DR-0207?\" returned the other drone, BL-DR-0310, first. To an embedding, two drone codes look almost the same; the digits that make them different carry little meaning.",
          "Negation is a weak spot. \"The laptop won't turn on\" scored 0.73 against its opposite, \"The laptop is turned on\", higher than against a true paraphrase (0.70). Embeddings capture what a sentence is about more strongly than whether it says yes or no. Research on models like BERT found the same weakness (Ettinger, 2020)."
        ]
      }
    ],
    lab: {
      no: "3.2",
      title: "Embed your chunks and find neighbours",
      questions: [
        {
          q: "In one sentence, what does an embedding model do?",
          a: "It turns text into a list of numbers (a vector), so that texts with similar meaning get similar vectors."
        },
        {
          q: "Why does normalize_embeddings=True let us use a dot product for cosine similarity?",
          a: "When both vectors have length 1, the dot product equals the cosine of the angle between them."
        },
        {
          q: "Your documents are in Hindi and English. What do you check before using all-MiniLM-L6-v2?",
          a: "Whether the model supports Hindi; all-MiniLM-L6-v2 is English-only, so test a multilingual model on your own text."
        },
        {
          q: "Name two kinds of question where embeddings are weak, from the worked example.",
          a: "Near-identical codes (BL-DR-0207 returned BL-DR-0310) and negation (\"won't turn on\" vs \"is turned on\")."
        }
      ],
      blocks: [
        {
          type: "ol",
          start: 1,
          items: [
            "Create day-12/embed.py. Replace the three sentences with three of your own questions: one paraphrase, one with a code or name, and one of your choice.",
            "Replace the three pairs with a paraphrase pair, a negation pair and an unrelated pair from your own subject.",
            "Run python day-12/embed.py > day-12/neighbours.md, then add two sentences: where embeddings did well, and where they didn't."
          ]
        }
      ],
      worksheet: [
        "Pair 1 · Sentences, similarity score and what it tells you",
        "Pair 2 · Sentences, similarity score and what it tells you",
        "Pair 3 · Sentences, similarity score and what it tells you"
      ],
      file: "lab-3-2.md",
      review: "day-12/embed.py and a neighbours example (neighbours.md) are ready."
    }
  },
  {
    slug: "3-3",
    title: "Set up a vector database with Chroma",
    duration: "3:57",
    blocks: [
      {
        type: "h",
        text: "Why not just a NumPy array?"
      },
      {
        type: "p",
        text: "In 3.2, a 48 × 384 array and one multiplication did the job. That works for thousands of chunks. A vector store adds what a real system needs:"
      },
      {
        type: "ul",
        items: [
          "it saves vectors to disk with their text and metadata",
          "it updates and deletes by id",
          "it filters by metadata",
          "it stays fast at millions of vectors"
        ]
      },
      {
        type: "p",
        text: "Chroma runs inside your Python process and saves to a folder, so there's no server to set up."
      },
      {
        type: "h",
        text: "How vector indexes find neighbours fast"
      },
      {
        type: "p",
        text: "Comparing a question with every vector gets slow at scale. Vector stores use an approximate nearest neighbour index instead. Chroma uses HNSW (Hierarchical Navigable Small World graphs): every vector is linked to a few close neighbours, in layers from coarse to fine. A search hops through the graph towards the question, like finding a street by zooming in on a map, and checks only a small fraction of all vectors. The price is that it's approximate: very occasionally a true nearest neighbour is skipped. For RAG that trade is almost always worth it."
      },
      {
        type: "h",
        text: "Filtering by metadata"
      },
      {
        type: "p",
        text: "Every chunk you add carries the metadata from Module 2. A where filter limits search to chunks that match, before ranking:"
      },
      {
        type: "table",
        head: [
          "Filter",
          "Use it for"
        ],
        rows: [
          [
            "{\"doc_id\": \"D01\"}",
            "Questions about one document (\"in the returns policy, …\")"
          ],
          [
            "{\"access\": \"public\"}",
            "A customer-facing assistant that must never see internal documents"
          ],
          [
            "{\"date\": {\"$gte\": \"2026-01-01\"}}",
            "Recent documents only (dates stored as YYYY-MM-DD compare correctly as text)"
          ]
        ]
      },
      {
        type: "h",
        text: "The code"
      },
      {
        type: "p",
        text: "Save as day-13/vector_search.py. It loads every chunk into a Chroma collection at data/chroma/, then runs one question three ways. upsert means running it twice doesn't create duplicates, and delete_document is the re-index step from 2.5."
      },
      {
        type: "code",
        text: `"""3.3: load the chunks into Chroma and search, with and without a metadata filter."""
import sys
from pathlib import Path

import chromadb
from sentence_transformers import SentenceTransformer

ROOT = Path(__file__).resolve().parent.parent
sys.path += [str(ROOT / "day-11"), str(ROOT / "day-12")]
from keyword_search import load_chunks, searchable
from embed import MODEL_NAME, embed

DB_PATH = ROOT / "data" / "chroma"
META_FIELDS = ["doc_id", "title", "source", "file", "page", "section", "owner", "date", "access"]


class SemanticIndex:
    def __init__(self, chunks: list[dict] | None = None):
        self.model = SentenceTransformer(MODEL_NAME)
        client = chromadb.PersistentClient(path=str(DB_PATH))  # saved on disk between runs
        self.collection = client.get_or_create_collection(
            "brightline", metadata={"hnsw:space": "cosine"})  # rank by cosine distance
        if chunks:
            self.collection.upsert(  # upsert = add new ids, replace existing ones
                ids=[c["id"] for c in chunks],
                embeddings=embed(self.model, [searchable(c) for c in chunks]).tolist(),
                documents=[c["text"] for c in chunks],
                metadatas=[{f: c[f] for f in META_FIELDS} for c in chunks],
            )

    def search(self, query: str, k: int = 5, where: dict | None = None) -> list[tuple[dict, float]]:
        res = self.collection.query(
            query_embeddings=embed(self.model, [query]).tolist(), n_results=k, where=where)
        hits = []
        for id_, doc, meta, dist in zip(res["ids"][0], res["documents"][0],
                                        res["metadatas"][0], res["distances"][0]):
            hits.append(({"id": id_, "text": doc, **meta}, 1 - dist))  # similarity = 1 - distance
        return hits

    def delete_document(self, doc_id: str) -> None:
        """Used when a document changes (2.5): remove all its chunks, then upsert the new ones."""
        self.collection.delete(where={"doc_id": doc_id})


def show(title: str, hits: list[tuple[dict, float]]) -> None:
    print(title)
    for chunk, score in hits:
        print(f"  {score:.2f}  {chunk['id']:<11} {chunk['title']} / {chunk['section'][:40]}")
    print()


if __name__ == "__main__":
    index = SemanticIndex(load_chunks())
    print(f"Collection holds {index.collection.count()} chunks\\n")
    q = "Is there a fee for returning a drone I've opened?"
    show(f'"{q}" (no filter)', index.search(q, k=3))
    show(f'"{q}" (only the Returns Policy, D01)', index.search(q, k=3, where={"doc_id": "D01"}))
    show(f'"{q}" (only public documents)', index.search(q, k=3, where={"access": "public"}))`
      },
      {
        type: "h",
        text: "Worked example: one question, three filters"
      },
      {
        type: "code",
        text: `$ python day-13/vector_search.py
Collection holds 48 chunks

"Is there a fee for returning a drone I've opened?" (no filter)
  0.76  D01-p1-c4   Returns Policy v3.2 / 3. Opened items and restocking fees
  0.42  D04-p1-c6   Product Catalogue / Skylark Mini drone (SKU BL-DR-0207)
  0.41  D01-p2-c7   Returns Policy v3.2 / 6. Return postage

"Is there a fee for returning a drone I've opened?" (only the Returns Policy, D01)
  0.76  D01-p1-c4   Returns Policy v3.2 / 3. Opened items and restocking fees
  0.41  D01-p2-c7   Returns Policy v3.2 / 6. Return postage
  0.37  D01-p2-c5   Returns Policy v3.2 / 4. Faulty items

"Is there a fee for returning a drone I've opened?" (only public documents)
  0.42  D04-p1-c6   Product Catalogue / Skylark Mini drone (SKU BL-DR-0207)
  0.37  D04-p1-c7   Product Catalogue / Skylark Pro drone (SKU BL-DR-0310)
  0.36  D08-p1-c4   Skylark Safe Flying Guide / Battery care`
      },
      {
        type: "ul",
        items: [
          "No filter: the right chunk, the drone restocking fee in the returns policy, wins clearly at 0.76.",
          "Returns policy only: same winner, and the runners-up are now all from that policy.",
          "Public only: the right answer disappears. The returns policy is marked internal, so a customer-facing assistant can't see it, and search returns the best of what's left: product pages about drones. That isn't a search bug; it's the access rule doing its job. It shows why the \"not in the documents\" answer in 4.2 matters: with the filter on, the honest reply is \"I can't find that\"."
        ]
      }
    ],
    lab: {
      no: "3.3",
      title: "Load your chunks into Chroma",
      questions: [
        {
          q: "Name three things a vector store gives you that a plain array doesn't.",
          a: "Any three of: saving to disk with text and metadata; updating and deleting by id; metadata filters; fast search at large scale."
        },
        {
          q: "What does \"approximate\" mean in approximate nearest neighbour search, and why is it acceptable?",
          a: "The index may very occasionally miss a true nearest neighbour. It's acceptable because it is much faster, and the misses are rare."
        },
        {
          q: "Why did the public-only search lose the right answer in the worked example?",
          a: "The answering chunk is in the returns policy, marked internal, so the public-only filter excluded it."
        },
        {
          q: "A document changed. Which method in the code do you call first, and then what?",
          a: "delete_document(doc_id), then upsert the document's new chunks."
        }
      ],
      blocks: [
        {
          type: "ol",
          start: 1,
          items: [
            "Create day-13/vector_search.py. Change the question and the doc_id filter to fit your documents.",
            "Run it twice. Check that the count stays the same the second time (upsert, not duplicates).",
            "Add one more query with a filter of your own: by access, by source or by date.",
            "Write down what each filter changed."
          ]
        }
      ],
      worksheet: [
        "No filter · Top result and count after the second load",
        "Document filter · Top result and what changed",
        "Your own filter · Top result and what changed"
      ],
      file: "lab-3-3.md",
      review: "day-13/vector_search.py is ready, with at least one filtered query."
    }
  },
  {
    slug: "3-4",
    title: "Build a hybrid search engine: keyword plus semantic",
    duration: "4:07",
    blocks: [
      {
        type: "h",
        text: "When each kind of search wins"
      },
      {
        type: "table",
        head: [
          "Question looks like",
          "Usually wins",
          "Why"
        ],
        rows: [
          [
            "Codes, SKUs, error numbers, names",
            "Keyword",
            "Rare exact tokens decide the score; embeddings blur near- identical codes"
          ],
          [
            "Everyday words, symptoms, feelings",
            "Semantic",
            "The user's words rarely match the document's"
          ],
          [
            "Short, generic questions",
            "Either",
            "Both can be distracted; hybrid steadies them"
          ],
          [
            "Yes/no and \"not\" questions",
            "Neither reliably",
            "Retrieval finds the topic; the model must read the rule (Module 4)"
          ]
        ]
      },
      {
        type: "h",
        text: "Combining both: reciprocal rank fusion"
      },
      {
        type: "p",
        text: "Keyword and semantic scores are on different scales: a BM25 score of 10.8 and a cosine of 0.52 can't be added. Reciprocal rank fusion (RRF) ignores the scores and uses only the ranks. Each method gives every chunk it found 1 ÷ (60 + rank), and the totals decide the final order. A chunk ranked well by both methods rises; a chunk only one method found still gets a chance. The constant 60 comes from the original paper (Cormack, Clarke and Büttcher, 2009), and works well without tuning."
      },
      {
        type: "p",
        text: "A worked number: a chunk ranked 1st by keyword and 4th by semantic scores 1/61 + 1/64 = 0.0320. One ranked 2nd by both scores 1/62 + 1/62 = 0.0323. Agreement wins narrowly over one strong vote."
      },
      {
        type: "h",
        text: "The code"
      },
      {
        type: "p",
        text: "Save as day-14/compare.py. It runs all 20 questions through all three methods and writes compare.md. The hybrid takes the top 20 from each method, fuses them, and keeps 5."
      },
      {
        type: "code",
        text: `"""3.4: run 20 questions through keyword, semantic and hybrid search; write compare.md."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path += [str(ROOT / "day-11"), str(ROOT / "day-12"), str(ROOT / "day-13")]
from keyword_search import KeywordIndex, load_chunks
from vector_search import SemanticIndex

QUESTIONS = ROOT / "day-11" / "questions.json"
OUT = Path(__file__).parent / "compare.md"


def rrf(result_lists: list[list[str]], k: int = 60) -> list[str]:
    """Reciprocal rank fusion: each list gives 1 / (k + rank) to each id it contains."""
    scores: dict[str, float] = {}
    for ids in result_lists:
        for rank, id_ in enumerate(ids, start=1):
            scores[id_] = scores.get(id_, 0.0) + 1 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)
class HybridIndex:
    def __init__(self, keyword: KeywordIndex, semantic: SemanticIndex):
        self.keyword, self.semantic = keyword, semantic
        self.by_id = {c["id"]: c for c in keyword.chunks}

    def search_ids(self, query: str, k: int = 5, pool: int = 20) -> list[str]:
        kw = [c["id"] for c, _ in self.keyword.search(query, k=pool)]
        sem = [c["id"] for c, _ in self.semantic.search(query, k=pool)]
        return rrf([kw, sem])[:k]


def rank_of(expected: str, ids: list[str]) -> str:
    return str(ids.index(expected) + 1) if expected in ids else "–"


if __name__ == "__main__":
    chunks = load_chunks()
    keyword, semantic = KeywordIndex(chunks), SemanticIndex()  # Chroma already loaded in 3.3
    hybrid = HybridIndex(keyword, semantic)
    questions = json.loads(QUESTIONS.read_text(encoding="utf-8"))
    rows = []
    found = {"Keyword": 0, "Semantic": 0, "Hybrid": 0}
    first = {"Keyword": 0, "Semantic": 0, "Hybrid": 0}
    for n, item in enumerate(questions, start=1):
        ranks = {
            "Keyword": rank_of(item["expected"], [c["id"] for c, _ in keyword.search(item["q"])]),
            "Semantic": rank_of(item["expected"], [c["id"] for c, _ in semantic.search(item["q"])]),
            "Hybrid": rank_of(item["expected"], hybrid.search_ids(item["q"])),
        }
        for method, r in ranks.items():
            found[method] += r != "–"
            first[method] += r == "1"
        rows.append(f"| {n} | {item['q']} | {ranks['Keyword']} | {ranks['Semantic']} | {ranks['Hybrid']} |")
    total = len(questions)
    lines = ["Rank of the right chunk in the top 5 (– means not found).", "",
             "| # | Question | Keyword | Semantic | Hybrid |", "|---|---|---|---|---|", *rows,
             f"| | **Found in top 5 (recall@5)** | **{found['Keyword']}/{total}** "
             f"| **{found['Semantic']}/{total}** | **{found['Hybrid']}/{total}** |",
             f"| | **Ranked first** | **{first['Keyword']}/{total}** "
             f"| **{first['Semantic']}/{total}** | **{first['Hybrid']}/{total}** |"]
    OUT.write_text("\\n".join(lines) + "\\n", encoding="utf-8")
    print("\\n".join(lines))`
      },
      {
        type: "h",
        text: "Worked example: 20 Brightline questions, three methods"
      },
      {
        type: "callout",
        text: "Rank of the right chunk in the top 5 (– means not found)."
      },
      {
        type: "table",
        head: [
          "#",
          "Question",
          "Keyword",
          "Semantic",
          "Hybrid"
        ],
        rows: [
          [
            "1",
            "What is BL-DR-0207?",
            "1",
            "4",
            "1"
          ],
          [
            "2",
            "What does error E-17 mean?",
            "1",
            "1",
            "1"
          ],
          [
            "3",
            "How much is BL-HP-0043?",
            "2",
            "1",
            "1"
          ],
          [
            "4",
            "Price of SKU BL-SH-0221",
            "1",
            "–",
            "3"
          ],
          [
            "5",
            "Do you price-match Volta Electronics?",
            "1",
            "1",
            "1"
          ],
          [
            "6",
            "My laptop is completely dead and won't switch on",
            "–",
            "1",
            "4"
          ],
          [
            "7",
            "Bluetooth earphones not showing up on my mobile",
            "1",
            "1",
            "1"
          ],
          [
            "8",
            "Can I get my money back if I quit the membership straight away?",
            "–",
            "1",
            "1"
          ],
          [
            "9",
            "How long until the money reaches my bank after I send something back?",
            "–",
            "1",
            "1"
          ],
          [
            "10",
            "My card was rejected at checkout",
            "1",
            "1",
            "1"
          ],
          [
            "11",
            "Is it okay to fly my quadcopter near an airfield?",
            "3",
            "1",
            "1"
          ],
          [
            "12",
            "Can I pay in instalments?",
            "2",
            "1",
            "1"
          ],
          [
            "13",
            "The flying camera keeps sliding sideways",
            "–",
            "1",
            "–"
          ],
          [
            "14",
            "How long is the warranty on laptops?",
            "2",
            "3",
            "1"
          ],
          [
            "15",
            "Can I return opened software?",
            "1",
            "2",
            "1"
          ],
          [
            "16",
            "Is there a fee for returning a drone I've opened?",
            "1",
            "1",
            "1"
          ],
          [
            "17",
            "How much does next-day delivery cost?",
            "1",
            "1",
            "1"
          ],
          [
            "18",
            "Do gift cards expire?",
            "1",
            "1",
            "1"
          ],
          [
            "19",
            "Speaker won't connect to my 5 GHz network",
            "1",
            "1",
            "1"
          ],
          [
            "20",
            "What do Plus members get?",
            "1",
            "2",
            "1"
          ],
          [
            "",
            "Found in top 5 (recall@5)",
            "16/20",
            "19/20",
            "19/20"
          ],
          [
            "",
            "Ranked first",
            "12/20",
            "15/20",
            "17/20"
          ]
        ]
      },
      {
        type: "ul",
        items: [
          "Keyword found 16 of 20: perfect on codes, blind to paraphrases (6, 8, 9, 13).",
          "Semantic found 19 of 20, but missed one code entirely (4) and ranked another 4th (1).",
          "Hybrid also found 19 of 20, and ranked the right chunk first most often: 17 times. It rescued the codes and kept most paraphrases.",
          "Hybrid isn't free. It lost question 13, which semantic search alone ranked first. Keyword search found nothing useful for \"flying camera keeps sliding sideways\", and its noise pushed the right chunk out of the top 5. Fusion averages strengths and weaknesses.",
          "Rule for this module: choose the search method by measuring it on your own questions. Our table is one knowledge base; yours will differ."
        ]
      }
    ],
    lab: {
      no: "3.4",
      title: "Compare all three on 20 questions",
      questions: [
        {
          q: "Why can't you simply add a BM25 score to a cosine similarity?",
          a: "They are on different, unrelated scales. RRF uses ranks instead, which are comparable."
        },
        {
          q: "Work it out: a chunk ranked 3rd by keyword and not found by semantic. What is its RRF score?",
          a: "1 ÷ (60 + 3) = 1/63 ≈ 0.0159."
        },
        {
          q: "In the worked example, which method ranked the right chunk first most often?",
          a: "Hybrid: 17 of 20."
        },
        {
          q: "Why did hybrid lose question 13?",
          a: "Keyword search contributed only wrong chunks, and fusion gave them enough weight to push the right chunk, found only by semantic search, out of the top 5."
        }
      ],
      blocks: [
        {
          type: "ol",
          start: 1,
          items: [
            "Make sure Chroma is loaded (run 3.3 once), then create and run day-14/compare.py.",
            "Read compare.md. For each method, count the questions it found and the ones it ranked first.",
            "Below the table, write: which method you'd choose for your documents, the questions each method failed, and one change you might try (more questions, a different chunk size, a different model)."
          ]
        }
      ],
      worksheet: [
        "Keyword · Found (of 20), Ranked first, Failed on (question numbers)",
        "Semantic · Found (of 20), Ranked first, Failed on (question numbers)",
        "Hybrid · Found (of 20), Ranked first, Failed on (question numbers)"
      ],
      file: "lab-3-4.md",
      review: "day-14/compare.md has a table for all 20 questions."
    }
  },
  {
    slug: "3-5",
    title: "Sharpen results with reranking and query rewriting",
    duration: "4:35",
    blocks: [
      {
        type: "h",
        text: "Two kinds of model: fast and broad, slow and careful"
      },
      {
        type: "p",
        text: "The embedding model in 3.2 is a bi-encoder: it reads the question and each chunk separately, so chunk vectors can be computed once in advance. That's what makes it fast, and also what limits it. It never sees the question and the chunk side by side."
      },
      {
        type: "p",
        text: "A cross-encoder reads the question and one chunk together, and outputs a single relevance score. It can notice that \"Plus members get 45 days\" is about return windows, not about membership benefits. But it must run once per pair, at question time, so it's far too slow to score every chunk."
      },
      {
        type: "p",
        text: "So you use both: cheap search finds 20 candidates, and the cross-encoder reranks them to pick the best 5. Our reranker was trained on MS MARCO, a large set of real web-search questions with human-judged answers."
      },
      {
        type: "h",
        text: "The code"
      },
      {
        type: "p",
        text: "Save as day-15/rerank.py. It reranks the hybrid's top 20, and writes a before-and-after table to rerank.md."
      },
      {
        type: "code",
        text: `"""3.5: rerank hybrid results with a cross-encoder; compare the top 5 before and after."""
import json
import sys
from pathlib import Path

from sentence_transformers import CrossEncoder

ROOT = Path(__file__).resolve().parent.parent
sys.path += [str(ROOT / d) for d in ("day-11", "day-12", "day-13", "day-14")]
from keyword_search import KeywordIndex, load_chunks, searchable
from vector_search import SemanticIndex
from compare import HybridIndex, rank_of

RERANKER = "cross-encoder/ms-marco-MiniLM-L6-v2"  # reads question and chunk together
OUT = Path(__file__).parent / "rerank.md"


class Reranker:
    def __init__(self, hybrid: HybridIndex):
        self.hybrid, self.model = hybrid, CrossEncoder(RERANKER)

    def search_ids(self, query: str, k: int = 5, pool: int = 20) -> list[str]:
        candidates = self.hybrid.search_ids(query, k=pool)  # 1. cheap, broad: 20 candidates
        pairs = [(query, searchable(self.hybrid.by_id[i])) for i in candidates]
        scores = self.model.predict(pairs)                  # 2. careful: score each pair
        ranked = sorted(zip(candidates, scores), key=lambda x: x[1], reverse=True)
        return [i for i, _ in ranked[:k]]


if __name__ == "__main__":
    chunks = load_chunks()
    hybrid = HybridIndex(KeywordIndex(chunks), SemanticIndex())
    reranker = Reranker(hybrid)
    questions = json.loads((ROOT / "day-11" / "questions.json").read_text(encoding="utf-8"))
    rows, found, first = [], [0, 0], [0, 0]
    for n, item in enumerate(questions, start=1):
        before = rank_of(item["expected"], hybrid.search_ids(item["q"]))
        after = rank_of(item["expected"], reranker.search_ids(item["q"]))
        for j, r in enumerate((before, after)):
            found[j] += r != "–"
            first[j] += r == "1"
        mark = " ↑" if after != "–" and (before == "–" or int(after) < int(before)) else (
               " ↓" if before != "–" and (after == "–" or int(after) > int(before)) else "")
        rows.append(f"| {n} | {item['q']} | {before} | {after}{mark} |")
    t = len(questions)
    lines = ["| # | Question | Hybrid rank | Reranked rank |", "|---|---|---|---|", *rows,
             f"| | **Found in top 5** | **{found[0]}/{t}** | **{found[1]}/{t}** |",
             f"| | **Ranked first** | **{first[0]}/{t}** | **{first[1]}/{t}** |"]
    OUT.write_text("\\n".join(lines) + "\\n", encoding="utf-8")
    print("\\n".join(lines))`
      },
      {
        type: "h",
        text: "Worked example: did reranking help?"
      },
      {
        type: "table",
        head: [
          "#",
          "Question",
          "Hybrid rank",
          "Reranked rank"
        ],
        rows: [
          [
            "1",
            "What is BL-DR-0207?",
            "1",
            "1"
          ],
          [
            "2",
            "What does error E-17 mean?",
            "1",
            "1"
          ],
          [
            "3",
            "How much is BL-HP-0043?",
            "1",
            "1"
          ],
          [
            "4",
            "Price of SKU BL-SH-0221",
            "3",
            "1 ↑"
          ],
          [
            "5",
            "Do you price-match Volta Electronics?",
            "1",
            "1"
          ],
          [
            "6",
            "My laptop is completely dead and won't switch on",
            "4",
            "1 ↑"
          ],
          [
            "7",
            "Bluetooth earphones not showing up on my mobile",
            "1",
            "1"
          ],
          [
            "8",
            "Can I get my money back if I quit the membership straight away?",
            "1",
            "1"
          ],
          [
            "9",
            "How long until the money reaches my bank after I send something back?",
            "1",
            "2 ↓"
          ],
          [
            "10",
            "My card was rejected at checkout",
            "1",
            "1"
          ],
          [
            "11",
            "Is it okay to fly my quadcopter near an airfield?",
            "1",
            "1"
          ],
          [
            "12",
            "Can I pay in instalments?",
            "1",
            "1"
          ],
          [
            "13",
            "The flying camera keeps sliding sideways",
            "–",
            "5 ↑"
          ],
          [
            "14",
            "How long is the warranty on laptops?",
            "1",
            "1"
          ],
          [
            "15",
            "Can I return opened software?",
            "1",
            "1"
          ],
          [
            "16",
            "Is there a fee for returning a drone I've opened?",
            "1",
            "1"
          ],
          [
            "17",
            "How much does next-day delivery cost?",
            "1",
            "1"
          ],
          [
            "18",
            "Do gift cards expire?",
            "1",
            "1"
          ],
          [
            "19",
            "Speaker won't connect to my 5 GHz network",
            "1",
            "1"
          ],
          [
            "20",
            "What do Plus members get?",
            "1",
            "5 ↓"
          ],
          [
            "",
            "Found in top 5",
            "19/20",
            "20/20"
          ],
          [
            "",
            "Ranked first",
            "17/20",
            "17/20"
          ]
        ]
      },
      {
        type: "p",
        text: "Here is the top 5 for two questions, before and after reranking:"
      },
      {
        type: "table",
        head: [
          "Rank",
          "\"…laptop is completely dead…\": hybrid",
          "Reranked"
        ],
        rows: [
          [
            "1",
            "Headphones won't pair with my phone",
            "Laptop does not start"
          ],
          [
            "2",
            "Battery care",
            "Headphones won't pair with my phone"
          ],
          [
            "3",
            "Nimbus 16 laptop",
            "Battery runs down quickly"
          ],
          [
            "4",
            "Laptop does not start",
            "Nimbus 14 laptop"
          ],
          [
            "5",
            "Nimbus 14 laptop",
            "Error E-17 on Skylark drones"
          ],
          [
            "Rank 1",
            "\"What do Plus members get?\": hybrid What you get (Plus terms)",
            "Reranked 1. Return windows (returns policy)"
          ],
          [
            "2",
            "What it costs",
            "Brightline Plus Membership Terms"
          ],
          [
            "3",
            "Brightline Plus Membership Terms",
            "6. Return postage"
          ],
          [
            "4",
            "Cancelling",
            "Cancelling"
          ],
          [
            "5",
            "Which payment methods do you accept?",
            "What you get (Plus terms)"
          ]
        ]
      },
      {
        type: "ul",
        items: [
          "It found every answer: 20 of 20 in the top 5, up from 19. It lifted the laptop question from 4th to 1st, and rescued question 13 from nowhere to 5th.",
          "But \"ranked first\" didn't change: 17 of 20. It pushed two right answers down. For \"What do Plus members get?\", it preferred chunks that literally say \"Plus members get 45 days\" and \"free for … Plus members\", which are true but partial answers.",
          "It costs time: scoring 20 pairs took about 0.4 seconds on a laptop CPU, on every question.",
          "Verdict for Brightline: worth it for recall, because the model in Module 4 will read all 5 chunks, so getting the answer into the top 5 matters more than its exact position. Your numbers may say otherwise."
        ]
      },
      {
        type: "h",
        text: "Better queries: rewriting and multi-query"
      },
      {
        type: "p",
        text: "Real questions are often vague (\"it's not working\"), chatty, or depend on earlier messages. Two techniques use the LLM to improve the query before searching:"
      },
      {
        type: "ul",
        items: [
          "Query rewriting: ask the model to turn the question into a clear search query. \"it keeps sliding about when I fly it\" becomes something like \"drone drifting, will not hold position\". Research on RAG pipelines found rewriting improves retrieval (Ma et al., 2023).",
          "Multi-query: ask for three different versions of the question, search with each, and fuse the results with RRF. Different wordings catch different chunks."
        ]
      },
      {
        type: "code",
        text: `REWRITE = """Rewrite the customer's question as one short search query for
Brightline's help documents. Use the words a help article would use.
Return only the query.
Question: {q}"""

VARIANTS = """Write 3 different search queries for the customer's question below,
one per line, using different words each time. Return only the 3 lines.
Question: {q}"""


def rewrite(q: str) -> str:
    response = client.models.generate_content(
        model=MODEL, contents=REWRITE.format(q=q),
        config=types.GenerateContentConfig(temperature=0))
    return response.text.strip()


def multi_query_ids(q: str, hybrid: HybridIndex, k: int = 5) -> list[str]:
    response = client.models.generate_content(
        model=MODEL, contents=VARIANTS.format(q=q),
        config=types.GenerateContentConfig(temperature=0.7))  # some variety is the point
    queries = [q] + [line.strip() for line in response.text.splitlines() if line.strip()][:3]
    return rrf([hybrid.search_ids(v, k=20) for v in queries])[:k]`
      },
      {
        type: "callout",
        text: "Uses client, MODEL and types as set up in 1.2, and rrf from 3.4. Each technique adds one LLM call, with its cost and delay, to every question, so measure whether it helps before keeping it."
      }
    ],
    lab: {
      no: "3.5",
      title: "Add a reranker and compare",
      questions: [
        {
          q: "What is the difference between a bi-encoder and a cross-encoder?",
          a: "A bi-encoder embeds the question and each chunk separately (fast, vectors precomputed). A cross-encoder reads the question and one chunk together and scores the pair (slower, more careful)."
        },
        {
          q: "Why rerank only the top 20, instead of every chunk?",
          a: "It must run once per pair at question time; scoring every chunk would be far too slow."
        },
        {
          q: "In the worked example, reranking found 20 of 20 but didn't improve \"ranked first\". Why might it still be worth keeping?",
          a: "The model in Module 4 reads all 5 chunks, so getting the answer into the top 5 matters more than its exact rank."
        },
        {
          q: "What does multi-query search do, and what does it cost?",
          a: "It searches with several rewordings of the question and fuses the results. It costs an extra LLM call, plus extra searches, per question."
        }
      ],
      blocks: [
        {
          type: "ol",
          start: 1,
          items: [
            "Create day-15/rerank.py and run it. It writes rerank.md.",
            "Pick two questions whose rank changed: one up, one down. Print their top 5 before and after, and add both to rerank.md.",
            "Time it. Add import time and measure one reranked search.",
            "Write a three-sentence verdict: keep the reranker or not, and why.",
            "Optional: add rewrite() and try it on your three worst questions."
          ]
        }
      ],
      worksheet: [
        "Found in top 5 · Hybrid, Reranked, Notes",
        "Ranked first · Hybrid, Reranked, Notes",
        "Time per question · Hybrid, Reranked, Notes"
      ],
      file: "lab-3-5.md",
      review: "day-15/rerank.py and a before-and-after table (rerank.md) are ready."
    }
  },
  {
    slug: "summary",
    title: "Key takeaways and quick reference",
    duration: "2:53",
    blocks: [
      {
        type: "h",
        text: "Preparing for the Module 3 checks"
      },
      {
        type: "p",
        text: "Use these criteria to review the files in your practice repository. Submit all five ungraded lab answers in each lesson to unlock the module assignment."
      },
      {
        type: "table",
        head: [
          "File",
          "Passes when"
        ],
        rows: [
          [
            "day-11/keyword_search.py, results.md",
            "Both present; results cover 10 questions"
          ],
          [
            "day-12/embed.py, neighbours.md",
            "Both present"
          ],
          [
            "day-13/vector_search.py",
            "Present, with at least one where filter"
          ],
          [
            "day-14/compare.md",
            "A row for each of 20 questions, with keyword, semantic and hybrid results"
          ],
          [
            "day-15/rerank.py, rerank.md",
            "Both present, with before and after results"
          ]
        ]
      },
      {
        type: "h",
        text: "Three traps to avoid"
      },
      {
        type: "ul",
        items: [
          "Assuming semantic search always wins. Product names, IDs and codes often need keyword search. Our semantic search returned the wrong drone for its own SKU.",
          "Writing easy test questions. If every question copies the document's wording, keyword search looks perfect. Ask the way real users do.",
          "Mixing embedding models. If you change the model, re-embed every chunk. Old and new vectors can't be compared."
        ]
      },
      {
        type: "h",
        text: "Quick reference"
      },
      {
        type: "table",
        head: [
          "Method",
          "Good at",
          "Weak at",
          "Use when"
        ],
        rows: [
          [
            "BM25 keyword",
            "Codes, names, exact terms; fast; explainable",
            "Synonyms and paraphrases",
            "Users type identifiers, or as half of hybrid"
          ],
          [
            "Semantic",
            "Paraphrases, everyday language",
            "Near-identical codes; negation",
            "Users describe problems in their own words"
          ],
          [
            "Hybrid (RRF)",
            "Most questions; ranks agreement highest",
            "Can drag down a one-method win",
            "A strong default; measure it"
          ],
          [
            "Reranker",
            "Picking the best from candidates",
            "Slower; can favour partial answers",
            "Recall in the top 5 matters"
          ],
          [
            "Query rewriting",
            "Vague or chatty questions",
            "An extra LLM call per question",
            "Your worst questions are vague"
          ]
        ]
      },
      {
        type: "h",
        text: "Key takeaways"
      },
      {
        type: "ol",
        start: 1,
        items: [
          "Retrieval decides what the model gets to read. If the right chunk isn't found, nothing later can fix it.",
          "Keyword search wins on exact terms; semantic search wins on meaning. They fail in opposite ways.",
          "Embeddings blur near-identical codes and often miss \"not\".",
          "Use the same embedding model for chunks and questions, always.",
          "Metadata filters enforce scope and access, and can rightly hide the answer.",
          "Hybrid search with RRF is a strong default, but not automatically better on every question.",
          "Rerankers trade time for better candidates. Decide with your own before-and-after numbers."
        ]
      },
      {
        type: "h",
        text: "Myths and facts"
      },
      {
        type: "table",
        head: [
          "Myth",
          "Fact"
        ],
        rows: [
          [
            "\"Semantic search makes keyword search obsolete.\"",
            "Our semantic search ranked the wrong drone first for \"What is BL-DR-0207?\". BM25 got it right."
          ],
          [
            "\"A similarity of 0.8 means 80% relevant.\"",
            "Scores are relative to the model and the collection. Compare them within one search; never read them as percentages."
          ],
          [
            "\"Embeddings understand negation.\"",
            "\"Won't turn on\" scored closer to \"is turned on\" than to a true paraphrase in our test."
          ],
          [
            "\"Hybrid is always best.\"",
            "It ranked first most often, yet lost a question that semantic search alone had right."
          ],
          [
            "\"A reranker always improves results.\"",
            "Ours found every answer but pushed two right answers down. Measure before keeping it."
          ],
          [
            "\"A filter that hides the answer is a bug.\"",
            "If the document is internal, hiding it from a customer is correct. The assistant should then say it can't find the answer."
          ]
        ]
      }
    ]
  }
];
