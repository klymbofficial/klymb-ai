import { strict as assert } from "node:assert";
import { test } from "node:test";
import { COURSES } from "../src/data/courses/registry";

test("the Agentic AI Systems course has its eight modules, in order", () => {
  const c = COURSES.find((x) => x.slug === "agentic-ai");
  assert.ok(c, "agentic-ai is missing");
  assert.deepEqual(c.modules.map((m) => m.number), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(new Set(c.modules.map((m) => m.slug)).size, c.modules.length, "two modules share a slug");
});

test("the Data Analyst course lists its sixteen modules in order, and every module has a quiz, an exercise, takeaways and ends with references", () => {
  const c = COURSES.find((x) => x.slug === "data-analyst");
  assert.ok(c, "data-analyst is missing");
  assert.equal(c.modules.length, 16, "data-analyst should have sixteen modules");
  assert.deepEqual(c.modules.map((m) => m.number), c.modules.map((_, i) => i + 1));
  assert.equal(new Set(c.modules.map((m) => m.slug)).size, c.modules.length, "two modules share a slug");
  for (const m of c.modules) {
    const types = m.blocks.map((b) => b.type);
    assert.ok(types.includes("quiz"), `${m.slug} has no quiz`);
    assert.ok(types.includes("exercise"), `${m.slug} has no exercise`);
    assert.ok(types.includes("takeaways"), `${m.slug} has no takeaways`);
    assert.equal(types[types.length - 1], "references", `${m.slug} should end with references`);
  }
});

test("every quiz question's answer points at one of its options", () => {
  for (const c of COURSES) {
    for (const m of c.modules) {
      for (const b of m.blocks) {
        if (b.type !== "quiz") continue;
        for (const q of b.questions) {
          assert.ok(q.answer >= 0 && q.answer < q.options.length, `${c.slug}/${m.slug}: "${q.q.slice(0, 40)}" has an answer outside its options`);
          assert.equal(new Set(q.options).size, q.options.length, `${c.slug}/${m.slug}: "${q.q.slice(0, 40)}" repeats an option`);
        }
      }
    }
  }
});

test("every module's section headings have their own anchors", () => {
  for (const c of COURSES) {
    for (const m of c.modules) {
      const ids = m.blocks.flatMap((b) => (b.type === "h2" ? [b.id] : []));
      assert.ok(ids.length > 0, `${c.slug}/${m.slug} has no sections`);
      assert.equal(new Set(ids).size, ids.length, `${c.slug}/${m.slug} repeats a section anchor`);
    }
  }
});

test("no other brand is left in the course content", () => {
  assert.ok(!/abtalks|app\.klymb/i.test(JSON.stringify(COURSES)), "the course still names ABTalks or app.klymb.ai");
});
