import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { aboutTime, courseNext, courseProgress, passCompletes } from "../src/lib/trust-ops/next-step";
import { minutesFrom, readMinutes, readingOrder } from "../src/data/trust-ops/lessons";
import { meaningOf } from "../src/data/trust-ops/glossary";
import { CATEGORIES, METHODS, NOT_AI } from "../src/data/trust-ops/labs-1-6";
import { HOME_WALK, LAB_HUNT_WALK, LAB_INSPECT_WALK, LAB_MISSION_WALK, LAB_REVEAL_WALK, LESSON_WALK, MODULE_WALK, WALK } from "../src/data/trust-ops/walkthroughs";
import { test } from "node:test";
import { assessment17A, assessment17B, assessmentForm } from "../src/data/trust-ops/assessment-1-7";
import { TRUST_OPS_LABS, TRUST_OPS_MODULES, courseStanding, labsForMedia, moduleNeeds, trustOpsLab, trustOpsModule, type Attempt } from "../src/data/trust-ops/course";
import { FINAL_PASS, finalAssessment } from "../src/data/trust-ops/final";
import { buildModuleDetail } from "../src/lib/company/person-detail";
import type { Lab, Task } from "../src/data/trust-ops/types";
import { labHasFile, mediaOf } from "../src/lib/trust-ops/media";
import { allTasks, baseRate, calibrationOf, kappa, parseNumber, percentOf, publicLab, readAnswers, scoreLab, surgeCost, tagShare, wilson, type Answers } from "../src/lib/trust-ops/scoring";

/** The answers that match every key exactly; records filled to the model's length. */
function perfect(lab: Lab): Answers {
  const out: Answers = {};
  for (const t of allTasks(lab)) out[t.id] = answerFor(t);
  return out;
}
function answerFor(t: Task): Answers[string] {
  switch (t.kind) {
    case "tag": return [...t.key];
    case "sort": return Object.fromEntries(Object.entries(t.key).map(([k, v]) => [k, { bucket: v }]));
    case "number": return String(t.key);
    case "choice": return t.key;
    case "record": return Object.fromEntries(t.fields.map((f) => [f.id, `${f.mustMention?.[0] ?? ""} ${"x".repeat(f.min)}`]));
  }
}

test("ten labs, each with a unique number and slug", () => {
  assert.equal(TRUST_OPS_LABS.length, 10);
  assert.equal(new Set(TRUST_OPS_LABS.map((l) => l.no)).size, 10);
  assert.equal(new Set(TRUST_OPS_LABS.map((l) => l.slug)).size, 10);
  for (const l of TRUST_OPS_LABS) assert.equal(l.slug, l.no.replace(".", "-"));
});

/** Everything scored: the labs, the module checks, both assessment forms and the final. */
const SCORED: Lab[] = [...TRUST_OPS_LABS, ...TRUST_OPS_MODULES.map((m) => m.check), assessment17A, assessment17B, finalAssessment];

for (const lab of SCORED) {
  test(`${lab.title} (${lab.no}${lab.form ? ` form ${lab.form}` : ""}): keys point at real options, ids are unique, every rule has tasks`, () => {
    const tasks = allTasks(lab);
    assert.equal(new Set(tasks.map((t) => t.id)).size, tasks.length, "task ids repeat");
    for (const t of tasks) {
      if (t.kind === "tag") for (const k of t.key) assert.ok(t.options.some((o) => o.id === k), `${t.id}: ${k}`);
      if (t.kind === "choice") {
        assert.ok(t.options.some((o) => o.id === t.key), `${t.id}: ${t.key}`);
        assert.ok(!t.critical?.includes(t.key), `${t.id}: the key is critical`);
      }
      if (t.kind === "sort") {
        assert.deepEqual(Object.keys(t.key).sort(), t.items.map((i) => i.id).sort(), `${t.id}: every item keyed`);
        for (const b of Object.values(t.key)) assert.ok(t.buckets.some((x) => x.id === b), `${t.id}: ${b}`);
      }
      // Notes worth no points (Lab 1.6's case log) have no model answer.
      if (t.kind === "record" && t.points !== 0) assert.ok(t.model.length > 0, `${t.id}: model answer`);
    }
    for (const r of lab.pass) assert.ok(r.group === "*" || tasks.some((t) => t.group === r.group) || !!r.bothRight?.every((id) => tasks.some((t) => t.id === id && t.kind === "sort")), `rule ${r.group}`);
  });

  test(`${lab.title} (${lab.no}${lab.form ?? ""}): perfect answers pass with full marks, empty answers fail`, () => {
    const right = scoreLab(lab, readAnswers(lab, perfect(lab)));
    assert.equal(right.passed, true, JSON.stringify(right.rules));
    assert.equal(right.score, right.max);
    assert.equal(percentOf(right), 100);
    const none = scoreLab(lab, {});
    assert.equal(none.passed, false);
    assert.equal(none.score, 0);
  });

  test(`${lab.title} (${lab.no}${lab.form ?? ""}): the browser copy carries no key, explanation or model answer`, () => {
    const text = JSON.stringify(publicLab(lab));
    assert.ok(!/"(key|why|critical|model|itemWhy)":/.test(text));
  });
}

test("readAnswers drops what doesn't fit the lab", () => {
  const lab = TRUST_OPS_LABS[0];
  const got = readAnswers(lab, { "hunt-method": { H9: { bucket: "inpaint", confidence: "huge" }, H99: { bucket: "gan" }, H3: { bucket: "nope" } }, "a-s6": ["A1", "Z9", "A1"], nope: "x" });
  assert.deepEqual(got, { "hunt-method": { H9: { bucket: "inpaint" } }, "a-s6": ["A1"] });
  assert.deepEqual(readAnswers(lab, "junk"), {});
});

test("a critical choice fails the lab whatever the score", () => {
  const lab = TRUST_OPS_LABS.find((l) => l.no === "3.5")!;
  const a = perfect(lab);
  a.c1 = "strong";
  const r = scoreLab(lab, readAnswers(lab, a));
  assert.equal(r.critical, true);
  assert.equal(r.passed, false);
});

test("tags score by overlap with the key", () => {
  assert.equal(tagShare(["I1", "I4"], ["I1", "I4"]), 1);
  assert.equal(tagShare([], ["I1"]), 0);
  assert.equal(tagShare(["I1", "I2"], ["I1"]), 2 / 3);
  assert.equal(tagShare([], []), 1);
});

test("numbers are read leniently", () => {
  assert.equal(parseNumber(" 55.6 %"), 55.6);
  assert.equal(parseNumber("2,0"), 2);
  assert.equal(parseNumber("$3,000"), 3000);
  assert.equal(parseNumber("1,540"), 1540);
  assert.equal(parseNumber("3.0x"), 3);
  assert.equal(parseNumber("abc"), null);
});

test("calculators reproduce the outline's worked examples", () => {
  const br = baseRate(1000, 0.02, 0.95, 0.05);
  assert.equal(Math.round(br.trueFlags), 19);
  assert.equal(Math.round(br.falseFlags), 50 - 1);
  assert.equal(Math.round((1 - br.rightShare) * 100), 72);
  const w = wilson(6, 300);
  assert.equal(Math.round(w.low * 1000) / 10, 0.9);
  assert.equal(Math.round(w.high * 1000) / 10, 4.3);
  assert.equal(Math.round(kappa(12, 2, 3, 13) * 100) / 100, 0.67);
  assert.deepEqual(surgeCost(60000, 0.12, 0.002, 0.4, 60), { cost: 3000, humanItems: 7200, reviewers: 120 });
});

test("lab 1.6 matches the Drive lab: inspect six methods, then a blind hunt of nine, 6 of 9 to pass", () => {
  const lab = TRUST_OPS_LABS.find((l) => l.no === "1.6")!;
  assert.equal(lab.sections[0].cases?.length, 6);
  const methods = allTasks(lab).find((t) => t.id === "hunt-method");
  const buckets = allTasks(lab).find((t) => t.id === "hunt-bucket");
  assert.ok(methods?.kind === "sort" && methods.items.length === 9 && methods.items.every((i) => i.files?.length));
  assert.ok(buckets?.kind === "sort" && buckets.items.length === 9);
  // Decoys: two items are not AI at all.
  assert.equal(Object.values(methods.key).filter((m) => m === "none").length, 2);
  assert.deepEqual(lab.pass.map((p) => [p.need, p.bothRight]), [[66, ["hunt-method", "hunt-bucket"]]]);
  // Every hunt item that has versions has three, and each sample offers three inputs (as lab.html does).
  assert.ok(methods.items.filter((i) => i.variants).every((i) => i.variants!.length === 3));
  assert.ok(lab.sections[0].cases!.every((c) => c.inputs?.length === 3));
});

test("lab 1.6: an item counts only when method and category are both right; 6 of 9 passes", () => {
  const lab = TRUST_OPS_LABS.find((l) => l.no === "1.6")!;
  const methods = allTasks(lab).find((t) => t.id === "hunt-method")!;
  const buckets = allTasks(lab).find((t) => t.id === "hunt-bucket")!;
  assert.ok(methods.kind === "sort" && buckets.kind === "sort");
  const ids = methods.items.map((i) => i.id);
  // Methods right on items 1–7, categories right on items 3–9: both right on 5 only.
  const answers = (mRight: number[], bRight: number[]) => ({
    "s6-next": "callback",
    "hunt-method": Object.fromEntries(ids.map((id, i) => [id, { bucket: mRight.includes(i) ? methods.key[id] : "gan" === methods.key[id] ? "voice" : "gan" }])),
    "hunt-bucket": Object.fromEntries(ids.map((id, i) => [id, { bucket: bRight.includes(i) ? buckets.key[id] : buckets.key[id] === "authentic" ? "crude" : "authentic" }])),
  });
  const five = scoreLab(lab, readAnswers(lab, answers([0, 1, 2, 3, 4, 5, 6], [2, 3, 4, 5, 6, 7, 8])));
  assert.equal(five.rules[0].got, 5);
  assert.equal(five.passed, false);
  const six = scoreLab(lab, readAnswers(lab, answers([0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5])));
  assert.equal(six.rules[0].got, 6);
  assert.equal(six.passed, true);
  // The per-item explanation reaches the learner only with the result.
  const part = six.tasks.find((t) => t.id === "hunt-method")!.parts![0];
  assert.ok(part.why && part.want);
});

test("confidence feedback names sure-but-wrong and unsure-but-right items", () => {
  const lab = TRUST_OPS_LABS.find((l) => l.no === "1.6")!;
  const sort = allTasks(lab).find((t) => t.id === "hunt-method")!;
  assert.ok(sort.kind === "sort");
  const ans = { H7: { bucket: "diffusion", confidence: "high" }, H1: { bucket: "voice", confidence: "low" }, H2: { bucket: "none", confidence: "high" } };
  assert.equal(calibrationOf(sort, ans), "Confidence: High confidence on 1 you got wrong (H7); Low confidence on 1 you got right (H1).");
  assert.equal(calibrationOf(sort, { H2: { bucket: "none", confidence: "high" } }), "Confidence: well matched. Every high-confidence call was right.");
  assert.equal(calibrationOf(sort, {}), "You gave no confidence ratings.");
});

test("assessment 1.7: two forms of 20 + 10 items, both parts needed, the key hidden, forms alternate", () => {
  for (const f of [assessment17A, assessment17B]) {
    const [a, b] = allTasks(f);
    assert.ok(a.kind === "sort" && a.items.length === 20 && b.kind === "sort" && b.items.length === 10);
    assert.equal(f.hideKey, true);
    assert.equal(f.limitMinutes, 25);
    assert.deepEqual(f.pass.map((p) => [p.group, p.need]), [["category", 75], ["method", 70]]);
    // 15 of 20 and 6 of 10 is not a pass: both parts are needed.
    const ans = perfect(f);
    const partB = ans["part-b"] as Record<string, { bucket: string }>;
    for (const id of Object.keys(partB).slice(0, 4)) partB[id] = { bucket: partB[id].bucket === "gan" ? "voice" : "gan" };
    assert.equal(scoreLab(f, readAnswers(f, ans)).passed, false);
  }
  assert.equal(assessmentForm(0).form, "A");
  assert.equal(assessmentForm(1).form, "B");
  assert.equal(assessmentForm(2).form, "A");
  assert.deepEqual(labsForMedia("1-7").map((l) => l.form), ["A", "B"]);
  assert.ok(labHasFile(assessment17B, "b-a19-spec.png"));
});

test("eight modules, each with a check of 8 questions; the final opens the certificate at 70%, 3 tries", () => {
  assert.equal(TRUST_OPS_MODULES.length, 8);
  TRUST_OPS_MODULES.forEach((m, i) => {
    assert.equal(m.no, i + 1);
    assert.equal(m.check.no, `check-${m.no}`);
    assert.equal(allTasks(m.check).length, 8);
    assert.equal(trustOpsLab(m.check.slug), m.check);
    assert.ok(m.notes.length >= 4 && m.takeaways.length >= 3);
  });
  assert.equal(finalAssessment.tries, 3);
  assert.equal(finalAssessment.hideKey, true);
  assert.equal(FINAL_PASS, 70);
  assert.equal(trustOpsLab("final"), finalAssessment);
  assert.equal(trustOpsLab("1-7"), assessment17A);
});

const at = (n: number) => new Date(Date.UTC(2026, 11, 17, 9, n)).toISOString();
const pass = (lab: string, n: number, score = 90): Attempt => ({ lab, score, passed: true, at: at(n) });
const fail = (lab: string, n: number, score = 40): Attempt => ({ lab, score, passed: false, at: at(n) });

test("standing: modules open in order; Module 1 needs its check and the assessment; the final opens after all eight", () => {
  let s = courseStanding([]);
  assert.deepEqual(s.modules.map((m) => m.open), [true, false, false, false, false, false, false, false]);
  s = courseStanding([pass("check-1", 1)]);
  assert.equal(s.modules[0].complete, false, "1.7 still needed");
  assert.equal(s.modules[1].open, false);
  s = courseStanding([pass("check-1", 1), fail("1.7", 2), pass("1.7", 3), pass("1.6", 4)]);
  assert.equal(s.modules[0].complete, true);
  assert.equal(s.modules[0].completedAt, at(3));
  assert.equal(s.modules[1].open, true);
  assert.deepEqual(s.modules[0].assessment, { best: 90, tries: 2, passed: true });
  const all = [pass("1.7", 0), ...TRUST_OPS_MODULES.map((m) => pass(`check-${m.no}`, m.no))];
  s = courseStanding(all);
  assert.equal(s.done, 8);
  assert.equal(s.final.open, true);
  assert.equal(s.final.left, 3);
  s = courseStanding([...all, fail("final", 20, 60), fail("final", 21, 65)]);
  assert.deepEqual([s.final.tries, s.final.left, s.final.best, s.final.passedAt], [2, 1, 65, null]);
  s = courseStanding([...all, fail("final", 20, 60), pass("final", 21, 80)]);
  assert.equal(s.final.passedAt, at(21));
});

test("admin detail: a module is done when everything it needs passed; the final's tries in order", () => {
  const d = buildModuleDetail({
    modules: TRUST_OPS_MODULES, needs: moduleNeeds, names: (n) => n,
    attempts: [fail("check-1", 1, 50), pass("check-1", 2, 88), pass("1.7", 3, 80), fail("check-2", 4), fail("final", 5, 55)],
    finalNo: "final", finalMark: 70, finalTries: 3, assignedAt: at(0),
  });
  assert.equal(d.unit, "module");
  assert.deepEqual(d.units.slice(0, 3).map((u) => [u.id, u.state, u.score, u.tries]), [["1", "done", 88, 2], ["2", "tried", 40, 1], ["3", "todo", null, 0]]);
  assert.deepEqual(d.final?.attempts.map((a) => [a.no, a.score]), [[1, 55]]);
});

test("lab media: only named media files, kind by extension", () => {
  assert.deepEqual(mediaOf("x02.jpg"), { kind: "image", type: "image/jpeg" });
  assert.equal(mediaOf("s7.m4a")?.kind, "audio");
  assert.equal(mediaOf("s6.mp4")?.kind, "video");
  for (const bad of ["../x.jpg", "X02.jpg", "x02.exe", "x02", ".jpg", "a/b.png"]) assert.equal(mediaOf(bad), null, bad);
});

for (const lab of SCORED) {
  test(`${lab.title} (${lab.no}${lab.form ?? ""}): media files are servable, unique and named without giving the answer away`, () => {
    // Lab 1.6's "Pick and inspect" samples are labelled on purpose; everything else is judged blind.
    const blind = lab.sections.filter((s) => s.title !== "Pick and inspect");
    const names = [
      ...blind.flatMap((s) => s.cases ?? []).flatMap((c) => c.files ?? []),
      ...blind.flatMap((s) => s.tasks).flatMap((t) => (t.kind === "sort" ? t.items.flatMap((i) => i.files ?? []) : [])),
    ].map((f) => f.name);
    assert.equal(new Set(names).size, names.length);
    for (const n of names) {
      assert.ok(mediaOf(n), n);
      assert.ok(labHasFile(lab, n));
      assert.ok(!/fake|real|ai|synth|edit|gan|swap|clone|diffus|inpaint|lip|authentic|crude/.test(n), `${n} hints at the answer`);
    }
    assert.equal(labHasFile(lab, "not-listed.jpg"), false);
  });
}

test("no test can be passed by always picking the same option", () => {
  const tests: Lab[] = [...TRUST_OPS_MODULES.map((m) => m.check), finalAssessment];
  for (const lab of tests) {
    const tasks = lab.sections.flatMap((s) => s.tasks).filter((t) => t.kind === "choice");
    for (const pick of ["a", "b", "c", "d"]) {
      const right = tasks.filter((t) => t.kind === "choice" && t.key === pick).length;
      assert.ok(right / tasks.length < 0.7, `${lab.no}: always "${pick}" gets ${right} of ${tasks.length}`);
    }
  }
});

test("the shuffle keeps every right answer and is the same every time", () => {
  const before = TRUST_OPS_MODULES.map((m) => JSON.stringify(m.check.sections));
  for (const m of TRUST_OPS_MODULES) {
    for (const t of m.check.sections[0].tasks) {
      assert.equal(t.kind, "choice");
      if (t.kind === "choice") assert.ok(t.options.some((o) => o.id === t.key), `${m.check.no} ${t.id}`);
    }
  }
  assert.deepEqual(TRUST_OPS_MODULES.map((m) => JSON.stringify(m.check.sections)), before);
});

test("the person panel shows each video watched and workbook read", () => {
  const d = buildModuleDetail({
    modules: TRUST_OPS_MODULES, needs: moduleNeeds, names: (l) => l,
    attempts: [], steps: [{ module: 2, step: "video", at: "2026-12-17T08:00:00Z" }, { module: 2, step: "workbook", at: "2026-12-17T09:00:00Z" }],
    finalNo: "final", finalMark: FINAL_PASS, finalTries: 3, assignedAt: null,
  });
  assert.equal(d.units[1].watchedAt, "2026-12-17T08:00:00.000Z");
  assert.equal(d.units[0].watchedAt, null);
  assert.deepEqual(d.events.map((e) => e.text), ["Module 2: read the workbook", "Module 2: watched the video"]);
  assert.equal(d.units[1].state, "todo");
});

test("lessons: every lesson has a reading time, and a module's time left shrinks as you read", () => {
  for (const m of TRUST_OPS_MODULES) {
    const order = readingOrder(m.no);
    assert.ok(order.every((l) => readMinutes(l) >= 1));
    assert.equal(minutesFrom(m.no), order.reduce((n, l) => n + readMinutes(l), 0));
    assert.ok(minutesFrom(m.no, order.at(-1)!.no) < minutesFrom(m.no));
  }
});

test("plain-word help: the four categories, every method, Not AI and confidence have a meaning", () => {
  for (const l of [...CATEGORIES, ...METHODS, NOT_AI].map((c) => c.label)) assert.ok(meaningOf(l), l);
  for (const l of ["High", "Medium", "Low"]) assert.ok(meaningOf(l), l);
  assert.equal(meaningOf("Something else"), null);
});

test("walkthroughs: every step points at something a course page marks with data-walk", () => {
  const dir = "src/components/company/learn/trust-ops";
  const source = readdirSync(dir).map((f) => readFileSync(`${dir}/${f}`, "utf8")).join("\n");
  const all = [HOME_WALK, MODULE_WALK, LESSON_WALK, LAB_MISSION_WALK, LAB_INSPECT_WALK, LAB_HUNT_WALK, LAB_REVEAL_WALK].flat();
  for (const s of all) if (s.target) assert.ok(source.includes(`"${s.target}"`), s.target);
  assert.ok(new Set(Object.values(WALK)).size === Object.values(WALK).length);
});

// A learner's standings, the way the course pages build them from attempts (trust-ops-data's standings() is server-only).
const standingsOf = (attempts: Attempt[]) => Object.fromEntries([...new Set(attempts.map((x) => x.lab))].map((no) => {
  const mine = attempts.filter((x) => x.lab === no);
  return [no, { lab: no, tries: mine.length, best: Math.max(...mine.map((x) => x.score)), passedAt: mine.find((x) => x.passed)?.at ?? null, lastAt: mine.at(-1)!.at, attempts: mine }];
}));
const video = (module: number) => ({ module, step: "video" as const, at: at(0) });
const nextFor = (attempts: Attempt[], steps: ReturnType<typeof video>[]) => courseNext({ company: "acme" }, courseStanding(attempts), standingsOf(attempts), steps, (d) => d.slice(0, 10));

test("next step: video, then reading, then the tests in order, then the next module, then the final", () => {
  let n = nextFor([], []);
  assert.equal(n.label, "Watch the Module 1 video");
  assert.equal(n.href, "/org/acme/learning/content-integrity/modules/1#video");
  n = nextFor([], [video(1)]);
  assert.match(n.label!, /^Start reading: 1\.1 /);
  assert.equal(n.reading, true);
  // Once a test is tried, reading is behind you: the first test not passed is next.
  n = nextFor([fail("1.7", 1)], [video(1)]);
  assert.equal(n.label, "Take the Module 1 assessment");
  n = nextFor([pass("1.7", 1)], [video(1)]);
  assert.equal(n.label, `Take the ${trustOpsModule(1)!.check.title}`);
  n = nextFor([pass("1.7", 1), pass("check-1", 2)], [video(1)]);
  assert.equal(n.module, 2);
  assert.equal(n.label, "Watch the Module 2 video");
  const allModules = TRUST_OPS_MODULES.flatMap((m, i) => [...(m.no === 1 ? [pass("1.7", 0)] : []), pass(m.check.no, i + 1)]);
  n = nextFor(allModules, []);
  assert.equal(n.label, "Take the final");
  n = nextFor([...allModules, fail("final", 20)], []);
  assert.equal(n.label, "Try the final again");
  n = nextFor([...allModules, pass("final", 21, 79)], []);
  assert.equal(n.label, "View your certificate");
  assert.match(n.meta, /79%/);
});

test("progress: nothing done is 0% with hours left; a complete module counts in full; all done is 100% with nothing left", () => {
  const sl = (a: Attempt[]) => standingsOf(a);
  let p = courseProgress(courseStanding([]), sl([]), []);
  assert.equal(p.percent, 0);
  assert.match(p.left!, /^About \d+ h/);
  const one = [pass("1.7", 1), pass("check-1", 2)];
  p = courseProgress(courseStanding(one), sl(one), []);
  assert.equal(p.percent, Math.round((3 / (8 + 9 + 1)) * 100));
  const all = [...TRUST_OPS_MODULES.flatMap((m, i) => [...(m.no === 1 ? [pass("1.7", 0)] : []), pass(m.check.no, i + 1)]), pass("final", 30)];
  p = courseProgress(courseStanding(all), sl(all), []);
  assert.deepEqual(p, { percent: 100, left: null });
  assert.equal(aboutTime(5), "About 10 min");
  assert.equal(aboutTime(64), "About 1 h");
  assert.equal(aboutTime(200), "About 3 h 20 min");
});

test("a pass completes a module only when it is the last required test of it, and the final completes the course", () => {
  const check1 = trustOpsModule(1)!.check, check3 = trustOpsModule(3)!.check;
  const done = (a: Attempt[], lab: Lab, final = false) => passCompletes(lab, courseStanding(a), standingsOf(a), final);
  // Module 1: the check alone doesn't finish it while the assessment is still open, and vice versa.
  assert.equal(done([], check1), null);
  assert.equal(done([], assessment17A), null);
  assert.deepEqual(done([pass("1.7", 1)], check1), { title: "Module 1 complete", body: `Module 2 · ${trustOpsModule(2)!.title} is open now.` });
  assert.equal(done([pass("check-1", 1)], assessment17A)?.title, "Module 1 complete");
  // Already complete: nothing new to celebrate. Labs never complete a module.
  assert.equal(done([pass("1.7", 1), pass("check-1", 2)], check1), null);
  assert.equal(done([], TRUST_OPS_LABS[0]), null);
  assert.equal(done([], check3)?.title, "Module 3 complete");
  assert.match(done([], trustOpsModule(8)!.check)!.body, /final assessment is open/);
  assert.equal(done([], finalAssessment, true)?.title, "Course complete!");
  assert.equal(done([pass("final", 1)], finalAssessment, true), null);
});
