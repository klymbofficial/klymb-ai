import type { Section } from "./types";

export const sections: Section[] = [
  {
    slug: "overview",
    title: "What you will build in this module",
    duration: "2:02",
    blocks: [
      {
        type: "h",
        text: "Why this module exists"
      },
      {
        type: "p",
        text: "In Module 1 you pasted Brightline's returns policy into a prompt, and the invented answers turned into correct ones. That's RAG in miniature. But a real assistant can't paste in every document every time. It must find the few passages that answer each question. And it can only find what is in its knowledge base, in the shape it was stored."
      },
      {
        type: "p",
        text: "That's why most RAG failures start in the documents, long before any model is involved:"
      },
      {
        type: "ul",
        items: [
          "the right document was never collected",
          "an old version sits next to the new one",
          "the text came out of the PDF scrambled",
          "a menu or footer drowns the answer",
          "a chunk was cut mid-sentence",
          "nobody can tell which page a passage came from"
        ]
      },
      {
        type: "p",
        text: "This module builds the knowledge base carefully, one stage at a time. Module 3 then searches it."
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
            "Choose sources for a knowledge base, with an owner, a date and an access level for each, and say what to leave out",
            "day-06/sources.md",
            "At least 20 documents listed"
          ],
          [
            "Get clean text out of PDF, HTML and Word files, and spot pages that need OCR",
            "day-07/load.py and sample outputs",
            "Both pushed"
          ],
          [
            "Remove menus, footers, broken characters and duplicates without losing content",
            "day-08/clean.py and a before-and-after note",
            "Both pushed, with 3 examples"
          ],
          [
            "Chunk documents three ways and explain how chunk size changes what search can find",
            "day-09/chunking.md",
            "All 3 methods compared"
          ],
          [
            "Store chunks with the metadata citations, filters and updates need",
            "day-10/chunks.jsonl",
            "A source and page on every chunk"
          ]
        ]
      },
      {
        type: "ul",
        items: [
          "Module 2 passes when all five checks (2.1 to 2.5) pass, and every chunk carries its source and page."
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
          "Learn (20 min)",
          "Build (40 min)",
          "Check"
        ],
        rows: [
          [
            "2.1",
            "Plan the knowledge base behind your AI assistant",
            "Pick 20 to 50 documents; list each one's source, owner and date",
            "day-06/sources.md"
          ],
          [
            "2.2",
            "Extract clean text from PDFs, web pages and Word files",
            "A loader that turns every document into a plain- text file",
            "day-07/load.py, samples"
          ],
          [
            "2.3",
            "Remove the clutter that ruins AI search",
            "Clean the text files; keep three before-and-after examples",
            "day-08/clean.py, note"
          ],
          [
            "2.4",
            "Chunking strategies that decide what your AI can find",
            "Chunk 3 ways; compare chunk counts and samples",
            "day- 09/chunking.md"
          ],
          [
            "2.5",
            "Keep answers current with metadata, access levels and updates",
            "Save chunks as JSONL with metadata on every line",
            "day- 10/chunks.jsonl"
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
            "pypdf",
            "Taking text out of PDF files, page by page"
          ],
          [
            "beautifulsoup4",
            "Taking text out of web pages, and throwing away menus and scripts"
          ],
          [
            "python-docx (1.2 or newer)",
            "Taking text and tables out of Word files, in order"
          ],
          [
            "ftfy",
            "Repairing broken characters such as \"donâ€™t\""
          ],
          [
            "Python's standard library",
            "re, hashlib, json and difflib for cleaning, duplicates, chunking and JSONL"
          ]
        ]
      },
      {
        type: "code",
        text: "pip install pypdf beautifulsoup4 \"python-docx>=1.2\" ftfy"
      },
      {
        type: "h",
        text: "Where things live in your repository"
      },
      {
        type: "code",
        text: `data/raw/        your original documents (2.1)
data/text/       plain text, one file per document (2.2)
data/clean/      cleaned text (2.3)
day-06/sources.md
day-07/load.py          day-07/samples/
day-08/clean.py         day-08/before-after.md
day-09/chunking.py      day-09/chunking.md
day-10/build_chunks.py  day-10/chunks.jsonl   day-10/manifest.json`
      },
      {
        type: "ul",
        items: [
          "Only public or non-confidential documents. The Module 1 rule still holds. If a document's licence doesn't allow copying, keep it out of data/raw/, or keep the repository private. GitHub rejects single files over 100 MB."
        ]
      }
    ]
  },
  {
    slug: "2-1",
    title: "Plan the knowledge base behind your AI assistant",
    duration: "4:15",
    blocks: [
      {
        type: "h",
        text: "A definition you can use"
      },
      {
        type: "p",
        text: "A knowledge base is the set of documents your assistant is allowed to answer from, and nothing else. Every chunk you add is a promise: \"this is true, and current, and fine for this user to see\". So building one starts with a reading list, not with code."
      },
      {
        type: "h",
        text: "Start from the questions, not the folders"
      },
      {
        type: "p",
        text: "Don't begin with \"index the shared drive\". Begin with the 20 questions people ask most often, then find the document that answers each one. That gives you a short, useful list and shows you where the gaps are. A question with no answering document is a finding in itself: no retrieval system can fix it."
      },
      {
        type: "h",
        text: "Five things to record for every source"
      },
      {
        type: "table",
        head: [
          "Field",
          "Why it matters",
          "Brightline example"
        ],
        rows: [
          [
            "Source",
            "Where the document lives, so anyone can find the original and check a citation",
            "Intranet › Customer Care › Policies"
          ],
          [
            "Owner",
            "The team that keeps it right. No owner means nobody updates it, and it quietly goes stale",
            "Customer Care"
          ],
          [
            "Date",
            "When it was last changed or took effect. It tells you whether it's current, and which version wins",
            "2026-01-01"
          ],
          [
            "Access",
            "Who may see it: public, internal or restricted. You'll filter on this later",
            "internal"
          ],
          [
            "Why it's in",
            "The questions it answers. If you can't name one, leave it out",
            "Return windows, refunds, postage"
          ]
        ]
      },
      {
        type: "h",
        text: "What to leave out, and why less is often better"
      },
      {
        type: "ul",
        items: [
          "Superseded versions. If version 3.1 and 3.2 are both in, search can return either, and the model will answer from whichever it gets.",
          "Drafts and duplicates. They repeat or contradict the real thing, and crowd it out of the search results.",
          "Documents with no owner. They'll go stale with nobody noticing.",
          "Personal and confidential data. Customer records, HR files, salaries. Once indexed, any user who asks the right question may see them.",
          "Text with no answers in it. Marketing pages, cover sheets and meeting chatter all compete for the same few search slots as the useful passages.",
          "Rule for this module: every document in the knowledge base has an owner, a date and an access level. If you can't fill in all three, it doesn't go in yet."
        ]
      },
      {
        type: "h",
        text: "Case study: the assistant that quoted the old policy (illustrative)"
      },
      {
        type: "callout",
        text: "This case is a composite written for training. It describes a failure pattern that is common in RAG pilots; Brightline and its people are fictional."
      },
      {
        type: "h3",
        text: "What happened"
      },
      {
        type: "p",
        text: "Brightline's support team built a pilot assistant by indexing the whole Customer Care folder: 412 files. Both versions of the returns policy were in it: 3.1, which gave 28 days, and 3.2, which gave 30. A customer asked how long they had to return headphones. Search returned the 3.1 chunk, because it happened to match the question's wording slightly better. The assistant answered \"28 days\", and it cited its source: a real Brightline policy document."
      },
      {
        type: "h3",
        text: "Why it was hard to catch"
      },
      {
        type: "ul",
        items: [
          "The answer was grounded. It came from a genuine document, with a correct citation. Checks that ask \"is this answer in the source?\" passed.",
          "The documents were wrong, not the model. Nobody had decided which files were current, so search treated a retired policy as equal to a live one.",
          "Most questions were fine. The two versions agreed on almost everything, so the error only showed on the few rules that had changed."
        ]
      },
      {
        type: "h3",
        text: "The fix"
      },
      {
        type: "p",
        text: "The team rebuilt the knowledge base from the top 30 customer questions. It came to 38 documents, each with an owner, an effective date and an access level, and with old versions removed. A monthly owner review now keeps them current. You'll build the same habit here, and the cleaner in 2.3 adds a safety net that flags near-identical documents."
      },
      {
        type: "h3",
        text: "Reflection"
      },
      {
        type: "ol",
        start: 1,
        items: [
          "In your team's shared drive, how many versions of your most important policy exist today?",
          "Who would you ask to confirm which one is current?",
          "Which document would hurt most if an old copy were quoted to a customer?"
        ]
      }
    ],
    lab: {
      no: "2.1",
      title: "Choose 20 to 50 documents",
      questions: [
        {
          q: "Why start from the most-asked questions rather than from a whole shared drive?",
          a: "It keeps the list short and useful, shows which questions have no document at all, and leaves out noise that would compete in search."
        },
        {
          q: "Name the five things to record for every source.",
          a: "Source, owner, date, access level, and why it's in."
        },
        {
          q: "In the case study, the answer was grounded and cited, yet wrong. How?",
          a: "Search returned a chunk from the retired version 3.1, which was still in the knowledge base. The answer matched that source, so it was grounded, but the source was out of date."
        },
        {
          q: "Give two kinds of document to leave out, and why.",
          a: "Any two, for example: superseded versions (they conflict with current ones); personal or confidential data (anyone could retrieve it); documents with no owner (they go stale); duplicates or drafts (they crowd out the real thing)."
        }
      ],
      blocks: [
        {
          type: "h3",
          text: "Step 1 – Write the questions first (10 min)"
        },
        {
          type: "p",
          text: "List 15 to 20 questions your knowledge base should answer. If you're using public documents, imagine you're the help desk for that organisation. Good public sets for practice:"
        },
        {
          type: "ul",
          items: [
            "your company's public help centre",
            "GOV.UK or other government guidance on one topic the documentation of an open-source project you use",
            "a university's student handbook",
            "a public standard or regulator's guidance"
          ]
        },
        {
          type: "h3",
          text: "Step 2 – Collect the documents (20 min)"
        },
        {
          type: "p",
          text: "Save 20 to 50 documents to data/raw/. Aim for a mix of formats: at least one PDF, one web page and one Word file, so the loader in 2.2 has something to test. Include one or two awkward ones on purpose: a PDF with a table, or a long web page with menus."
        },
        {
          type: "h3",
          text: "Step 3 – Write day-06/sources.md (10 min)"
        },
        {
          type: "p",
          text: "Use exactly these columns. The script in 2.5 reads this table, so keep the file column identical to the file names in data/raw/."
        },
        {
          type: "code",
          text: `# Knowledge base sources

| id | file | title | source | owner | date | access | why it's in |
|---|---|---|---|---|---|---|---|
| D01 | returns-policy-v3.2.pdf | Returns Policy v3.2 | Intranet > Customer Care > Policies | Customer Care | 2026-01-01 | internal | Most-asked topic; current version |
| D02 | delivery-faq-copy.html | Delivery FAQ | brightline.example/help/delivery | Web team | 2026-02-03 | public | Second most-asked topic |
| D03 | warranty-guide.docx | Warranty Guide | Intranet > Product Quality | Product Quality | 2026-01-10 | internal | Answers fault and warranty questions |`
        },
        {
          type: "p",
          text: "Below the table, add a short list headed Left out: at least two documents you considered and rejected, with the reason for each."
        }
      ],
      worksheet: [
        "List 15 to 20 questions your documents should answer",
        "Record the file, title, source, owner, date, access and reason for each document",
        "Which two sources did you leave out and why?"
      ],
      file: "lab-2-1.md",
      review: "day-06/sources.md lists at least 20 documents, each with a source, owner and date."
    }
  },
  {
    slug: "2-2",
    title: "Extract clean text from PDFs, web pages and Word files",
    duration: "4:50",
    blocks: [
      {
        type: "h",
        text: "Every format hides its text differently"
      },
      {
        type: "table",
        head: [
          "Format",
          "What makes it hard",
          "What the loader does"
        ],
        rows: [
          [
            "PDF",
            "A PDF records where to draw each character, not what is a heading or a paragraph. Columns can interleave, tables flatten into loose numbers, and headers and footers repeat on every page. A scanned PDF has no text at all, only a picture of it",
            "Reads text page by page, marks each page, and warns when a page has almost no text, which usually means it's scanned"
          ],
          [
            "HTML",
            "The page carries menus, cookie banners, scripts, related links and a footer, often more text than the article itself",
            "Deletes those parts first, takes the main content, and marks headings"
          ],
          [
            "Word",
            "Easiest of the three, because headings are real styles. But tables are stored separately from paragraphs",
            "Walks paragraphs and tables in order, marks headings, turns each table row into one line"
          ]
        ]
      },
      {
        type: "h",
        text: "Keep the page numbers"
      },
      {
        type: "p",
        text: "In 4.2, every answer must cite its source and page. If you throw away the page boundaries now, you can never get them back. The loader writes a marker line such as [[page 2]] at the start of every PDF page. Web pages and Word files count as one page; their headings do the locating instead."
      },
      {
        type: "h",
        text: "Tables: keep each row together"
      },
      {
        type: "p",
        text: "A table row is a fact: \"Laptops – 24 months\". If the two cells end up in different chunks, search finds the word \"Laptops\" with no warranty length next to it. Writing each row as one line, with a separator between the cells, keeps every row in one piece. For complex PDF tables, a dedicated tool such as pdfplumber does better than plain text extraction. Note it as a known gap rather than trying to solve every table now."
      },
      {
        type: "h",
        text: "Scanned pages need OCR"
      },
      {
        type: "p",
        text: "If a page returns almost no text, it is probably an image of text. Optical character recognition (OCR) can read it. The open-source Tesseract engine, through pytesseract, is a common choice. OCR makes mistakes, especially with tables, small print and handwriting, so check its output by eye. If you send scans to a cloud AI model to read instead, the confidential-data rule from Module 1 applies."
      },
      {
        type: "h",
        text: "The loader"
      },
      {
        type: "p",
        text: "Save as day-07/load.py. It reads everything in data/raw/ and writes one .txt per document to data/text/."
      },
      {
        type: "code",
        text: `"""2.2: turn every document in data/raw into a plain-text file in data/text."""
from pathlib import Path

from bs4 import BeautifulSoup
from docx import Document
from docx.table import Table
from pypdf import PdfReader
ROOT = Path(__file__).resolve().parent.parent
RAW, OUT = ROOT / "data" / "raw", ROOT / "data" / "text"


def load_pdf(path: Path) -> str:
    pages = []
    for number, page in enumerate(PdfReader(path).pages, start=1):
        text = page.extract_text() or ""
        if len(text.strip()) < 20:  # almost no text: probably a scanned image
            print(f"  ! {path.name} page {number}: little or no text, may need OCR")
        pages.append(f"[[page {number}]]\\n{text}")
    return "\\n".join(pages)


def load_html(path: Path) -> str:
    soup = BeautifulSoup(path.read_text(encoding="utf-8", errors="replace"), "html.parser")
    for tag in soup(["script", "style", "nav", "header", "footer", "aside", "form", "button"]):
        tag.decompose()  # drop code, menus and page furniture before taking the text
    body = soup.find("main") or soup.body or soup
    for heading in body.find_all(["h1", "h2", "h3"]):
        heading.string = "# " + heading.get_text(" ", strip=True)  # mark headings for chunking (2.4)
    return "[[page 1]]\\n" + body.get_text("\\n")


def load_docx(path: Path) -> str:
    lines = []
    for block in Document(path).iter_inner_content():  # paragraphs and tables, in order
        if isinstance(block, Table):  # a table becomes one line per row
            for row in block.rows:
                lines.append(" | ".join(cell.text.strip() for cell in row.cells))
        elif block.style.name.startswith(("Heading", "Title")):
            lines.append("# " + block.text)  # mark headings for chunking (2.4)
        else:
            lines.append(block.text)
    return "[[page 1]]\\n" + "\\n".join(lines)


LOADERS = {".pdf": load_pdf, ".html": load_html, ".htm": load_html, ".docx": load_docx}

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for path in sorted(RAW.iterdir()):
        loader = LOADERS.get(path.suffix.lower())
        if loader is None:
            print(f"  - skipped {path.name}: no loader for {path.suffix}")
            continue
        text = loader(path)
        (OUT / f"{path.stem}.txt").write_text(text, encoding="utf-8")
        print(f"{path.name}: {len(text):,} characters")`
      },
      {
        type: "h",
        text: "Worked example: what came out of Brightline's documents"
      },
      {
        type: "p",
        text: "Running the loader on five Brightline files printed:"
      },
      {
        type: "code",
        text: `$ python day-07/load.py
delivery-faq-copy.html: 553 characters
delivery-faq.html: 553 characters
returns-policy-v3.1.pdf: 2,322 characters
returns-policy-v3.2.pdf: 2,324 characters
warranty-guide.docx: 557 characters`
      },
      {
        type: "p",
        text: "The Word file came out cleanly, table rows in place:"
      },
      {
        type: "code",
        text: `[[page 1]]
# Brightline Warranty Guide
Updated 10 January 2026. Owner: Product Quality.
# What the warranty covers
Every product sold by Brightline carries the manufacturer’s warranty. Brightline handles claims for the first 12 months; after that you claim from the manufacturer directly.
# Warranty length by category
Category | Manufacturer warranty
Laptops | 24 months
Headphones | 12 months
Drones | 12 months
Smart-home devices | 24 months
# How to make a claim
Have your order number ready and a short description of the fault. Photos speed things up.`
      },
      {
        type: "p",
        text: "The PDF did not. At the bottom of every page, the loader picked up the printed header and footer as if they were policy text:"
      },
      {
        type: "code",
        text: `…can only be returned if the hygiene seal is unbroken, unless they are faulty.
3. Opened items and restocking fees
…recalibrated before resale.
Brightline Ltd · Returns Policy v3.2 · Internal
Page 1 of 3 · Printed copies are uncontrolled`
      },
      {
        type: "p",
        text: "That's normal. Loading gets the text out; cleaning it is the job of 2.3."
      }
    ],
    lab: {
      no: "2.2",
      title: "Turn every document into plain text",
      questions: [
        {
          q: "Why does the loader write [[page N]] markers?",
          a: "So that every chunk can later carry its page number, which citations need. Page boundaries can't be recovered once lost."
        },
        {
          q: "A PDF page returns 6 characters of text. What is the likely cause, and what can you do?",
          a: "It is probably a scanned image with no text layer. Run OCR (for example Tesseract) and check the result by eye, or find a text version of the document."
        },
        {
          q: "Why delete the nav, footer and script tags before taking a web page's text?",
          a: "They contain menus, code and page furniture, often more text than the content itself, which would pollute every chunk."
        },
        {
          q: "Why write each table row on one line?",
          a: "Each row is one fact. Keeping it on one line stops its cells from being split into different chunks."
        }
      ],
      blocks: [
        {
          type: "ol",
          start: 1,
          items: [
            "Create day-07/load.py and run it: python day-07/load.py.",
            "Open three output files from different formats next to their originals. Fill in the table below.",
            "If you have a format the script skips, such as .txt or .md, add a loader for it: one short function, added to LOADERS.",
            "Copy three output files into day-07/samples/, one per format if you can. Commit and push."
          ]
        }
      ],
      worksheet: [
        "Document 1 · Format, character count and parsing problems",
        "Document 2 · Format, character count and parsing problems",
        "Document 3 · Format, character count and parsing problems"
      ],
      file: "lab-2-2.md",
      review: "day-07/load.py and sample output files in day-07/samples/ are ready."
    }
  },
  {
    slug: "2-3",
    title: "Remove the clutter that ruins AI search",
    duration: "5:00",
    blocks: [
      {
        type: "h",
        text: "Why cleaning matters more than it looks"
      },
      {
        type: "p",
        text: "Search compares a question with every chunk. Repeated text, such as \"Brightline Ltd · Returns Policy v3.2 · Internal\" on every page, ends up in many chunks and makes them look alike. Broken characters make words unfindable: nobody searches for \"donâ€™t\". And duplicates take up search slots that should go to different, useful passages."
      },
      {
        type: "h",
        text: "Five kinds of noise, and the fix for each"
      },
      {
        type: "table",
        head: [
          "Noise",
          "Example",
          "Fix"
        ],
        rows: [
          [
            "Headers, footers, page numbers",
            "\"Page 2 of 3 · Printed copies are uncontrolled\"",
            "Drop lines that repeat on more than half the pages, ignoring digits"
          ],
          [
            "Menus, banners, related links",
            "\"Home | Shop | Deals | Help\"",
            "Mostly removed by the loader; check what's left"
          ],
          [
            "Broken characters",
            "\"donâ€™t\", \"Â£149.99\", \"ﬁ\" ligatures, invisible soft hyphens",
            "ftfy, then Unicode normalisation (NFKC), then remove invisible characters"
          ],
          [
            "Words split across lines",
            "\"manu- facturer\"",
            "Re-join a hyphen at a line end"
          ],
          [
            "Duplicate documents",
            "The same FAQ saved twice",
            "Exact copies: drop by fingerprint. Near copies: flag for a person"
          ]
        ]
      },
      {
        type: "p",
        text: "Researchers training language models have shown that removing duplicated text gives better models with less wasted computation (Lee et al., 2022). The same idea applies to your knowledge base: every duplicate passage is a search slot wasted."
      },
      {
        type: "h",
        text: "The cleaner"
      },
      {
        type: "p",
        text: "Save as day-08/clean.py. It reads data/text/ and writes to data/clean/."
      },
      {
        type: "code",
        text: `"""2.3: clean data/text into data/clean, drop exact duplicates, flag near-duplicates."""
import hashlib
import re
import unicodedata
from collections import Counter
from difflib import SequenceMatcher
from pathlib import Path

import ftfy

ROOT = Path(__file__).resolve().parent.parent
IN, OUT = ROOT / "data" / "text", ROOT / "data" / "clean"
PAGE = re.compile(r"^\\[\\[page \\d+\\]\\]$")


def fix_characters(text: str) -> str:
    text = ftfy.fix_text(text)                       # "donâ€™t" -> "don't"
    text = unicodedata.normalize("NFKC", text)       # ligatures like "ﬁ" -> "fi"
    return text.replace("\\u00ad", "").replace("\\u200b", "")  # soft hyphens, zero-width spaces


def drop_repeated_lines(text: str) -> str:
    """Remove lines that repeat on most pages: headers, footers, page numbers."""
    pages = re.split(r"(?m)^(?=\\[\\[page \\d+\\]\\]$)", text)
    pages = [p for p in pages if p.strip()]
    if len(pages) < 2:
        return text
    shape = lambda line: re.sub(r"\\d+", "#", line.strip())  # "Page 2 of 3" -> "Page # of #"
    seen = Counter(s for page in pages for s in {shape(l) for l in page.splitlines() if l.strip()})
    boiler = {s for s, n in seen.items() if n > len(pages) / 2 and not PAGE.match(s.replace("#", "1"))}
    return "".join(
        "\\n".join(l for l in page.splitlines() if shape(l) not in boiler) + "\\n" for page in pages
    )


def tidy(text: str) -> str:
    text = re.sub(r"(\\w)-\\n(\\w)", r"\\1\\2", text)     # re-join words split across lines
    text = "\\n".join(line.strip() for line in text.splitlines())
    return re.sub(r"\\n{3,}", "\\n\\n", text).strip() + "\\n"


def fingerprint(text: str) -> str:
    body = re.sub(r"\\[\\[page \\d+\\]\\]", "", text).lower()
    return hashlib.sha256(" ".join(body.split()).encode()).hexdigest()


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    kept, hashes = {}, {}
    for path in sorted(IN.glob("*.txt")):
        raw = path.read_text(encoding="utf-8")
        clean = tidy(drop_repeated_lines(fix_characters(raw)))
        digest = fingerprint(clean)
        if digest in hashes:
            print(f"- {path.name}: exact duplicate of {hashes[digest]}, dropped")
            continue
        hashes[digest] = path.name
        kept[path.name] = clean
        (OUT / path.name).write_text(clean, encoding="utf-8")
        print(f"{path.name}: {len(raw):,} -> {len(clean):,} characters")
    names = sorted(kept)
    for i, a in enumerate(names):  # near-duplicates are flagged for a human, never auto-dropped
        for b in names[i + 1:]:
            ratio = SequenceMatcher(None, kept[a], kept[b]).ratio()
            if ratio > 0.9:
                print(f"? {a} and {b} are {ratio:.0%} similar: check which one to keep")`
      },
      {
        type: "h",
        text: "Worked example: cleaning Brightline's documents"
      },
      {
        type: "code",
        text: `$ python day-08/clean.py
delivery-faq-copy.txt: 553 -> 544 characters
- delivery-faq.txt: exact duplicate of delivery-faq-copy.txt, dropped
returns-policy-v3.1.txt: 2,322 -> 2,041 characters
returns-policy-v3.2.txt: 2,324 -> 2,043 characters
warranty-guide.txt: 557 -> 558 characters
? returns-policy-v3.1.txt and returns-policy-v3.2.txt are 93% similar: check which one to keep`
      },
      {
        type: "ul",
        items: [
          "The footer is gone. The returns policy shrank from 2,324 to 2,043 characters. About 12% of its text was header and footer, repeated three times.",
          "The exact duplicate was dropped, but the wrong one. The script keeps whichever copy it meets first in alphabetical order, so it kept delivery-faq-copy and dropped the original. Your sources.md should name the one true copy. When the cleaner drops a file, check it agrees.",
          "The old policy was caught. Version 3.1 and 3.2 are 93% similar. They're not identical, so nothing was dropped automatically: a person decides. Here the right call is to remove 3.1 and leave it out of sources.md, the case study's lesson.",
          "Rule for this module: the cleaner may drop exact duplicates; only a person drops a near-duplicate. Two documents that are 93% alike may differ in exactly the rule that matters."
        ]
      },
      {
        type: "h",
        text: "Don't over-clean"
      },
      {
        type: "p",
        text: "Aggressive cleaning destroys content. Deleting every line that contains \"Page\" would delete \"see the Warranty Guide page\". Removing all numbers would remove \"30 days\". After every change, read a few cleaned files side by side with the originals. Cleaning that you haven't looked at is just guessing."
      }
    ],
    lab: {
      no: "2.3",
      title: "Clean your text, and show the difference",
      questions: [
        {
          q: "Why does repeated footer text hurt search, even though it's harmless to a human reader?",
          a: "It lands in many chunks, making them look alike to search, and pushes the useful text down."
        },
        {
          q: "How does the cleaner recognise \"Page 1 of 3\" and \"Page 2 of 3\" as the same footer?",
          a: "It replaces digits with \"#\" before comparing lines, so both become \"Page # of # · Printed copies are uncontrolled\"."
        },
        {
          q: "Why are near-duplicates flagged for a person instead of dropped?",
          a: "Near-duplicates may differ in exactly the detail that matters, such as 28 versus 30 days. Only a person can tell which is current."
        },
        {
          q: "In the worked example, which copy of the delivery FAQ was kept, and why is that a problem?",
          a: "delivery-faq-copy, because it came first alphabetically. The canonical file named in sources.md should win, so you need to check what the cleaner dropped."
        }
      ],
      blocks: [
        {
          type: "ol",
          start: 1,
          items: [
            "Create day-08/clean.py and run it. Read its output: drops and near-duplicate flags.",
            "Decide each flag. Remove the losing file from data/raw/ and update sources.md, then re-run the loader (2.2) and the cleaner (2.3).",
            "Open three cleaned files next to their data/text/ versions. Find one before-and-after example of each kind below.",
            "Write day-08/before-after.md with the three examples, and one line on anything the cleaner removed that it shouldn't have."
          ]
        }
      ],
      worksheet: [
        "Repeated line removed · Before (data/text), After (data/clean)",
        "Characters fixed · Before (data/text), After (data/clean)",
        "Duplicate or near-duplicate · Before (data/text), After (data/clean)"
      ],
      file: "lab-2-3.md",
      review: "day-08/clean.py and a before-and-after note with three examples are ready."
    }
  },
  {
    slug: "2-4",
    title: "Chunking strategies that decide what your AI can find",
    duration: "4:31",
    blocks: [
      {
        type: "h",
        text: "Why chunk at all"
      },
      {
        type: "p",
        text: "Search doesn't hand the model whole documents. It hands over the few passages, called chunks, that best match the question. Three reasons:"
      },
      {
        type: "ul",
        items: [
          "Precision. A question about drone fees should match the paragraph about drone fees, not a 40-page manual that mentions drones once.",
          "Cost and focus. Every token sent to the model is paid for, and, as Module 1 showed, long inputs are used less well.",
          "Citations. A chunk knows its page and section, so the answer can point to exactly where it came from."
        ]
      },
      {
        type: "h",
        text: "Three ways to cut"
      },
      {
        type: "table",
        head: [
          "Method",
          "How it works",
          "Good at",
          "Weak at"
        ],
        rows: [
          [
            "Fixed size",
            "Cut every N characters (or tokens), with an overlap so a sentence cut at the edge appears in both chunks",
            "Simple, predictable sizes; works on any text",
            "Cuts through words, sentences and table rows"
          ],
          [
            "Sentence",
            "Split into sentences, then pack whole sentences up to a size limit",
            "Never cuts mid-sentence",
            "Ignores structure: a chunk can start in one section and end in the next"
          ],
          [
            "Heading",
            "One chunk per section, from heading to heading; long sections fall back to sentence packing",
            "Keeps a topic and its rule together; a natural section name for citations",
            "Needs documents with headings; sizes vary a lot"
          ]
        ]
      },
      {
        type: "h",
        text: "Chunk size: the trade-off"
      },
      {
        type: "p",
        text: "Small chunks match precisely, but may lose the context that makes them make sense (\"this does not apply to drones\" – what doesn't?). Large chunks keep context, but one matching sentence is diluted by everything around it, and each one costs more to send. Common starting points are a few hundred tokens with an overlap of 10 to 20%. Treat that as a starting point, not an answer: in Module 3 you'll measure what works on your own questions. In 5.2 you'll meet a way to have both, by searching small chunks but answering from the larger section."
      },
      {
        type: "h",
        text: "The chunker"
      },
      {
        type: "p",
        text: "Save as day-09/chunking.py. It runs all three methods over data/clean/ and prints a comparison table in Markdown, plus the chunk that holds the same passage (drones) under each method."
      },
      {
        type: "code",
        text: `"""2.4: chunk the cleaned documents three ways and compare."""
import re
import statistics
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CLEAN = ROOT / "data" / "clean"
HEADING = re.compile(r"^(# .+|\\d+(\\.\\d+)*\\.? [A-Z][^.!?]{0,70})$")  # "# Title" or "4. Faulty items"


def strip_pages(text: str) -> str:
    return re.sub(r"(?m)^\\[\\[page \\d+\\]\\]\\n?", "", text)


def fixed_size(text: str, size: int = 500, overlap: int = 50) -> list[str]:
    """Cut every \`size\` characters; each chunk repeats the last \`overlap\` of the one before."""
    step = size - overlap
    return [text[i:i + size] for i in range(0, max(len(text) - overlap, 1), step)]


def by_sentence(text: str, max_chars: int = 500) -> list[str]:
    """Pack whole sentences into chunks of up to \`max_chars\`."""
    flat = " ".join(text.split())
    sentences = re.split(r"(?<=[.!?])\\s+", flat)
    chunks, current = [], ""
    for s in sentences:
        if current and len(current) + len(s) + 1 > max_chars:
            chunks.append(current)
            current = s
        else:
            current = f"{current} {s}".strip()
    return chunks + [current] if current else chunks


def by_heading(text: str, max_chars: int = 1500) -> list[str]:
    """One chunk per section; very long sections fall back to sentence packing."""
    sections, current = [], []
    for line in text.splitlines():
        if HEADING.match(line.strip()) and current:
            sections.append("\\n".join(current))
            current = []
        current.append(line)
    sections.append("\\n".join(current))
    chunks = []
    for section in (s.strip() for s in sections if s.strip()):
        chunks.extend([section] if len(section) <= max_chars else by_sentence(section, max_chars))
    return chunks


if __name__ == "__main__":
    methods = {"Fixed size (500, overlap 50)": fixed_size, "Sentence (up to 500)": by_sentence,
               "Heading": by_heading}
    texts = [strip_pages(p.read_text(encoding="utf-8")) for p in sorted(CLEAN.glob("*.txt"))]
    print("| Method | Chunks | Average chars | Shortest | Longest | Approx. tokens each |")
    print("|---|---|---|---|---|---|")
    samples = {}
    for name, chunk in methods.items():
        chunks = [c for t in texts for c in chunk(t)]
        sizes = [len(c) for c in chunks]
        avg = statistics.mean(sizes)
        print(f"| {name} | {len(chunks)} | {avg:.0f} | {min(sizes)} | {max(sizes)} | ~{avg / 4:.0f} |")
        samples[name] = next(c for c in chunks if "drones" in c)  # same passage, three ways
    for name, sample in samples.items():
        print(f"\\n### {name}: the chunk about drones\\n\\n\`\`\`\\n{sample}\\n\`\`\`")`
      },
      {
        type: "h",
        text: "Worked example: one policy, three ways"
      },
      {
        type: "p",
        text: "Run on Brightline's three cleaned documents (old policy removed):"
      },
      {
        type: "code",
        text: `| Method | Chunks | Average chars | Shortest | Longest | Approx. tokens each |
|---|---|---|---|---|---|
| Fixed size (500, overlap 50) | 9 | 377 | 83 | 500 | ~94 |
| Sentence (up to 500) | 9 | 341 | 70 | 481 | ~85 |
| Heading | 19 | 161 | 45 | 383 | ~40 |`
      },
      {
        type: "p",
        text: "Here is the chunk containing the drone rule under each method, exactly as printed:"
      },
      {
        type: "h3",
        text: "Fixed size (500, overlap 50): the chunk about drones"
      },
      {
        type: "code",
        text: ` their delivery date.
2. Items that cannot be returned
Opened software, gift cards and personalised items cannot be returned. Earphones and in-ear headphones
can only be returned if the hygiene seal is unbroken, unless they are faulty.
3. Opened items and restocking fees
Opened items in their original packaging can be returned for a full refund, with one exception: opened
drones can be returned with a 15% restocking fee, because every returned drone must be inspected and
recalibrated before resa`
      },
      {
        type: "h3",
        text: "Sentence (up to 500): the chunk about drones"
      },
      {
        type: "code",
        text: "Items that cannot be returned Opened software, gift cards and personalised items cannot be returned. Earphones and in-ear headphones can only be returned if the hygiene seal is unbroken, unless they are faulty. 3. Opened items and restocking fees Opened items in their original packaging can be returned for a full refund, with one exception: opened drones can be returned with a 15% restocking fee, because every returned drone must be inspected and recalibrated before resale. 4."
      },
      {
        type: "h3",
        text: "Heading: the chunk about drones"
      },
      {
        type: "code",
        text: `3. Opened items and restocking fees
Opened items in their original packaging can be returned for a full refund, with one exception: opened
drones can be returned with a 15% restocking fee, because every returned drone must be inspected and
recalibrated before resale.`
      },
      {
        type: "ul",
        items: [
          "Fixed size cut the last word (\"resa\") and started mid-sentence (\"their delivery date.\"). The drone rule is there, but squeezed in with the hygiene-seal rule from a different section.",
          "Sentence never cuts a sentence, but it joined three sections into one chunk and left \"4.\" dangling at the end. The splitter read \"4.\" as a sentence of its own.",
          "Heading produced one clean chunk about exactly one topic, with its heading. It also made more, smaller chunks (19, averaging about 40 tokens), which may be too small for some questions. That's a trade-off to measure, not a verdict."
        ]
      }
    ],
    lab: {
      no: "2.4",
      title: "Chunk three ways and compare",
      questions: [
        {
          q: "Give two reasons to search chunks rather than whole documents.",
          a: "Any two of: precision (match the right passage), lower cost and better focus, precise citations."
        },
        {
          q: "What is overlap for in fixed-size chunking?",
          a: "So a sentence cut at the edge of one chunk also appears whole, or nearly, in the next."
        },
        {
          q: "What goes wrong with very small chunks? With very large ones?",
          a: "Very small chunks lose context, so a matching passage may not make sense alone. Very large chunks dilute the match and cost more to send."
        },
        {
          q: "In the worked example, why did the sentence method leave \"4.\" at the end of a chunk?",
          a: "The simple splitter breaks after a full stop followed by a space, so the \"4.\" in \"4. Faulty items\" looked like the end of a sentence."
        }
      ],
      blocks: [
        {
          type: "ol",
          start: 1,
          items: [
            "Create day-09/chunking.py. Change \"drones\" in the sample line to a word that appears once in your own documents.",
            "Run it: python day-09/chunking.py > day-09/chunking.md. That saves the table and the three samples.",
            "Run fixed-size again with a size of 1,000 and an overlap of 100. Add that row to the table by hand.",
            "Below the output, write three to five sentences: which method suits your documents, what went wrong in each sample, and what size you'll start Module 3 with."
          ]
        }
      ],
      worksheet: [
        "Fixed 500 / 50 · Chunks, Average chars, What went wrong in my sample",
        "Fixed 1,000 / 100 · Chunks, Average chars, What went wrong in my sample",
        "Sentence · Chunks, Average chars, What went wrong in my sample",
        "Heading · Chunks, Average chars, What went wrong in my sample"
      ],
      file: "lab-2-4.md",
      review: "day-09/chunking.md compares all 3 methods: chunk counts and samples."
    }
  },
  {
    slug: "2-5",
    title: "Keep answers current with metadata, access levels and updates",
    duration: "4:52",
    blocks: [
      {
        type: "h",
        text: "A chunk without metadata is a rumour"
      },
      {
        type: "p",
        text: "Text alone can't tell you where it came from, whether it's current, or who may read it. Metadata is the label on every chunk that answers those questions. Without it you can't cite, filter, update or restrict access, and those are exactly the things that separate a demo from a system people trust."
      },
      {
        type: "h",
        text: "The fields, and what each one is for"
      },
      {
        type: "table",
        head: [
          "Field",
          "Example",
          "Used for"
        ],
        rows: [
          [
            "id",
            "D01-p1-c4",
            "A stable name for the chunk: document, page, chunk number. Lets you find, replace and test it"
          ],
          [
            "doc_id, title, file",
            "D01, Returns Policy v3.2",
            "Grouping chunks by document; deleting them all when the document changes"
          ],
          [
            "source",
            "Intranet › Customer Care › Policies",
            "The citation people can follow (4.2)"
          ],
          [
            "page, section",
            "1, \"3. Opened items…\"",
            "Pointing to exactly where the answer is"
          ],
          [
            "owner, date",
            "Customer Care, 2026-01-01",
            "Freshness checks, and who to ask when something looks wrong"
          ],
          [
            "access",
            "internal",
            "Filtering what each user may see (3.3 and 6.2)"
          ],
          [
            "doc_hash",
            "c9e748983e0c",
            "Noticing when a document has changed, so it can be re-indexed"
          ]
        ]
      },
      {
        type: "h",
        text: "JSONL: one chunk per line"
      },
      {
        type: "p",
        text: "JSON Lines is plain JSON with one object per line. It is easy to append to, easy to read a line at a time, and easy to inspect with any text editor. Every vector store and evaluation tool you'll use can load it."
      },
      {
        type: "p",
        text: "This is the real chunk about drones from Brightline's knowledge base, spread over several lines here for reading. In the file it is one line:"
      },
      {
        type: "code",
        text: `{
  "id": "D08-p1-c1",
  "doc_id": "D08",
  "title": "Skylark Safe Flying Guide",
  "source": "brightline.example/help/drones",
  "file": "drone-flying-guide.html",
  "page": 1,
  "section": "Skylark Safe Flying Guide",
  "owner": "Product Quality",
  "date": "2026-01-15",
  "access": "public",
  "doc_hash": "425c72ea7741",
  "text": "# Skylark Safe Flying Guide\\nUpdated 15 January 2026. Owner: Product Quality."
}`
      },
      {
        type: "h",
        text: "Keeping the index fresh"
      },
      {
        type: "p",
        text: "Documents change. When one does, its old chunks must go and new ones must come in. Otherwise search returns both, which is the case study from 2.1 again."
      },
      {
        type: "ol",
        start: 1,
        items: [
          "Fingerprint every document. Store a hash of its cleaned text in manifest.json.",
          "Compare on every build. New hash: the document is new. Different hash: it changed. Missing: it was removed.",
          "Replace by document, not by chunk. When a document changes, delete every chunk with its doc_id, then add the new ones. Chunk boundaries move when text changes, so patching single chunks leaves orphans behind."
        ]
      },
      {
        type: "p",
        text: "For now the script rebuilds the whole file and reports what changed. From Module 3 the same report tells your vector store which documents to replace."
      },
      {
        type: "h",
        text: "The builder"
      },
      {
        type: "p",
        text: "Save as day-10/build_chunks.py. It reuses the heading chunker from 2.4, splits by page so every chunk has one page number, and takes metadata from day-06/sources.md."
      },
      {
        type: "code",
        text: `"""2.5: chunk every cleaned document, attach metadata, and write day-10/chunks.jsonl."""
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.append(str(ROOT / "day-09"))
from chunking import HEADING, by_sentence  # reuse the 2.4 chunker

CLEAN = ROOT / "data" / "clean"
SOURCES = ROOT / "day-06" / "sources.md"
OUT = Path(__file__).parent / "chunks.jsonl"
MANIFEST = Path(__file__).parent / "manifest.json"


def read_sources() -> dict[str, dict]:
    """Read the Markdown table from 2.1 into {file stem: metadata}."""
    rows = [l for l in SOURCES.read_text(encoding="utf-8").splitlines() if l.startswith("|")]
    header = [h.strip() for h in rows[0].strip("|").split("|")]
    sources = {}
    for row in rows[2:]:  # skip the header and the |---| line
        meta = dict(zip(header, (c.strip() for c in row.strip("|").split("|"))))
        sources[Path(meta["file"]).stem] = meta
    return sources


def chunk_document(text: str, max_chars: int = 1500):
    """Yield (page, section, chunk text): heading-based chunks that never cross a page."""
    section = ""
    for page_text in re.split(r"(?m)^\\[\\[page (\\d+)\\]\\]\\n", text)[1:]:
        if page_text.isdigit():
            page = int(page_text)
            continue
        block = []
        for line in page_text.splitlines() + ["# END"]:
            if HEADING.match(line.strip()):
                body = "\\n".join(block).strip()
                if body:
                    for piece in ([body] if len(body) <= max_chars else by_sentence(body, max_chars)):
                        yield page, section, piece
                block = []
                section = line.lstrip("# ").strip()
            block.append(line)


if __name__ == "__main__":
    sources = read_sources()
    old = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    new, lines = {}, []
    for path in sorted(CLEAN.glob("*.txt")):
        meta = sources.get(path.stem)
        if meta is None:
            print(f"! {path.name} is not in sources.md: add it there or remove the file")
            continue
        text = path.read_text(encoding="utf-8")
        new[meta["id"]] = hashlib.sha256(text.encode()).hexdigest()[:12]
        status = "new" if meta["id"] not in old else ("changed" if old[meta["id"]] != new[meta["id"]] else "unchanged")
        print(f"{meta['id']} {path.name}: {status}")
        for n, (page, section, chunk) in enumerate(chunk_document(text), start=1):
            lines.append({
                "id": f"{meta['id']}-p{page}-c{n}", "doc_id": meta["id"], "title": meta["title"],
                "source": meta["source"], "file": meta["file"], "page": page, "section": section,
                "owner": meta["owner"], "date": meta["date"], "access": meta["access"],
                "doc_hash": new[meta["id"]], "text": chunk,
            })
    for gone in old.keys() - new.keys():
        print(f"{gone}: removed, its chunks are no longer in the index")
    with OUT.open("w", encoding="utf-8") as f:
        f.writelines(json.dumps(line, ensure_ascii=False) + "\\n" for line in lines)
    MANIFEST.write_text(json.dumps(new, indent=2))
    print(f"Wrote {len(lines)} chunks to {OUT.name}")`
      },
      {
        type: "p",
        text: "On Brightline's documents, the first run and a second run with nothing changed printed:"
      },
      {
        type: "code",
        text: `$ python day-10/build_chunks.py
D02 delivery-faq-copy.txt: new
D01 returns-policy-v3.2.txt: new
D03 warranty-guide.txt: new
Wrote 19 chunks to chunks.jsonl
$ python day-10/build_chunks.py   # run again, nothing changed
D02 delivery-faq-copy.txt: unchanged
D01 returns-policy-v3.2.txt: unchanged
D03 warranty-guide.txt: unchanged
Wrote 19 chunks to chunks.jsonl`
      }
    ],
    lab: {
      no: "2.5",
      title: "Save your chunks with metadata",
      questions: [
        {
          q: "Name four things metadata lets you do that text alone can't.",
          a: "Any four of: cite the source and page; filter by access level; know if it's current (date); know who to ask (owner); find and replace a changed document's chunks."
        },
        {
          q: "Why does the builder chunk within pages instead of across them?",
          a: "So that every chunk has exactly one page number for its citation."
        },
        {
          q: "A document's hash has changed. What happens to its chunks, and why not patch only the changed ones?",
          a: "All chunks with that document's doc_id are deleted and rebuilt. When text changes, chunk boundaries shift, so patching single chunks leaves old fragments behind."
        },
        {
          q: "What will the access field be used for later in the course?",
          a: "Filtering search results by what each user may see (3.3), and enforcing access rules (6.2)."
        }
      ],
      blocks: [
        {
          type: "ol",
          start: 1,
          items: [
            "Create day-10/build_chunks.py and run it. Fix any \"not in sources.md\" warnings.",
            "Open chunks.jsonl. Pick three chunks at random and check their page and section against the original document.",
            "Edit one sentence in one cleaned file and run the builder again. Confirm that document, and only that one, shows as changed. Then undo the edit.",
            "Push build_chunks.py, chunks.jsonl and manifest.json."
          ]
        }
      ],
      worksheet: [
        "Chunk 1 · ID, page, section and any corrections",
        "Chunk 2 · ID, page, section and any corrections",
        "Chunk 3 · ID, page, section and any corrections"
      ],
      file: "lab-2-5.md",
      review: "day-10/chunks.jsonl has a source and page on every chunk."
    }
  },
  {
    slug: "summary",
    title: "Key takeaways and quick reference",
    duration: "2:45",
    blocks: [
      {
        type: "h",
        text: "Preparing for the Module 2 checks"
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
            "day-06/sources.md",
            "At least 20 rows, each with a source, owner and date"
          ],
          [
            "day-07/load.py, samples/",
            "The loader and at least one sample output file are present"
          ],
          [
            "day-08/clean.py, before-after note",
            "The cleaner and a note with three before-and-after examples"
          ],
          [
            "day-09/chunking.md",
            "Counts and samples for all three methods"
          ],
          [
            "day-10/chunks.jsonl",
            "Every line is valid JSON with a non-empty source and a page"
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
          "Indexing everything \"to be safe\". More documents means more conflicts and more noise, not more answers. Every document needs a question it answers.",
          "Trusting the loader without looking. Text can come out of a PDF scrambled, out of order or empty, and no error is raised. Open the files.",
          "Losing the page numbers. If [[page N]] markers disappear anywhere in the pipeline, citations become impossible later. Check that a few chunks point to the right page."
        ]
      },
      {
        type: "h",
        text: "Quick reference"
      },
      {
        type: "table",
        head: [
          "Stage",
          "Do",
          "Don't"
        ],
        rows: [
          [
            "Sources",
            "Start from questions; record source, owner, date, access, why",
            "Index a whole drive; keep old versions"
          ],
          [
            "Load",
            "Keep page markers; mark headings; keep table rows together; flag scanned pages",
            "Assume extraction worked without reading the output"
          ],
          [
            "Clean",
            "Drop repeated lines; fix characters; drop exact duplicates; flag near ones",
            "Auto-drop near-duplicates; delete content with broad rules"
          ],
          [
            "Chunk",
            "Compare methods on your own documents; start at a few hundred tokens",
            "Pick a size because a blog post said so"
          ],
          [
            "Metadata",
            "Source and page on every chunk; stable ids; hash every document",
            "Patch single chunks when a document changes"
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
          "Most RAG failures start in the documents, not the model.",
          "Start from the questions people ask, and collect only what answers them.",
          "Every document needs an owner, a date and an access level, or it stays out.",
          "Keep page numbers from the very first step; citations depend on them.",
          "Clean carefully: drop repeated lines and exact duplicates; let a person decide near-duplicates.",
          "Chunking is a trade-off between precision and context. Compare methods on your own documents.",
          "When a document changes, replace all its chunks. Old and new side by side is how assistants quote retired rules."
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
            "\"More documents means better answers.\"",
            "Extra documents add conflicts and noise. A short, owned, current list usually beats a big folder."
          ],
          [
            "\"If the answer is cited, it's right.\"",
            "A citation to a retired policy is still a citation. Grounded isn't the same as current."
          ],
          [
            "\"PDF text extraction just works.\"",
            "It can silently scramble columns, flatten tables, repeat footers, or return nothing for scanned pages."
          ],
          [
            "\"Cleaning is cosmetic.\"",
            "In our example, 12% of a policy's text was footer, repeated into every chunk. That changes what search finds."
          ],
          [
            "\"There's one best chunk size.\"",
            "It depends on your documents and questions. Measure it; Module 3 shows how."
          ],
          [
            "\"Metadata can be added later.\"",
            "Page numbers lost at loading can't be recovered from chunks. Add metadata as you build."
          ]
        ]
      }
    ]
  }
];
