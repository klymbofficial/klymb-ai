import { strict as assert } from "node:assert";
import { test } from "node:test";
import { ADVANCED_LESSON_COUNT } from "../src/data/system-design/advanced";
import { ADVANCED_LESSONS, advancedPractice } from "../src/data/system-design/advanced-practice";
import type { Question } from "../src/data/system-design/types";
import { pairKey } from "../src/lib/canvas";
import { shuffledOrder } from "../src/lib/shuffle";

// Every Advanced lesson's practice, so an edit can't ship a question with two
// right answers, a piece with no slot, or an answer that length gives away.
const bestOf = (q: Question) => q.choices.findIndex((c) => c.best);
const all = ADVANCED_LESSONS.map((l) => ({ id: l.id, p: advancedPractice(l.id)! }));

test("every Advanced lesson has its practice, and an unknown one has none", () => {
  assert.equal(all.length, ADVANCED_LESSON_COUNT);
  assert.equal(advancedPractice("../../../../package"), null);
  assert.equal(advancedPractice("9.9"), null);
});

for (const { id, p } of all) {
  test(`${id}: each question has one right answer, the same in both languages`, () => {
    assert.equal(p.en.pre.length, 2);
    assert.equal(p.en.post.length, 5);
    for (const key of ["pre", "post"] as const) {
      assert.deepEqual(p.en[key].map(bestOf), p.hi[key].map(bestOf));
      for (const lang of ["en", "hi"] as const) {
        for (const q of p[lang][key]) {
          assert.equal(q.choices.filter((c) => c.best).length, 1, q.id);
          assert.equal(new Set(q.choices.map((c) => c.text)).size, q.choices.length, q.id);
          assert.ok(q.prompt.trim() && q.choices.every((c) => c.text.trim() && c.why.trim()), q.id);
        }
      }
    }
  });

  for (const lang of ["en", "hi"] as const) {
    test(`${id} (${lang}): picking the longest choice doesn't pass the quiz`, () => {
      const longest = p[lang].post.filter((q) => q.choices.every((c) => c.best || c.text.length < q.choices[bestOf(q)].text.length));
      assert.ok(longest.length <= 2, longest.map((q) => q.id).join(", "));
    });

    test(`${id} (${lang}): the drag and drop, drawing and estimates are consistent`, () => {
      const { build, canvas, estimates } = p[lang];
      assert.ok(build);
      const answers = build.rows.flat().map((s) => build.slots[s].answer);
      const chips = build.chips.map((c) => c.id);
      assert.deepEqual(build.rows.flat().sort(), Object.keys(build.slots).sort());
      assert.equal(new Set(answers).size, answers.length);
      assert.equal(new Set(chips).size, chips.length);
      assert.ok(answers.every((a) => chips.includes(a)));
      assert.ok(chips.length > answers.length, "no decoy");
      assert.notDeepEqual(chips.filter((c) => answers.includes(c)), answers, "the pieces are in the slots' order");
      for (const s of Object.values(build.slots)) assert.ok(!s.role.includes(": "), s.role);
      for (const e of estimates ?? []) assert.ok(e.answer > 0 && e.tolerance > 0 && e.working.length > 0, e.id);
      if (!canvas) return;
      const part = new Map(canvas.model.nodes.map((n) => [n.id, n.part]));
      for (const n of canvas.model.nodes) assert.ok(canvas.parts.includes(n.part), n.part);
      for (const [a, b] of canvas.model.edges) assert.ok(canvas.why[pairKey(part.get(a)!, part.get(b)!)]?.trim(), `${a}>${b}`);
    });

    test(`${id} (${lang}): it's self-paced, with no day or price in it`, () => {
      assert.equal(JSON.stringify(p[lang]).match(/.{0,40}(mock interview|(?<!-)\bfree\b|\bDay \d|—)/i)?.[0], undefined);
    });
  }
}

test("the right answers are spread across A to D", () => {
  const seats = [0, 0, 0, 0];
  for (const { p } of all) for (const q of p.en.post) seats[shuffledOrder(q.id, 4).indexOf(bestOf(q))]++;
  for (const n of seats) assert.ok(n / seats.reduce((a, b) => a + b) < 0.35, seats.join(" "));
});
