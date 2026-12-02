import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildExport, checkBrief, titleFromPrompt, contrast, outlineToMarkdown, parseGlossary, parseOutline, questionProblem, readQuiz,
  readableOnDark, scriptHash, scriptToText, shuffleOptions, textToScript, VIDEO_BG, type Question,
} from "../src/lib/custom-course/rules";
import { bestPassages, outlineMaterial, passages, rank } from "../src/lib/custom-course/search";

const q = (over: Partial<Question> = {}): Question => ({
  q: "What should you do first when a customer asks for a refund?",
  options: ["Check the receipt date", "Refund at once", "Call your manager", "Ask them to come back"],
  answer: 0,
  explanation: "The policy allows refunds within 30 days, so the date decides.",
  cites: "L4",
  ...over,
});

test("brief: needs a name and a goal; videos and quiz are clamped", () => {
  assert.equal(checkBrief({ goal: "x" }).ok, false);
  assert.equal(checkBrief({ title: "T" }).ok, false);
  const r = checkBrief({ title: " Data basics ", goal: "Handle data", level: "advanced", videos: "99", quiz: { per_lesson: 1, final: "false", pass_mark: 120 } });
  assert.ok(r.ok);
  assert.equal(r.brief.title, "Data basics");
  assert.equal(r.brief.videos, 30);
  assert.deepEqual(r.brief.quiz, { per_lesson: 2, final: false, final_count: 15, pass_mark: 100 });
  assert.equal(checkBrief({ title: "T", goal: "G", level: "expert" }).ok, false);
});

test("brief: an update keeps fields it wasn't sent", () => {
  const base = checkBrief({ title: "A", goal: "B", audience: "Staff", videos: 5 });
  assert.ok(base.ok);
  const r = checkBrief({ goal: "New goal" }, base.brief);
  assert.ok(r.ok);
  assert.equal(r.brief.title, "A");
  assert.equal(r.brief.audience, "Staff");
  assert.equal(r.brief.videos, 5);
  assert.equal(r.brief.goal, "New goal");
});

test("quiz settings default when missing", () => {
  assert.deepEqual(readQuiz(null), { per_lesson: 4, final: true, final_count: 15, pass_mark: 70 });
});

test("glossary: term = meaning | said", () => {
  assert.deepEqual(parseGlossary("KYC = Know your customer | kay why see\n\nbad line\nNPS= Net Promoter Score\n= nothing"), [
    { term: "KYC", meaning: "Know your customer", said: "kay why see" },
    { term: "NPS", meaning: "Net Promoter Score" },
  ]);
});

test("outline: Markdown round trip", () => {
  const o = {
    title: "Refunds",
    lessons: [
      { title: "Why refunds matter", objective: "Explain the policy", covers: "The 30-day rule.", facts: ["30 days", "Receipt needed"], sources: ["policy.pdf", "faq.docx"] },
      { title: "Handling one", objective: "Process a refund", covers: "Step by step.", facts: [], sources: [] },
    ],
  };
  assert.deepEqual(parseOutline(outlineToMarkdown(o)), o);
});

test("outline: edited Markdown with loose notes still reads; no lessons is null", () => {
  const o = parseOutline("# Course\n\n## 1) First\nSome notes here.\nObjective: Do it\n\n## Second\n- a bullet");
  assert.ok(o);
  assert.equal(o.lessons.length, 2);
  assert.equal(o.lessons[0].title, "First");
  assert.equal(o.lessons[0].covers, "Some notes here.");
  assert.equal(o.lessons[1].covers, "- a bullet");
  assert.equal(parseOutline("# Only a title"), null);
});

test("video colours: a dark colour is lightened just enough; a light one is kept", () => {
  const navy = readableOnDark("#0a1f44");
  assert.notEqual(navy, "#0a1f44");
  assert.ok(contrast(navy, VIDEO_BG) >= 4.5);
  assert.equal(readableOnDark("#ffcc00"), "#ffcc00");
});

test("script: text form round trip keeps sources", () => {
  const text = "Welcome to the course.\n\nRefunds last 30 days.\nEDITOR: source: policy.pdf, page 2";
  const lines = textToScript(text);
  assert.deepEqual(lines, [
    { id: "L1", say: "Welcome to the course.", source: "" },
    { id: "L2", say: "Refunds last 30 days.", source: "policy.pdf, page 2" },
  ]);
  assert.equal(scriptToText(lines), text);
  assert.equal(scriptHash(lines), scriptHash(textToScript(text)));
  assert.notEqual(scriptHash(lines), scriptHash(textToScript("Something else.\n\nEntirely.")));
});

test("questions: the checks", () => {
  assert.equal(questionProblem(q()), null);
  assert.equal(questionProblem(q({ options: ["a", "b", "c"] })), "needs four options");
  assert.equal(questionProblem(q({ options: ["Check the receipt date", "All of the above", "x", "y"] })), "banned option");
  assert.equal(questionProblem(q({ answer: 4 })), "answer out of range");
  assert.equal(questionProblem(q({ options: ["Yes", "Yes", "No", "Maybe"] })), "options repeat");
  assert.equal(questionProblem(q({ explanation: "" })), "no explanation");
  assert.equal(questionProblem(q({ options: ["Check the receipt date and the till record and the card used", "No", "Yes", "Maybe"] })), "right answer much longer");
});

test("questions: shuffling keeps the right answer and moves it around", () => {
  const qs = Array.from({ length: 12 }, () => q());
  const out = shuffleOptions(qs, "seed");
  for (const x of out) assert.equal(x.options[x.answer], "Check the receipt date");
  assert.ok(new Set(out.map((x) => x.answer)).size > 1);
  assert.deepEqual(shuffleOptions(qs, "seed"), out);
});

test("exports: GIFT, CSV, answer key and learner copy", () => {
  const course = { title: "Refunds: basics", passMark: 70, lessons: [{ no: 1, title: "Why", questions: [q()] }], final: [q({ q: "=SUM(A1) is a formula?" })] };
  const gift = buildExport("gift", course);
  assert.match(gift, /\$CATEGORY: Refunds\\: basics\/Video 1\\: Why/);
  assert.match(gift, /\{=Check the receipt date ~Refund at once/);
  const csv = buildExport("csv", course);
  assert.equal(csv.trim().split("\n").length, 3);
  assert.match(csv, /"'=SUM\(A1\) is a formula\?"/);
  assert.match(buildExport("key", course), /Answer: A\./);
  assert.doesNotMatch(buildExport("learner", course), /Answer:/);
  assert.deepEqual(JSON.parse(buildExport("json", course)).title, "Refunds: basics");
});

test("search: passages, BM25 and the outline budget", () => {
  const doc = { name: "policy.txt", text: `${"Intro about the company and its stores. ".repeat(30)}\n\nRefunds are allowed within 30 days with a receipt.\n\n${"Opening hours and parking. ".repeat(40)}` };
  const ps = passages(doc, 400);
  assert.ok(ps.length >= 3);
  assert.match(rank(ps, "refund receipt")[0].passage.text, /Refunds are allowed/);
  const best = bestPassages([doc], "refund receipt", 500);
  assert.ok(best.length >= 1 && best.reduce((n, p) => n + p.text.length, 0) <= 500);
  assert.match(outlineMaterial([doc], "refunds", 100_000), /=== policy.txt ===/);
  const short = outlineMaterial([doc], "refunds", 900);
  assert.match(short, /excerpts/);
  assert.match(short, /Refunds are allowed/);
});

test("one message: the goal alone starts a course, named from its first sentence", () => {
  assert.equal(checkBrief({ goal: "Teach our returns policy." }).ok, false);
  const r = checkBrief({ goal: "Teach new store staff our returns and refunds policy, step by step. With examples." }, undefined, true);
  assert.ok(r.ok);
  assert.equal(r.brief.title, "Teach new store staff our returns and refunds policy…");
  assert.equal(titleFromPrompt("Phishing basics"), "Phishing basics");
  assert.equal(checkBrief({ goal: "  " }, undefined, true).ok, false);
});
