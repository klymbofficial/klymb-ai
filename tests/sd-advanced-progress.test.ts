import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { advancedLesson, advancedSlug, ADVANCED_LESSONS, advancedPractice } from "../src/data/system-design/advanced-practice";
import { advancedViews } from "../src/lib/advanced-course";
import { MAX_ANSWER, PRACTICE_PARTS, mergeSaves, partsOf, readPracticeSave, totalOf } from "../src/lib/advanced-progress";

const all = ADVANCED_LESSONS.map((l) => ({ id: l.id, p: advancedPractice(l.id)! }));
const drawn = all.find(({ p }) => p.en.canvas)!.p.en;
const undrawn = all.find(({ p }) => !p.en.canvas)!.p.en;

test("both languages of a lesson have the same parts, scores and checklist, so progress fits either", () => {
  for (const { id, p } of all) {
    assert.deepEqual(partsOf(p.en), partsOf(p.hi), id);
    for (const part of partsOf(p.en)) assert.equal(totalOf(p.en, part), totalOf(p.hi, part), `${id} ${part}`);
    assert.equal(p.en.design?.checklist.length, p.hi.design?.checklist.length, id);
    assert.deepEqual(p.en.canvas?.parts.toSorted(), p.hi.canvas?.parts.toSorted(), id);
  }
});

test("a finished part is saved with the lesson's own total", () => {
  assert.deepEqual(readPracticeSave(drawn, { part: "quiz", done: true, score: 4, total: 99 }), { part: "quiz", total: 5, done: true, score: 4 });
  assert.deepEqual(readPracticeSave(drawn, { part: "build", done: true }), { part: "build", total: null, done: true });
});

test("a made-up part, score or empty change is refused", () => {
  for (const raw of [null, "quiz", [], {}, { part: "quiz" }, { part: "final", done: true }, { part: "quiz", done: true }, { part: "quiz", done: true, score: 6 }, { part: "quiz", done: true, score: -1 }, { part: "quiz", done: true, score: 2.5 }, { part: "quiz", done: "yes", score: 3 }, { part: "quiz", work: { text: "x" } }]) {
    assert.equal(readPracticeSave(drawn, raw), null, JSON.stringify(raw));
  }
  assert.equal(readPracticeSave(undrawn, { part: "draw", done: true, score: 0 }), null);
});

test("every model drawing can be saved, and a broken board can't", () => {
  for (const { id, p } of all) {
    const c = p.en;
    if (!c.canvas) continue;
    const ids = new Map(c.canvas.model.nodes.map((n, i) => [n.id, `n${i + 1}`]));
    const board = { nodes: c.canvas.model.nodes.map((n) => ({ ...n, id: ids.get(n.id)! })), edges: c.canvas.model.edges.map(([a, b]) => [ids.get(a), ids.get(b)]) };
    assert.ok(readPracticeSave(c, { part: "draw", work: { board } }), id);
  }
  const part = drawn.canvas!.parts[0];
  const node = { id: "n1", part, x: 0.5, y: 0.5 };
  for (const board of [null, { nodes: [node] }, { nodes: [node, node], edges: [] }, { nodes: [{ ...node, part: "robot" }], edges: [] }, { nodes: [{ ...node, x: 2 }], edges: [] }, { nodes: [{ ...node, x: NaN }], edges: [] }, { nodes: [node], edges: [["n1", "n2"]] }]) {
    assert.equal(readPracticeSave(drawn, { part: "draw", work: { board } }), null, JSON.stringify(board));
  }
  assert.ok(readPracticeSave(drawn, { part: "draw", work: { board: { nodes: [], edges: [] } } }), "a cleared board is still a save");
});

test("a written answer keeps its text and ticks, within the box's limit", () => {
  const ticks = drawn.design!.checklist.map(() => true);
  assert.deepEqual(readPracticeSave(drawn, { part: "design", work: { text: "My design", ticks, extra: 1 } })?.work, { text: "My design", ticks });
  assert.deepEqual(readPracticeSave(drawn, { part: "design", work: { draft: "" } })?.work, { draft: "" });
  for (const work of [{ text: "a".repeat(MAX_ANSWER + 1) }, { text: 5 }, { text: "a\u0000" }, { ticks: [true] }, { ticks: ticks.map(() => 1) }]) {
    assert.equal(readPracticeSave(drawn, { part: "design", work }), null);
  }
});

test("changes waiting to be sent keep the newest work and the better score", () => {
  assert.deepEqual(mergeSaves({ part: "quiz", done: true, score: 5 }, { part: "quiz", done: true, score: 2 }), { part: "quiz", done: true, score: 5 });
  assert.deepEqual(mergeSaves({ part: "design", work: { draft: "a" } }, { part: "design", work: { text: "b" } }), { part: "design", work: { text: "b" } });
  assert.deepEqual(mergeSaves({ part: "design", work: { text: "b" } }, { part: "design", done: true }), { part: "design", work: { text: "b" }, done: true });
});

test("the table allows exactly the parts the course has", () => {
  const sql = readFileSync("db/migrations/0149_sd_advanced_practice.sql", "utf8");
  assert.deepEqual([...sql.match(/part in \(([^)]+)\)/)![1].matchAll(/'(\w+)'/g)].map((m) => m[1]), [...PRACTICE_PARTS]);
});

test("the lessons, their saves and their videos all ask who may open the course first", () => {
  const dir = "src/app/(course)/learn/system-design/advanced";
  const before = (file: string, gate: RegExp, read: string) => {
    const code = readFileSync(file, "utf8");
    const at = code.search(gate);
    assert.ok(at > 0 && at < code.lastIndexOf(read), `${file}: ${read}`);
  };
  before(`${dir}/[lesson]/page.tsx`, /access !== true\) return/, "advancedPractice(");
  before(`${dir}/actions.ts`, /advancedAccess\(email\)\) !== true\) return false/, "savePractice(");
  before("src/app/api/advanced-video/[lesson]/route.ts", /access !== true\) return/, "signedLink(");
});

test("every lesson has a link name of its own and a video length", () => {
  assert.equal(new Set(ADVANCED_LESSONS.map((l) => advancedSlug(l.id))).size, 48);
  for (const l of ADVANCED_LESSONS) {
    assert.equal(advancedLesson(advancedSlug(l.id)), l);
    assert.ok(l.minutes >= 7 && l.minutes <= 14, l.id);
  }
  assert.equal(advancedLesson("2.1"), null);
  assert.equal(advancedLesson("9-1"), null);
});

test("a passed quiz finishes a lesson; other parts and a missed quiz only start it", () => {
  const views = advancedViews({ "0.1": { parts: ["quiz"], quiz: 60 }, "0.2": { parts: ["quiz", "notes"], quiz: 40 }, "0.3": { parts: ["warm"], quiz: null } });
  const of = (id: string) => views.find((l) => l.id === id)!;
  assert.equal(views.length, 48);
  assert.deepEqual([of("0.1").done, of("0.2").done, of("0.3").done, of("1.1").done], [true, false, false, false]);
  assert.deepEqual([of("0.1").score, of("0.2").score, of("0.3").score], [60, 40, undefined]);
  assert.equal(of("0.2").parts, 2);
  assert.equal(of("2.10").href, "/learn/system-design/advanced/2-10");
  for (const l of views) assert.equal(l.of, partsOf(advancedPractice(l.id)!.en).length, l.id);
  assert.equal(advancedViews(null).filter((l) => l.done || l.parts).length, 0);
});
