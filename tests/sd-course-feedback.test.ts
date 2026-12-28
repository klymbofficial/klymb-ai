import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { FEEDBACK_PATH, parseCourseFeedback, summariseFeedback, type CourseFeedbackRow } from "../src/lib/sd-course-feedback";

test("a rating and an answer about Advanced are enough", () => {
  const r = parseCourseFeedback({ rating: 4, advanced: "later" });
  assert.ok(r.ok);
  assert.deepEqual(r.value, { rating: 4, level: null, skillBefore: null, skillNow: null, helped: [], improve: [], improveNote: null, words: null, mayShare: false, advanced: "later" });
});

test("without either of them nothing is saved", () => {
  for (const body of [null, "x", {}, { rating: 4 }, { advanced: "yes" }, { rating: 0, advanced: "yes" }, { rating: 6, advanced: "yes" }, { rating: 4.5, advanced: "yes" }, { rating: "5", advanced: "yes" }, { rating: 5, advanced: "free" }]) {
    assert.equal(parseCourseFeedback(body).ok, false, JSON.stringify(body));
  }
});

test("unknown options are dropped, repeats count once and long text is cut", () => {
  const r = parseCourseFeedback({ rating: 5, advanced: "yes", level: "impossible", skillNow: 9, helped: ["videos", "videos", "hack"], improve: "pace", improveNote: "  ", words: "a".repeat(3000), mayShare: true });
  assert.ok(r.ok);
  assert.deepEqual(r.value.helped, ["videos"]);
  assert.deepEqual(r.value.improve, []);
  assert.equal(r.value.level, null);
  assert.equal(r.value.skillNow, null);
  assert.equal(r.value.improveNote, null);
  assert.equal(r.value.words?.length, 2000);
  assert.equal(r.value.mayShare, true);
});

test("the form's own limits hold on the server too", () => {
  const r = parseCourseFeedback({ rating: 5, advanced: "no", helped: ["videos", "stories", "questions", "drawing", "ai"], improve: ["nothing", "pace"] });
  assert.ok(r.ok);
  assert.equal(r.value.helped.length, 3);
  assert.deepEqual(r.value.improve, ["pace"]);
  const good = parseCourseFeedback({ rating: 5, advanced: "no", improve: ["nothing"] });
  assert.ok(good.ok);
  assert.deepEqual(good.value.improve, ["nothing"]);
});

test("permission to publish needs words, and a real tick", () => {
  const share = (b: object) => { const r = parseCourseFeedback({ rating: 5, advanced: "no", ...b }); assert.ok(r.ok); return r.value.mayShare; };
  assert.equal(share({ mayShare: true, words: " " }), false);
  assert.equal(share({ mayShare: "true", words: "Good" }), false);
});

test("the summary averages only what was answered", () => {
  const row = (o: Partial<CourseFeedbackRow>): CourseFeedbackRow => ({ email: "a@klymb.test", name: null, days_done: 3, rating: 4, level: null, skill_before: null, skill_now: null, helped: [], improve: [], improve_note: null, words: null, may_share: false, advanced: "no", created_at: "", updated_at: "", ...o });
  const s = summariseFeedback([row({ rating: 5, skill_before: 2, skill_now: 4, helped: ["videos"], advanced: "yes" }), row({ rating: 4, skill_now: 1, helped: ["videos", "ai"] })]);
  assert.equal(s.rating, 4.5);
  assert.deepEqual([s.before, s.now], [2, 4]);
  assert.deepEqual(s.helped, [{ label: "Video lessons", value: 2 }, { label: "AI system design", value: 1 }]);
  assert.deepEqual(s.advanced, { yes: 1, later: 0, no: 1 });
  assert.equal(summariseFeedback([]).rating, null);
});

test("the page stays private: not indexed and not in the sitemap", () => {
  assert.match(readFileSync("src/app/(course)/learn/system-design/feedback/page.tsx", "utf8"), /robots: \{ index: false, follow: false \}/);
  assert.ok(!readFileSync("src/app/sitemap.ts", "utf8").includes(FEEDBACK_PATH));
});
