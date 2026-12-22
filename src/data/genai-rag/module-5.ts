import type { Section } from "./types";

export const sections: Section[] = [
  {
    slug: "overview",
    title: "What you will build in this module",
    duration: "1:38",
    blocks: [
      {
        type: "h",
        text: "Why this module exists"
      },
      {
        type: "p",
        text: "The RAG you built in Module 4 answers one kind of question well: \"find the passage that says X\". People ask other kinds:"
      },
      {
        type: "ul",
        items: [
          "questions about numbers (\"total revenue in January\")",
          "questions about connections (\"how is this product related to that error?\")",
          "questions whose answer is spread across a long section",
          "questions that need no search at all, or two searches"
        ]
      },
      {
        type: "p",
        text: "This module shows the main RAG designs for those questions, how to build three of them, and how to choose. The most important lesson comes first and last: measure simple hybrid RAG before reaching for anything fancier."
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
            "Name the main types of RAG and choose one from the questions people ask",
            "day-21/rag_types.md",
            "All 5 use cases matched, with reasons"
          ],
          [
            "Build parent-child retrieval with added context, and compare it with 4.1",
            "day- 22/parent_child.py and a comparison",
            "Both pushed"
          ],
          [
            "Answer questions about numbers with SQL over a table, safely",
            "day-23/sql_rag.py",
            "Pushed with 10 answers"
          ],
          [
            "Pull entities and links from text, and answer \"how are these related\"",
            "day-24/graph.md",
            "Entity table and 3 answers"
          ],
          [
            "Let the model choose its search tool, and log its choices",
            "day-25/agentic_rag.py and a choice log",
            "Both pushed"
          ]
        ]
      },
      {
        type: "ul",
        items: [
          "Module 5 passes when all five checks (5.1 to 5.5) pass, and each variant is compared with your basic RAG."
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
            "5.1",
            "Choose the right RAG architecture for the job",
            "Match 5 business use cases to a type of RAG, with reasons",
            "day- 21/rag_types.md"
          ],
          [
            "5.2",
            "Search small, answer with full context: parent-child RAG",
            "Build parent-child retrieval; compare with your 4.1 version",
            "day- 22/parent_child.py"
          ],
          [
            "5.3",
            "Ask your data in plain English: RAG over tables and SQL",
            "Answer 10 questions over a CSV loaded into SQLite",
            "day-23/sql_rag.py"
          ],
          [
            "5.4",
            "Graph and multimodal RAG: use links, images and diagrams",
            "Pull entities and links from 10 chunks; answer 3 \"how related\" questions",
            "day-24/graph.md"
          ],
          [
            "5.5",
            "Build an agentic RAG system that decides when to search",
            "Give the model keyword search, vector search and no search; log its choices",
            "day- 25/agentic_rag.py"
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
            "Everything from Modules 1–4",
            "Gemini, your search, your grounded RAG"
          ],
          [
            "sqlite3",
            "A database built into Python, for tables (5.3)"
          ],
          [
            "pydantic",
            "Structured output for extracting facts (5.4), as in 1.4"
          ],
          [
            "Gemini function calling",
            "Letting the model call your search functions (5.5)"
          ]
        ]
      },
      {
        type: "p",
        text: "No new installs: everything is in Python or already installed."
      }
    ]
  },
  {
    slug: "5-1",
    title: "Choose the right RAG architecture for the job",
    duration: "3:30",
    blocks: [
      {
        type: "h",
        text: "Naive, advanced and modular RAG"
      },
      {
        type: "p",
        text: "A widely cited survey of RAG research (Gao et al., 2023) sorts designs into three families. They're a useful map, not rigid boxes."
      },
      {
        type: "table",
        head: [
          "Family",
          "What it is",
          "In this course"
        ],
        rows: [
          [
            "Naive RAG",
            "Index, retrieve, generate. One search method, top-k chunks, one prompt",
            "The 4.1 script with semantic search only"
          ],
          [
            "Advanced RAG",
            "The same pipeline with improvements before retrieval (cleaner chunks, query rewriting) and after it (reranking, grounding checks)",
            "What you built in Modules 2–4: hybrid search, reranker, rewriting, citations"
          ],
          [
            "Modular RAG",
            "Swappable parts arranged for the question: several retrievers, routing between them, searching again when the first try fails",
            "Parent-child (5.2), tables (5.3), graphs (5.4), and agents choosing tools (5.5)"
          ]
        ]
      },
      {
        type: "h",
        text: "Choose from the questions, not the technology"
      },
      {
        type: "p",
        text: "Collect 30 real questions people ask, sort them by shape, then pick the design that fits most of them."
      },
      {
        type: "table",
        head: [
          "If most questions look like…",
          "Start with",
          "Why"
        ],
        rows: [
          [
            "\"What does the policy say about X?\"",
            "Advanced RAG (hybrid + rerank)",
            "The answer is in a passage; find it and cite it"
          ],
          [
            "\"…\" where the answer runs across a long section",
            "Parent-child retrieval (5.2)",
            "Find the precise sentence, answer from its whole section"
          ],
          [
            "\"How many / how much / which is highest?\"",
            "SQL over tables (5.3)",
            "Numbers must be calculated, not read from a passage"
          ],
          [
            "\"How is A connected to B?\" across many documents",
            "Graph RAG (5.4)",
            "The answer is a chain of links, no single passage holds it"
          ],
          [
            "A mix: chat, codes, descriptions, follow- ups",
            "Agentic RAG (5.5)",
            "The model picks the tool for each question"
          ],
          [
            "Answers in charts, photos or scanned pages",
            "Multimodal RAG (5.4)",
            "Text search can't see inside images"
          ]
        ]
      },
      {
        type: "ul",
        items: [
          "Rule for this module: every fancier design is compared with your basic hybrid RAG on the same questions. If it isn't measurably better for your questions, it's just more to maintain."
        ]
      },
      {
        type: "h",
        text: "Worked example: one use case, decided"
      },
      {
        type: "p",
        text: "Use case: Brightline's warehouse team asks \"How many Skylark Pros did we ship to Scotland last month?\" and \"Which products are returned most for 'Arrived damaged'?\" all day. The data is a daily export of orders."
      },
      {
        type: "p",
        text: "Decision: SQL over tables (5.3). Every question is a count, a sum or a ranking over rows. Text search would find rows that mention \"Skylark Pro\", but it can't add them up. Compared with basic RAG: run 10 such questions through both; basic RAG can only answer the ones with a single matching sentence, and there are none."
      }
    ],
    lab: {
      no: "5.1",
      title: "Match five use cases to a type of RAG",
      questions: [
        {
          q: "What does advanced RAG add to naive RAG? Give one example from before retrieval and one from after.",
          a: "Improvements before retrieval (for example cleaner chunks or query rewriting) and after it (for example reranking or grounding checks)."
        },
        {
          q: "Which family does the Module 4 build belong to?",
          a: "Advanced RAG."
        },
        {
          q: "A finance team asks \"What was our average refund per region last quarter?\" Which design fits, and why?",
          a: "SQL over tables: the answer is an average calculated over many rows, not a passage."
        },
        {
          q: "Why compare every fancier design with basic hybrid RAG?",
          a: "Because a fancier design adds cost and maintenance; it's only worth it if it measurably answers your questions better."
        }
      ],
      blocks: [
        {
          type: "p",
          text: "For each use case, choose the type you'd start with, give your reason in one or two sentences, and name one question you'd use to compare it with basic hybrid RAG."
        }
      ],
      worksheet: [
        "1. An HR assistant over 200 policy PDFs. Staff ask in everyday words, such as \"Can I carry over holiday?\" · Type, Reason, and the comparison question",
        "2. Sales managers ask about revenue, targets and pipeline from weekly CRM exports · Type, Reason, and the comparison question",
        "3. A support assistant over 5,000 product manuals, full of model numbers and error codes · Type, Reason, and the comparison question",
        "4. A compliance team asks which suppliers are owned, through other companies, by a company on a sanctions list · Type, Reason, and the comparison question",
        "5. An IT helpdesk bot that gets greetings, how-to questions from manuals, and \"what's the status of my ticket?\" · Type, Reason, and the comparison question"
      ],
      file: "lab-5-1.md",
      review: "day-21/rag_types.md covers all 5 use cases, each with a type and a reason."
    }
  },
  {
    slug: "5-2",
    title: "Search small, answer with full context: parent-child RAG",
    duration: "4:07",
    blocks: [
      {
        type: "h",
        text: "The chunk-size dilemma, solved twice"
      },
      {
        type: "p",
        text: "In 2.4 you met the trade-off: small chunks match precisely but lose context; large chunks keep context but match loosely. Two techniques let you have both."
      },
      {
        type: "h",
        text: "Parent-child retrieval"
      },
      {
        type: "p",
        text: "Split each section (the parent) into small pieces of a sentence or two (the children). Search the children, because they match precisely. Then send the model each matching child's parent, so it reads the whole section around it. Several children from the same parent count once."
      },
      {
        type: "h",
        text: "Contextual retrieval"
      },
      {
        type: "p",
        text: "A child on its own often doesn't say what it's about. \"It renews automatically unless you turn renewal off in your account\": what does? Contextual retrieval adds a short line of context to each piece before it's indexed. Anthropic, who described the technique in 2024, used an LLM to write a sentence of context for each chunk, and reported 49% fewer failed retrievals, and 67% fewer with a reranker added. The simplest version, used here, costs nothing: put the document title and section in front of every child."
      },
      {
        type: "code",
        text: `48 parents split into 67 children

Example child with context: 'Brightline Plus Terms > What it costs: Brightline Plus costs £49 a year, paid in one go. It renews automatically unless you turn renewal off in your account.'`
      },
      {
        type: "h",
        text: "The code"
      },
      {
        type: "p",
        text: "Save as day-22/parent_child.py. It builds two child indexes, one without context and one with it, and compares both with your 4.1 search on the 20 questions from 3.1."
      },
      {
        type: "code",
        text: `"""5.2: search small child chunks, answer from the parent section; with and without context."""
import json
import re
import sys
from pathlib import Path

import numpy as np
from rank_bm25 import BM25Okapi
from sentence_transformers import SentenceTransformer

ROOT = Path(__file__).resolve().parent.parent
sys.path += [str(ROOT / d) for d in ("day-09", "day-11", "day-12", "day-14", "day-16")]
from chunking import by_sentence
from keyword_search import tokenize
from embed import MODEL_NAME, embed
from compare import rrf, rank_of
from rag import CHUNKS, BY_ID, retrieve

QUESTIONS = json.loads((ROOT / "day-11" / "questions.json").read_text(encoding="utf-8"))


def make_children(parents: list[dict], with_context: bool) -> list[dict]:
    """Split each parent into sentence-sized children (up to 160 characters)."""
    children = []
    for p in parents:
        body = re.sub(r"^#?\\s*" + re.escape(p["section"]) + r"\\s*", "", p["text"]).strip() or p["text"]
        for n, piece in enumerate(by_sentence(body, max_chars=160), start=1):
            context = f"{p['title']} > {p['section']}: " if with_context else ""
            children.append({"id": f"{p['id']}#{n}", "parent": p["id"], "text": context + piece})
    return children


class ChildIndex:
    """Hybrid search (BM25 + embeddings, fused with RRF) over children; returns parents."""
    def __init__(self, children: list[dict], model: SentenceTransformer):
        self.children, self.model = children, model
        self.bm25 = BM25Okapi([tokenize(c["text"]) for c in children])
        self.vectors = embed(model, [c["text"] for c in children])

    def search_parents(self, query: str, k: int = 5, pool: int = 30) -> list[str]:
        kw = np.argsort(-self.bm25.get_scores(tokenize(query)))[:pool]
        sem = np.argsort(-(self.vectors @ embed(self.model, [query])[0]))[:pool]
        fused = rrf([[self.children[i]["id"] for i in kw], [self.children[i]["id"] for i in sem]])
        parents = []
        for child_id in fused:  # map each child to its parent, keep the first k distinct parents
            parent = child_id.split("#")[0]
            if parent not in parents:
                parents.append(parent)
            if len(parents) == k:
                break
        return parents


if __name__ == "__main__":
    model = SentenceTransformer(MODEL_NAME)
    bare = ChildIndex(make_children(CHUNKS, with_context=False), model)
    contextual = ChildIndex(make_children(CHUNKS, with_context=True), model)
    print(f"{len(CHUNKS)} parents split into {len(bare.children)} children\\n")
    example = next(c for c in contextual.children if c["text"].endswith("account."))
    print(f"Example child with context: {example['text']!r}\\n")
    rows, totals = [], {"4.1 chunks": [0, 0], "Children, bare": [0, 0], "Children + context": [0, 0]}
    for n, item in enumerate(QUESTIONS, start=1):
        ranks = {"4.1 chunks": rank_of(item["expected"], [c["id"] for c in retrieve(item["q"])]),
                 "Children, bare": rank_of(item["expected"], bare.search_parents(item["q"])),
                 "Children + context": rank_of(item["expected"], contextual.search_parents(item["q"]))}
        for name, r in ranks.items():
            totals[name][0] += r != "–"
            totals[name][1] += r == "1"
        rows.append(f"| {n} | {item['q']} | " + " | ".join(ranks.values()) + " |")
    t = len(QUESTIONS)
    lines = ["| # | Question | 4.1 chunks | Children, bare | Children + context |", "|---|---|---|---|---|", *rows,
             "| | **Found in top 5** | " + " | ".join(f"**{v[0]}/{t}**" for v in totals.values()) + " |",
             "| | **Ranked first** | " + " | ".join(f"**{v[1]}/{t}**" for v in totals.values()) + " |"]
    out = "\\n".join(lines)
    (Path(__file__).parent / "comparison.md").write_text(out + "\\n", encoding="utf-8")
    print(out)`
      },
      {
        type: "h",
        text: "Worked example: does it help Brightline?"
      },
      {
        type: "table",
        head: [
          "#",
          "Question",
          "4.1 chunks",
          "Children, bare",
          "Children + context"
        ],
        rows: [
          [
            "1",
            "What is BL-DR-0207?",
            "1",
            "–",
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
            "1",
            "5",
            "1"
          ],
          [
            "4",
            "Price of SKU BL-SH-0221",
            "1",
            "–",
            "2"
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
            "1",
            "1",
            "2"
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
            "1",
            "1",
            "2"
          ],
          [
            "9",
            "How long until the money reaches my bank after I send something back?",
            "2",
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
            "1",
            "4",
            "1"
          ],
          [
            "12",
            "Can I pay in instalments?",
            "1",
            "1",
            "1"
          ],
          [
            "13",
            "The flying camera keeps sliding sideways",
            "5",
            "5",
            "–"
          ],
          [
            "14",
            "How long is the warranty on laptops?",
            "1",
            "1",
            "1"
          ],
          [
            "15",
            "Can I return opened software?",
            "1",
            "1",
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
            "2",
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
            "5",
            "–",
            "2"
          ],
          [
            "",
            "Found in top 5",
            "20/20",
            "17/20",
            "19/20"
          ],
          [
            "",
            "Ranked first",
            "17/20",
            "13/20",
            "15/20"
          ]
        ]
      },
      {
        type: "ul",
        items: [
          "Bare children lose what makes them findable. The product code lives in the section heading (\"Skylark Mini drone (SKU BL-DR-0207)\"), not in the sentence. Without it, questions 1 and 4 failed, and 17 of 20 were found.",
          "Adding title and section brought them back: 19 of 20 found. That's contextual retrieval working, for free.",
          "Neither beat the 4.1 search (20 of 20, 17 first). Brightline's sections are already short, about 40 tokens on average, so there was little context to lose. The 4.1 search also has the reranker, which the child indexes don't.",
          "Verdict: not worth it for Brightline. Parent-child pays off when sections are long, such as contracts, manuals or reports, and questions target one sentence inside them. Keep the free context prefix in mind for any index."
        ]
      }
    ],
    lab: {
      no: "5.2",
      title: "Build parent-child retrieval and compare",
      questions: [
        {
          q: "In parent-child retrieval, what do you search, and what do you send to the model?",
          a: "Search the small children; send the model their parent sections."
        },
        {
          q: "Why did bare children fail on product-code questions?",
          a: "The product code was in the section heading, not in the child sentences, so the children didn't contain it."
        },
        {
          q: "What is the simplest, free form of contextual retrieval?",
          a: "Putting the document title and section in front of every piece before indexing."
        },
        {
          q: "Why didn't parent-child help Brightline, and where would it help?",
          a: "Brightline's sections are already short, so little context was lost, and the 4.1 search also has a reranker. It helps when sections are long and questions target one sentence inside them."
        }
      ],
      blocks: [
        {
          type: "ol",
          start: 1,
          items: [
            "Create day-22/parent_child.py and run it. It writes day-22/comparison.md for your 20 questions.",
            "Pick 10 questions. Answer them with your 4.1 RAG and with parent-child retrieval (use the parents it returns as the sources in generate ). Add both answers to the comparison.",
            "Write a three-sentence verdict: keep, drop, or keep only the context prefix, and why."
          ]
        }
      ],
      worksheet: [
        "Found in top 5 · 4.1 chunks, Children, bare, Children + context",
        "Ranked first · 4.1 chunks, Children, bare, Children + context",
        "Better answers (of 10) · 4.1 chunks, Children, bare, Children + context"
      ],
      file: "lab-5-2.md",
      review: "day-22/parent_child.py and a comparison with your 4.1 version (comparison.md) are ready."
    }
  },
  {
    slug: "5-3",
    title: "Ask your data in plain English: RAG over tables and SQL",
    duration: "4:43",
    blocks: [
      {
        type: "h",
        text: "Why text search can't do sums"
      },
      {
        type: "p",
        text: "\"What was total revenue in January 2026?\" has no passage that contains its answer. The answer must be calculated from hundreds of rows. Here's what Brightline's text search returned for that question:"
      },
      {
        type: "code",
        text: `What was total revenue in January 2026?
   D03-p1-c1 Brightline Warranty Guide
   D01-p1-c1    D06-p1-c1 Brightline Plus Membership Terms
   D08-p1-c1 Skylark Safe Flying Guide
   D01-p1-c2 1. Return windows`
      },
      {
        type: "p",
        text: "Nothing useful, because the answer isn't written anywhere. And even if you pasted all 240 rows into the prompt, a language model adding up 240 numbers token by token is unreliable. Databases are built for this."
      },
      {
        type: "h",
        text: "Text-to-SQL: the model writes the query, the database does the maths"
      },
      {
        type: "ol",
        start: 1,
        items: [
          "Load the CSV into SQLite once, with real column types.",
          "Write SQL: send the model the table's schema, with a comment on each column, plus the question. It returns one SELECT query.",
          "Run the query, safely (below).",
          "Answer: send the question, the SQL and the result rows back to the model to phrase one sentence. Show the SQL too, so anyone can check it."
        ]
      },
      {
        type: "p",
        text: "The column comments matter more than they look. \" returned is 'yes' or 'no'\" and \"revenue = quantity × unit_price\" stop the most common mistakes before they happen."
      },
      {
        type: "h",
        text: "Running model-written SQL safely"
      },
      {
        type: "p",
        text: "Never run SQL from a model on a connection that can change data. The code uses two locks: a read-only connection, and an authorizer that refuses anything except reading. It also refuses more than one statement. Here are three dangerous queries, tested against it:"
      },
      {
        type: "code",
        text: `Refused: 'DELETE FROM orders' -> DatabaseError: not authorized
Refused: 'SELECT 1; DROP TABLE orders' -> ValueError: Only one statement is allowed
Refused: 'UPDATE orders SET unit_price = 0' -> DatabaseError: not authorized`
      },
      {
        type: "h",
        text: "Wrong but runs: the real risk"
      },
      {
        type: "p",
        text: "The bigger danger isn't malicious SQL; it's plausible SQL with a small mistake. Ask for the share of drone orders returned, and a query that checks returned = 'Yes' (capital Y) runs without error and returns 0.0%. The correct query, with 'yes', returns 15.0%. Nothing crashes, and the answer is confidently wrong. Defences: column comments with exact values, showing the SQL with every answer, and testing 10 questions whose answers you've checked by hand."
      },
      {
        type: "h",
        text: "The code"
      },
      {
        type: "p",
        text: "Save as day-23/sql_rag.py, and put your CSV in data/tables/."
      },
      {
        type: "code",
        text: `"""5.3: answer questions about numbers by writing SQL over a CSV loaded into SQLite."""
import csv
import re
import sqlite3
import sys
from pathlib import Path

from google.genai import types

ROOT = Path(__file__).resolve().parent.parent
sys.path.append(str(ROOT / "day-16"))
from rag import MODEL, client

CSV_PATH = ROOT / "data" / "tables" / "orders.csv"
DB_PATH = ROOT / "data" / "brightline.db"

SCHEMA = """CREATE TABLE orders (
  order_id TEXT PRIMARY KEY,   -- e.g. BO-10001
  order_date TEXT,             -- YYYY-MM-DD, Jan to Mar 2026
  sku TEXT, product TEXT,
  category TEXT,               -- Headphones, Laptops, Drones, Smart home
  quantity INTEGER, unit_price REAL,   -- GBP; revenue = quantity * unit_price
  region TEXT,                 -- London, North, Midlands, Scotland, Wales, South
  returned TEXT,               -- 'yes' or 'no'
  return_reason TEXT           -- empty if not returned
);"""

WRITE_SQL = """You write SQLite queries for Brightline's orders table.
{schema}
Write ONE SELECT query that answers the question. Return only the SQL, no explanation.
Question: {question}"""

ANSWER = """Answer the question in one sentence using only the query result.
Question: {question}
SQL: {sql}
Result rows: {rows}"""


def load_csv() -> None:
    """Rebuild the database from the CSV, with real column types."""
    DB_PATH.unlink(missing_ok=True)
    with sqlite3.connect(DB_PATH) as db, CSV_PATH.open(encoding="utf-8") as f:
        db.execute(SCHEMA)
        rows = [(r["order_id"], r["order_date"], r["sku"], r["product"], r["category"],
                 int(r["quantity"]), float(r["unit_price"]), r["region"], r["returned"], r["return_reason"])
                for r in csv.DictReader(f)]
        db.executemany("INSERT INTO orders VALUES (?,?,?,?,?,?,?,?,?,?)", rows)


def only_reads(action, *args):
    """SQLite authorizer: allow reading and functions; refuse anything that changes data."""
    allowed = {sqlite3.SQLITE_SELECT, sqlite3.SQLITE_READ, sqlite3.SQLITE_FUNCTION}
    return sqlite3.SQLITE_OK if action in allowed else sqlite3.SQLITE_DENY


def run_sql(sql: str, max_rows: int = 50) -> list[tuple]:
    sql = re.sub(r"^\`\`\`(sql)?|\`\`\`$", "", sql.strip(), flags=re.M).strip().rstrip(";")
    if ";" in sql:
        raise ValueError("Only one statement is allowed")
    db = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)  # read-only connection
    db.set_authorizer(only_reads)                               # and a second lock
    try:
        return db.execute(sql).fetchmany(max_rows)
    finally:
        db.close()


def ask(question: str) -> tuple[str, list[tuple], str]:
    sql = client.models.generate_content(
        model=MODEL, contents=WRITE_SQL.format(schema=SCHEMA, question=question),
        config=types.GenerateContentConfig(temperature=0)).text.strip()
    rows = run_sql(sql)
    answer = client.models.generate_content(
        model=MODEL, contents=ANSWER.format(question=question, sql=sql, rows=rows),
        config=types.GenerateContentConfig(temperature=0)).text.strip()
    return sql, rows, answer


if __name__ == "__main__":
    load_csv()
    questions = ["How many orders were placed in February 2026?",
                 "What was total revenue in January 2026?",
                 "Which product sold the most units?",
                 "What is the average order value for laptops?",
                 "Which region had the highest revenue?",
                 "What share of drone orders were returned?",
                 "What is the most common return reason?",
                 "How many Aero 5 Pro headphones were sold in March 2026?",
                 "Which month had the most orders?",
                 "What are the three best-selling products by revenue?"]
    lines = ["# Ten answers from the orders table", ""]
    for q in questions:
        sql, rows, answer = ask(q)
        lines += [f"## {q}", "", "\`\`\`sql", sql, "\`\`\`", f"Result: {rows}", "", answer, ""]
    out = "\\n".join(lines)
    (Path(__file__).parent / "answers.md").write_text(out, encoding="utf-8")
    print(out)`
      },
      {
        type: "h",
        text: "Worked example: ten questions over 240 orders"
      },
      {
        type: "code",
        text: `$ python day-23/sql_rag.py
# Ten answers from the orders table

## How many orders were placed in February 2026?

\`\`\`sql
SELECT COUNT(*) FROM orders WHERE order_date BETWEEN '2026-02-01' AND '2026-02-28'
\`\`\`
Result: [(70,)]

70 orders were placed in February 2026.

## What was total revenue in January 2026?

\`\`\`sql
SELECT ROUND(SUM(quantity * unit_price), 2) FROM orders WHERE order_date LIKE '2026-01-%'
\`\`\`
Result: [(34159.06,)]

Total revenue in January 2026 was £34,159.06.
## Which product sold the most units?

\`\`\`sql
SELECT product, SUM(quantity) AS units FROM orders GROUP BY product ORDER BY units DESC LIMIT 1
\`\`\`
Result: [('Aero 5 wireless headphones', 102)]

The Aero 5 wireless headphones sold the most units: 102.

## What is the average order value for laptops?

\`\`\`sql
SELECT ROUND(AVG(quantity * unit_price), 2) FROM orders WHERE category = 'Laptops'
\`\`\`
Result: [(1002.85,)]

The average laptop order was worth £1,002.85.

## Which region had the highest revenue?

\`\`\`sql
SELECT region, ROUND(SUM(quantity * unit_price), 2) AS revenue FROM orders GROUP BY region ORDER BY revenue DESC LIMIT 1
\`\`\`
Result: [('London', 18824.62)]

London had the highest revenue, at £18,824.62.

## What share of drone orders were returned?

\`\`\`sql
SELECT ROUND(100.0 * SUM(returned = 'yes') / COUNT(*), 1) AS pct_returned, COUNT(*) AS drone_orders FROM orders WHERE category = 'Drones'
\`\`\`
Result: [(15.0, 20)]

15.0% of the 20 drone orders were returned.

## What is the most common return reason?

\`\`\`sql
SELECT return_reason, COUNT(*) AS n FROM orders WHERE returned = 'yes' GROUP BY return_reason ORDER BY n DESC LIMIT 1
\`\`\`
Result: [('Changed mind', 7)]

The most common return reason was "Changed mind" (7 returns).

## How many Aero 5 Pro headphones were sold in March 2026?

\`\`\`sql
SELECT SUM(quantity) FROM orders WHERE sku = 'BL-HP-0043' AND order_date LIKE '2026-03-%'
\`\`\`
Result: [(12,)]

12 Aero 5 Pro headphones were sold in March 2026.

## Which month had the most orders?

\`\`\`sql
SELECT substr(order_date, 1, 7) AS month, COUNT(*) AS n FROM orders GROUP BY month ORDER BY n DESC LIMIT 1
\`\`\`
Result: [('2026-01', 89)]

2026-01 had the most orders: 89.

## What are the three best-selling products by revenue?

\`\`\`sql
SELECT product, ROUND(SUM(quantity * unit_price), 2) AS revenue FROM orders GROUP BY product ORDER BY revenue DESC LIMIT 3
\`\`\`
Result: [('Nimbus 14 laptop', 26970.0), ('Aero 5 wireless headphones', 15298.98), ('Nimbus 16 laptop', 12141.0)]

By revenue, the top three were Nimbus 14 laptop (£26,970.00); Aero 5 wireless headphones (£15,298.98); Nimbus 16 laptop (£12,141.00).`
      },
      {
        type: "callout",
        text: "SQL and answer wording are illustrative (stand-in model); every result row came from running that SQL on the real table."
      }
    ],
    lab: {
      no: "5.3",
      title: "Ten questions over a CSV",
      questions: [
        {
          q: "Why can't text search answer \"total revenue in January\"?",
          a: "No passage contains the total; it must be calculated from many rows."
        },
        {
          q: "Name the two locks that stop model-written SQL from changing data.",
          a: "A read-only connection, and an authorizer that allows only reading. (A single-statement check adds a third.)"
        },
        {
          q: "Why is \"wrong but runs\" a bigger risk than malicious SQL?",
          a: "It produces a confident wrong answer with no error, so nobody notices."
        },
        {
          q: "Why show the SQL alongside every answer?",
          a: "So anyone can check how the number was calculated, and spot mistakes such as a wrong filter."
        }
      ],
      blocks: [
        {
          type: "ol",
          start: 1,
          items: [
            "Choose a public, non-confidential CSV related to your documents (or use Brightline's orders.csv ). Put it in data/tables/.",
            "Rewrite SCHEMA for your columns, with a comment on each giving units and exact values.",
            "Write 10 questions: counts, sums, averages, rankings and a percentage. Work out three answers yourself first, with a spreadsheet.",
            "Run python day-23/sql_rag.py. Compare the three answers you checked."
          ]
        }
      ],
      worksheet: [
        "Question 1 · Hand calculation, SQL RAG answer and any discrepancy",
        "Question 2 · Hand calculation, SQL RAG answer and any discrepancy",
        "Question 3 · Hand calculation, SQL RAG answer and any discrepancy"
      ],
      file: "lab-5-3.md",
      review: "day-23/sql_rag.py and its 10 answers (answers.md) are ready."
    }
  },
  {
    slug: "5-4",
    title: "Graph and multimodal RAG: use links, images and diagrams",
    duration: "5:59",
    blocks: [
      {
        type: "h",
        text: "When the answer is a chain"
      },
      {
        type: "p",
        text: "\"How is the Skylark Mini related to error E-17?\" No single passage says. The catalogue says the Skylark Mini is a Skylark drone; the troubleshooting guide says E-17 appears on Skylark drones. The answer is the chain between them. Chunk search finds each link separately, if you're lucky; a graph is built to follow them."
      },
      {
        type: "h",
        text: "From text to a graph"
      },
      {
        type: "ol",
        start: 1,
        items: [
          "Extract facts from each chunk as triples: (subject, relation, object), such as (Skylark Mini, is a, Skylark drone). An LLM with structured output (1.4) does this; each triple keeps its source chunk.",
          "Build the graph: entities are nodes, triples are links.",
          "Find the path between the two things the question names, with breadth-first search: the shortest chain of links.",
          "Explain the path with the LLM, citing each link's source chunk."
        ]
      },
      {
        type: "p",
        text: "Microsoft's GraphRAG (Edge et al., 2024) takes this much further: it groups the graph into communities and summarises each one, to answer \"big picture\" questions about a whole collection."
      },
      {
        type: "h",
        text: "The code"
      },
      {
        type: "p",
        text: "Save as day-24/graph.py. It extracts triples from 10 chunks, builds the graph, and answers three \"how related\" questions."
      },
      {
        type: "code",
        text: `"""5.4: pull entities and links from 10 chunks, then answer "how are these related" questions."""
import json
import sys
from collections import deque
from pathlib import Path

from google.genai import types
from pydantic import BaseModel

ROOT = Path(__file__).resolve().parent.parent
sys.path.append(str(ROOT / "day-16"))
from rag import BY_ID, MODEL, client

CHUNK_IDS = ["D04-p1-c6", "D04-p1-c7", "D05-p1-c4", "D05-p1-c5", "D08-p1-c2",
             "D01-p1-c4", "D01-p2-c5", "D03-p1-c3", "D06-p1-c3", "D01-p2-c7"]


class Triple(BaseModel):
    subject: str
    relation: str
    object: str


class Triples(BaseModel):
    triples: list[Triple]


EXTRACT = """Extract the facts in this text as (subject, relation, object) triples.
Use short, consistent names: "Skylark drone" for any Skylark drone, "Brightline Plus" for the membership.
Chunk id: {id}
Text: {text}"""

EXPLAIN = """Explain how "{a}" and "{b}" are related, using only these facts.
Cite the chunk id after each fact, like [D04-p1-c6]. If no facts are given, reply: No link found.
Facts:
{facts}"""


def extract(chunk: dict) -> list[dict]:
    response = client.models.generate_content(
        model=MODEL, contents=EXTRACT.format(id=chunk["id"], text=chunk["text"]),
        config=types.GenerateContentConfig(temperature=0, response_mime_type="application/json",
                                           response_schema=Triples))
    triples = Triples.model_validate_json(response.text).triples
    return [{**t.model_dump(), "source": chunk["id"]} for t in triples]


def build_graph(edges: list[dict]) -> dict[str, list[dict]]:
    graph: dict[str, list[dict]] = {}
    for e in edges:  # store each link in both directions, so paths can go either way
        graph.setdefault(e["subject"], []).append({"to": e["object"], **e})
        graph.setdefault(e["object"], []).append({"to": e["subject"], **e})
    return graph


def find_path(graph: dict, a: str, b: str, max_hops: int = 4) -> list[dict]:
    """Breadth-first search: the shortest chain of links from a to b."""
    queue, seen = deque([(a, [])]), {a}
    while queue:
        node, path = queue.popleft()
        if node == b:
            return path
        if len(path) < max_hops:
            for edge in graph.get(node, []):
                if edge["to"] not in seen:
                    seen.add(edge["to"])
                    queue.append((edge["to"], path + [edge]))
    return []


def explain(a: str, b: str, path: list[dict]) -> str:
    facts = "\\n".join(f"- {e['subject']} | {e['relation']} | {e['object']} [{e['source']}]" for e in path)
    response = client.models.generate_content(
        model=MODEL, contents=EXPLAIN.format(a=a, b=b, facts=facts or "(none)"),
        config=types.GenerateContentConfig(temperature=0))
    return response.text.strip()


if __name__ == "__main__":
    edges = [t for cid in CHUNK_IDS for t in extract(BY_ID[cid])]
    graph = build_graph(edges)
    lines = ["# Graph from 10 chunks", "", f"{len(edges)} links between {len(graph)} entities.", "",
             "| Entity | Links | Linked to |", "|---|---|---|"]
    for entity in sorted(graph, key=lambda n: -len(graph[n])):
        lines.append(f"| {entity} | {len(graph[entity])} | {', '.join(sorted({e['to'] for e in graph[entity]}))} |")
    for a, b in [("Skylark Mini", "Error E-17"), ("Brightline Plus", "return postage"), ("Skylark Pro", "wind above 38 km/h")]:
        path = find_path(graph, a, b)
        lines += ["", f"## How are {a} and {b} related?", "",
                  "Path: " + (" → ".join([a] + [e["to"] for e in path]) if path else "none"), "", explain(a, b, path)]
    out = "\\n".join(lines)
    (Path(__file__).parent / "graph.md").write_text(out + "\\n", encoding="utf-8")
    print(out)`
      },
      {
        type: "h",
        text: "Worked example: Brightline's drone and membership facts"
      },
      {
        type: "code",
        text: `$ python day-24/graph.py
# Graph from 10 chunks

24 links between 28 entities.

| Entity | Links | Linked to |
|---|---|---|
| Skylark drone | 8 | 12 months, Error E-17, Skylark Mini, Skylark Pro, compass recalibration, opened Skylark drone, rain, wind above 38 km/h |
| Brightline Plus | 4 | 45-day return window, free next-day delivery, free return postage, return postage |
| Skylark Mini | 3 | BL-DR-0207, Skylark drone, £349 |
| Skylark Pro | 3 | BL-DR-0310, Skylark drone, £899 |
| Error E-17 | 3 | Skylark drone, blocked gimbal, gimbal cover |
| wind above 38 km/h | 2 | Skylark drone, drift |
| opened Skylark drone | 2 | 15% restocking fee, Skylark drone |
| faulty item | 2 | 12 months of delivery, manufacturer warranty |
| return postage | 2 | Brightline Plus, £4.95 |
| BL-DR-0207 | 1 | Skylark Mini |
| £349 | 1 | Skylark Mini |
| BL-DR-0310 | 1 | Skylark Pro |
| £899 | 1 | Skylark Pro |
| compass recalibration | 1 | Skylark drone |
| drift | 1 | wind above 38 km/h |
| blocked gimbal | 1 | Error E-17 |
| gimbal cover | 1 | Error E-17 |
| rain | 1 | Skylark drone |
| 15% restocking fee | 1 | opened Skylark drone |
| 12 months of delivery | 1 | faulty item |
| manufacturer warranty | 1 | faulty item |
| 12 months | 1 | Skylark drone |
| laptop | 1 | 24 months |
| 24 months | 1 | laptop |
| free return postage | 1 | Brightline Plus |
| 45-day return window | 1 | Brightline Plus |
| free next-day delivery | 1 | Brightline Plus |
| £4.95 | 1 | return postage |

## How are Skylark Mini and Error E-17 related?

Path: Skylark Mini → Skylark drone → Error E-17

Skylark Mini is a Skylark drone [D04-p1-c6]. Error E-17 appears on Skylark drone [D05-p1-c5].

## How are Brightline Plus and return postage related?

Path: Brightline Plus → return postage

Return postage is free for Brightline Plus [D01-p2-c7].

## How are Skylark Pro and wind above 38 km/h related?

Path: Skylark Pro → Skylark drone → wind above 38 km/h
Skylark Pro is a Skylark drone [D04-p1-c7]. Skylark drone should not fly in wind above 38 km/h [D08-p1-c2].`
      },
      {
        type: "callout",
        text: "The extracted triples are illustrative (stand-in model); the graph, the paths and the entity table were built by running the code on them."
      },
      {
        type: "ul",
        items: [
          "It works for chains. Skylark Mini → Skylark drone → Error E-17 is exactly the link no single chunk states.",
          "Names must match. \"return postage\" and \"free return postage\" became two separate nodes, and \"12 months\" is a node shared by unrelated facts. Graph quality depends on entity resolution: merging different names for the same thing. That's why the extraction prompt asks for consistent names.",
          "Islands appear. \"faulty item\" isn't linked to \"Skylark drone\", so the graph can't connect drone faults to the 12- month refund rule, though a person would.",
          "It's expensive. One LLM call per chunk to build, and again whenever documents change. For 48 chunks that's trivial; for 500,000 it's a project."
        ]
      },
      {
        type: "h",
        text: "Case study: LinkedIn's customer-service graph"
      },
      {
        type: "p",
        text: "Researchers at LinkedIn built a knowledge graph from past customer-service tickets. Each ticket was parsed into a tree of its parts, and related tickets were linked to one another. New questions were answered by retrieving connected sub-graphs, not loose text chunks. In their SIGIR 2024 paper, the authors report a 77.6% improvement in retrieval ranking (mean reciprocal rank) over a text-chunk baseline. After about six months of use by LinkedIn's support team, they report a 28.6% drop in the median time to resolve an issue."
      },
      {
        type: "p",
        text: "Why it worked there: tickets have natural structure and natural links (the same product, the same error, the same fix), and questions often needed facts spread across several tickets. The lesson for you: graphs pay off when your content is about connected things, and when the links are what people ask about."
      },
      {
        type: "h",
        text: "Multimodal RAG: tables and images inside documents"
      },
      {
        type: "table",
        head: [
          "Content",
          "Options",
          "Worth it when"
        ],
        rows: [
          [
            "Tables in PDFs",
            "Extract them as tables (for example with pdfplumber ), then index each row as text (2.2) or load them into SQL (5.3)",
            "Key facts live in tables: prices, specs, rates"
          ],
          [
            "Charts and diagrams",
            "Ask a vision-capable model, such as Gemini, to describe each image in words, and index the description with a link to the image",
            "Answers are in charts or wiring diagrams"
          ],
          [
            "Scanned pages",
            "OCR (2.2), or send the page image to a vision model",
            "Important documents exist only as scans"
          ],
          [
            "Photos people send",
            "Image-and-text embeddings (such as CLIP-style models) put pictures and words in one vector space",
            "People search by picture (\"which part is this?\")"
          ]
        ]
      },
      {
        type: "p",
        text: "The confidential-data rule applies to images too: sending a page image to a cloud model sends everything on it."
      }
    ],
    lab: {
      no: "5.4",
      title: "Entities and links from 10 chunks",
      questions: [
        {
          q: "What is a triple? Give an example from Brightline.",
          a: "A (subject, relation, object) fact, such as (Skylark Mini, is a, Skylark drone)."
        },
        {
          q: "Why did \"return postage\" and \"free return postage\" cause a problem?",
          a: "They're the same thing under two names, so they became two nodes, and links to one didn't connect to the other."
        },
        {
          q: "When does graph RAG pay off, judging by the LinkedIn case?",
          a: "When content is about connected things, and people ask about the links between them."
        },
        {
          q: "Name two ways to make the content of a chart searchable.",
          a: "Describe it in words with a vision-capable model and index the description, or use image-and-text embeddings."
        }
      ],
      blocks: [
        {
          type: "ol",
          start: 1,
          items: [
            "Choose 10 related chunks from your knowledge base, about connected things (products and faults, people and teams, policies and exceptions). Put their ids in CHUNK_IDS.",
            "Change the naming hints in EXTRACT to fit your subject. Run python day-24/graph.py.",
            "Read the entity table. Find one pair of nodes that should be one entity, and one island.",
            "Write three \"how are these related\" questions of your own and run them. Push graph.md with your notes."
          ]
        }
      ],
      worksheet: [
        "Which two nodes should be merged? Which entity is isolated?",
        "Question 1 · Path, verdict and whether basic RAG could answer it",
        "Question 2 · Path, verdict and whether basic RAG could answer it",
        "Question 3 · Path, verdict and whether basic RAG could answer it"
      ],
      file: "lab-5-4.md",
      review: "day-24/graph.md has the entity table and 3 answers."
    }
  },
  {
    slug: "5-5",
    title: "Build an agentic RAG system that decides when to search",
    duration: "4:21",
    blocks: [
      {
        type: "h",
        text: "Let the model decide how to search"
      },
      {
        type: "p",
        text: "Until now, your code decided: every question gets the same search. In agentic RAG, the model decides:"
      },
      {
        type: "ul",
        items: [
          "whether to search at all (not for \"thanks!\" or \"what's 15% of £349?\")",
          "which tool to use (keyword search for codes, vector search for descriptions)",
          "when to search again (when the first results don't answer, or the question has two parts)"
        ]
      },
      {
        type: "p",
        text: "This loop of reasoning, acting with a tool, reading the result and deciding again is the ReAct pattern (Yao et al., 2022). Self-RAG (Asai et al., 2023) trained models to decide when retrieval is needed and to critique what they find."
      },
      {
        type: "h",
        text: "How function calling works"
      },
      {
        type: "p",
        text: "You give Gemini your Python functions as tools. The library reads each function's name, docstring and arguments, and describes them to the model. When the model wants a tool, it returns a request (\"call keyword_search with 'E- 17'\"); the library runs your function and sends the result back; the model continues. maximum_remote_calls caps how many rounds one question may take, so a confused model can't loop forever."
      },
      {
        type: "p",
        text: "The docstrings are the instructions. \"Search … for exact words: product codes, error codes, names, prices\" is what the model reads when choosing. Vague docstrings mean random choices."
      },
      {
        type: "h",
        text: "The code"
      },
      {
        type: "p",
        text: "Save as day-25/agentic_rag.py. Each tool logs every call, so you can see what the model chose."
      },
      {
        type: "code",
        text: `"""5.5: let the model choose: keyword search, vector search, or no search, and log its choices."""
import sys
from pathlib import Path

from google.genai import types

ROOT = Path(__file__).resolve().parent.parent
sys.path.append(str(ROOT / "day-16"))
from rag import MODEL, SEARCH, client

LOG: list[dict] = []
CURRENT = {"question": ""}


def _format(ids: list[str]) -> str:
    by_id = SEARCH.hybrid.by_id
    return "\\n\\n".join(f"[{i}] {by_id[i]['title']} / {by_id[i]['section']}\\n{by_id[i]['text']}" for i in ids)


def keyword_search(query: str) -> str:
    """Search Brightline's documents for exact words: product codes (SKUs), error codes, names, prices.

    Args:
        query: the exact words or codes to look for.
    """
    ids = [c["id"] for c, _ in SEARCH.hybrid.keyword.search(query, k=3)]
    LOG.append({"question": CURRENT["question"], "tool": "keyword_search", "query": query, "results": ids})
    return _format(ids)


def vector_search(query: str) -> str:
    """Search Brightline's documents by meaning: problems and questions described in everyday words.

    Args:
        query: the question or problem, in plain words.
    """
    ids = [c["id"] for c, _ in SEARCH.hybrid.semantic.search(query, k=3)]
    LOG.append({"question": CURRENT["question"], "tool": "vector_search", "query": query, "results": ids})
    return _format(ids)


AGENT_SYSTEM = """You are Brightline's help assistant. You have two search tools.
- Use keyword_search for codes, SKUs, error numbers, product names and prices.
- Use vector_search for problems described in everyday words.
- Don't search for greetings, thanks, or arithmetic you can do yourself.
- If the first results don't answer the question, search again with different words or the other tool.
- Answer only from search results, and cite the chunk id in square brackets, like [D04-p1-c6].
- If two searches find nothing relevant, reply exactly: Not in the documents."""


def agent_answer(question: str) -> str:
    CURRENT["question"] = question
    response = client.models.generate_content(
        model=MODEL, contents=question,
        config=types.GenerateContentConfig(
            system_instruction=AGENT_SYSTEM, temperature=0,
            tools=[keyword_search, vector_search],  # the SDK calls these Python functions for the model

automatic_function_calling=types.AutomaticFunctionCallingConfig(maximum_remote_calls=4),
        ))
    if not any(entry["question"] == question for entry in LOG):
        LOG.append({"question": question, "tool": "none", "query": "", "results": []})
    return response.text.strip()


if __name__ == "__main__":
    questions = ["What does error E-17 mean?",
                 "My laptop is completely dead and won't switch on",
                 "What is 15% of £349?",
                 "Hi, thanks for your help earlier!",
                 "What is BL-SH-0221?",
                 "Can I get my money back if I quit Plus straight away?",
                 "How much is the Skylark Pro, and what warranty does it have?",
                 "Do you offer student discounts?",
                 "Is it safe to fly my drone in strong wind?",
                 "Which is cheaper, the Nimbus 14 or the Skylark Pro?"]
    answers = [(q, agent_answer(q)) for q in questions]
    lines = ["# Agentic RAG: choice log", "", "| # | Question | Tool | Query | Top result |", "|---|---|---|---|---|"]
    for n, q in enumerate(questions, start=1):
        for entry in (e for e in LOG if e["question"] == q):
            top = entry["results"][0] if entry["results"] else "–"
            lines.append(f"| {n} | {q} | {entry['tool']} | {entry['query']} | {top} |")
    lines += ["", "## Answers", ""] + [f"{n}. **{q}** {a}" for n, (q, a) in enumerate(answers, start=1)]
    out = "\\n".join(lines)
    (Path(__file__).parent / "choice_log.md").write_text(out + "\\n", encoding="utf-8")
    print(out)`
      },
      {
        type: "h",
        text: "Worked example: ten questions, and the choices"
      },
      {
        type: "table",
        head: [
          "#",
          "Question",
          "Tool",
          "Query",
          "Top result"
        ],
        rows: [
          [
            "1",
            "What does error E-17 mean?",
            "keyword_search",
            "E-17",
            "D05-p1- c5"
          ],
          [
            "2",
            "My laptop is completely dead and won't switch on",
            "vector_search",
            "laptop won't switch on",
            "D05-p1- c3"
          ],
          [
            "3",
            "What is 15% of £349?",
            "none",
            "",
            "–"
          ],
          [
            "4",
            "Hi, thanks for your help earlier!",
            "none",
            "",
            "–"
          ],
          [
            "5",
            "What is BL-SH-0221?",
            "keyword_search",
            "BL-SH-0221",
            "D04-p1- c9"
          ],
          [
            "6",
            "Can I get my money back if I quit Plus straight away?",
            "vector_search",
            "cancel Brightline Plus membership refund",
            "D06-p1- c4"
          ],
          [
            "7",
            "How much is the Skylark Pro, and what warranty does it have?",
            "keyword_search",
            "Skylark Pro price",
            "D04-p1- c7"
          ],
          [
            "7",
            "How much is the Skylark Pro, and what warranty does it have?",
            "keyword_search",
            "drone warranty months",
            "D03-p1- c3"
          ],
          [
            "8",
            "Do you offer student discounts?",
            "vector_search",
            "student discount",
            "D04-p1- c5"
          ],
          [
            "8",
            "Do you offer student discounts?",
            "keyword_search",
            "student discount",
            "D06-p1- c1"
          ],
          [
            "9",
            "Is it safe to fly my drone in strong wind?",
            "vector_search",
            "flying a drone in strong wind",
            "D08-p1- c3"
          ],
          [
            "10",
            "Which is cheaper, the Nimbus 14 or the Skylark Pro?",
            "keyword_search",
            "Nimbus 14",
            "D04-p1- c4"
          ],
          [
            "10",
            "Which is cheaper, the Nimbus 14 or the Skylark Pro?",
            "keyword_search",
            "Skylark Pro",
            "D04-p1- c7"
          ]
        ]
      },
      {
        type: "h3",
        text: "The ten answers"
      },
      {
        type: "ol",
        start: 1,
        items: [
          "What does error E-17 mean? E-17 means the gimbal is blocked: remove the gimbal cover before switching the drone on [D05-p1-c5].",
          "My laptop is completely dead and won't switch on Plug in the charger and wait 15 minutes, then hold the power button for 10 seconds; if the screen stays black, try an external monitor [D05-p1-c3].",
          "What is 15% of £349? 15% of £349 is £52.35.",
          "Hi, thanks for your help earlier! You're welcome! Ask me anything about Brightline's products, orders or policies.",
          "What is BL-SH-0221? BL-SH-0221 is the Glow smart bulb, pack of 4: colour-changing E27 LED bulbs, priced at £39.99 [D04-p1-c9].",
          "Can I get my money back if I quit Plus straight away? Yes, if you cancel within 14 days of joining and haven't used a Plus benefit, you get a full refund [D06-p1-c4].",
          "How much is the Skylark Pro, and what warranty does it have? The Skylark Pro costs £899 [D04-p1-c7]. Drones carry a 12-month manufacturer warranty [D03-p1-c3].",
          "Do you offer student discounts? Not in the documents.",
          "Is it safe to fly my drone in strong wind? Avoid it: wind above 38 km/h makes Skylark drones drift and lose their position [D05-p1-c4].",
          "Which is cheaper, the Nimbus 14 or the Skylark Pro? Neither: both cost £899 [D04-p1-c4][D04-p1-c7]."
        ]
      },
      {
        type: "callout",
        text: "Tool choices and answer wording are illustrative (stand-in model); every search query was run, and the top results are real. Each answer cites only chunks its own searches returned. We checked."
      },
      {
        type: "ul",
        items: [
          "Codes went to keyword search, descriptions to vector search, as the docstrings asked.",
          "Two questions needed no search (3 and 4), saving time and tokens.",
          "Two-part questions searched twice (7 and 10). In 10, two keyword searches found that both products cost £899, which one search couldn't show.",
          "\"Student discounts\" tried both tools, found nothing relevant, and answered \"Not in the documents.\""
        ]
      },
      {
        type: "h",
        text: "The price of autonomy"
      },
      {
        type: "table",
        head: [
          "Cost",
          "What it means"
        ],
        rows: [
          [
            "More model calls",
            "Each tool round is another call: two searches means at least three model calls for one answer"
          ],
          [
            "Slower answers",
            "Every round adds a round trip"
          ],
          [
            "Less predictable",
            "The same question can take different paths on different days. Your test set (6.1) must check the paths, not just the answers"
          ],
          [
            "Harder to debug",
            "Without the choice log you can't tell why an answer went wrong. Always log"
          ]
        ]
      }
    ],
    lab: {
      no: "5.5",
      title: "Give the model three choices, and log them",
      questions: [
        {
          q: "Name the three decisions the model makes in agentic RAG.",
          a: "Whether to search, which tool to use, and when to search again."
        },
        {
          q: "Why do the tool docstrings matter so much?",
          a: "The model reads them to decide which tool fits each question."
        },
        {
          q: "What does maximum_remote_calls protect against?",
          a: "Endless loops: a confused model calling tools again and again."
        },
        {
          q: "Give two costs of agentic RAG compared with your Module 4 pipeline.",
          a: "Any two of: more model calls (cost), slower answers, less predictable paths, harder debugging."
        }
      ],
      blocks: [
        {
          type: "ol",
          start: 1,
          items: [
            "Create day-25/agentic_rag.py. Write 10 questions for your documents: codes, descriptions, a greeting, a sum, a two-part question and one with no answer.",
            "Run it. It writes day-25/choice_log.md.",
            "Mark each choice right or wrong. Improve one docstring where the model chose badly, and rerun.",
            "Compare with basic RAG: run the same 10 through 4.2's grounded_answer. Which answered more correctly, and at what cost in calls?"
          ]
        }
      ],
      worksheet: [
        "Question 1 · Tool choices and result compared with basic RAG",
        "Question 2 · Tool choices and result compared with basic RAG",
        "Question 3 · Tool choices and result compared with basic RAG",
        "Question 4 · Tool choices and result compared with basic RAG",
        "Question 5 · Tool choices and result compared with basic RAG",
        "Question 6 · Tool choices and result compared with basic RAG",
        "Question 7 · Tool choices and result compared with basic RAG",
        "Question 8 · Tool choices and result compared with basic RAG",
        "Question 9 · Tool choices and result compared with basic RAG",
        "Question 10 · Tool choices and result compared with basic RAG",
        "What changed after you improved the docstring? Compare accuracy and call counts."
      ],
      file: "lab-5-5.md",
      review: "day-25/agentic_rag.py and its choice log (choice_log.md) are ready."
    }
  },
  {
    slug: "summary",
    title: "Key takeaways and quick reference",
    duration: "2:46",
    blocks: [
      {
        type: "h",
        text: "Preparing for the Module 5 checks"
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
            "day-21/rag_types.md",
            "All 5 use cases, each with a type and a reason"
          ],
          [
            "day-22/parent_child.py, comparison.md",
            "Both present; compared with the 4.1 version"
          ],
          [
            "day-23/sql_rag.py, answers.md",
            "Both present; 10 answers, each with its SQL"
          ],
          [
            "day-24/graph.md",
            "An entity table and 3 \"how related\" answers"
          ],
          [
            "day-25/agentic_rag.py, choice_log.md",
            "Both present; a logged choice for each of 10 questions"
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
          "Reaching for graph or agentic RAG before simple hybrid search has been measured. Brightline's parent- child test lost to plain hybrid search with a reranker.",
          "Trusting SQL because it ran. 'Yes' instead of 'yes' runs fine and gives 0% instead of 15%. Check answers by hand.",
          "Agents without logs. If you can't see which tool was called with what, you can't fix a wrong answer."
        ]
      },
      {
        type: "h",
        text: "Quick reference"
      },
      {
        type: "table",
        head: [
          "Type",
          "Best for",
          "Main risk",
          "Must measure"
        ],
        rows: [
          [
            "Advanced (hybrid + rerank)",
            "\"What does it say about X?\"",
            "Few: the default",
            "Found in top 5; ranked first"
          ],
          [
            "Parent-child",
            "Long sections, precise questions",
            "Children lose context",
            "Against 4.1 on the same questions"
          ],
          [
            "SQL over tables",
            "Counts, sums, rankings",
            "Wrong but runs",
            "Answers checked by hand"
          ],
          [
            "Graph",
            "Chains of connections",
            "Entity names, islands, cost to build",
            "\"How related\" questions basic RAG can't do"
          ],
          [
            "Multimodal",
            "Charts, scans, photos",
            "Data sent with images",
            "Questions whose answers are in images"
          ],
          [
            "Agentic",
            "Mixed questions",
            "Cost, delay, unpredictability",
            "Tool choices and calls per answer"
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
          "Choose the RAG type from the shape of the questions, not from what's new.",
          "Your Module 4 build is advanced RAG. It's the baseline every other type must beat.",
          "Parent-child helps with long sections; a free title-and-section prefix helps almost any index.",
          "Numbers need SQL, run read-only, with the query shown and answers checked by hand.",
          "Graphs follow chains no single passage states, if entity names are consistent.",
          "Agentic RAG chooses whether, how and how often to search, at the price of more calls. Always log its choices.",
          "Measure simple hybrid RAG first. Fancier is only better if your numbers say so."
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
            "\"Advanced techniques always beat basic RAG.\"",
            "On Brightline, parent-child found 19 of 20; plain hybrid with a reranker found 20."
          ],
          [
            "\"Paste the spreadsheet into the prompt and ask.\"",
            "Models are unreliable at adding hundreds of numbers. Let the database calculate."
          ],
          [
            "\"If the SQL runs, the answer is right.\"",
            "A capital Y turned 15.0% into 0.0% without an error."
          ],
          [
            "\"A knowledge graph understands your documents.\"",
            "It holds only the links extracted, under the names extracted. Islands and duplicate names are common."
          ],
          [
            "\"Agents are smarter, so use them everywhere.\"",
            "They cost more calls and time, and vary from run to run. Use them when questions are truly mixed."
          ]
        ]
      }
    ]
  }
];
