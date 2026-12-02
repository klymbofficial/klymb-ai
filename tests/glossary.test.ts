import { strict as assert } from "node:assert";
import { test } from "node:test";
import { GLOSSARY_EXTRA } from "../src/data/system-design/glossary";
import { glossary, searchGlossary, setLessons } from "../src/lib/course-app";
import { lessonContent } from "../src/lib/sd-lessons";

setLessons(lessonContent(true));

test("the glossary has every day's words plus the basics, once each, A–Z, in both languages", () => {
  for (const lang of ["en", "hi"] as const) {
    const g = glossary(lang);
    const keys = g.map((e) => e.term.toLowerCase());
    assert.equal(new Set(keys).size, keys.length, `${lang}: no word twice`);
    assert.deepEqual(g.map((e) => e.term), [...g].sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" })).map((e) => e.term));
    assert.ok(g.length > 140, `${lang}: ${g.length} words`);
    for (const e of g) assert.ok(e.term && e.what && e.example, `${lang}: ${e.term} is complete`);
  }
});

test("the words asked for are there, taught ones tagged with their day", () => {
  const g = glossary("en");
  const find = (t: string) => g.find((e) => e.term.toLowerCase() === t.toLowerCase());
  for (const t of ["Context", "Embedding", "Token"]) assert.ok(find(t)?.days.length, `${t} is taught on a day`);
  for (const t of ["Tokenization", "Semantic search", "LLM (large language model)"]) assert.deepEqual(find(t)?.days, [], `${t} is a basic`);
});

test("both languages have the same basics", () => {
  assert.deepEqual(GLOSSARY_EXTRA.hi.map((e) => e.term), GLOSSARY_EXTRA.en.map((e) => e.term));
});

test("search finds the term first, then words in the meaning", () => {
  const hits = searchGlossary(glossary("en"), "token");
  assert.ok(hits[0].term.toLowerCase().includes("token"));
  assert.ok(hits.some((e) => !e.term.toLowerCase().includes("token")), "meanings that mention tokens come after");
  assert.equal(searchGlossary(glossary("en"), "  ").length, glossary("en").length);
});
