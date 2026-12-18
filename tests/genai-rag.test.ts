import { strict as assert } from "node:assert";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { afterModule, home, mediaSlug, modules, sectionHref } from "../src/app/course-preview/genai-rag/course";
import { serveCourseFile } from "../src/lib/company/genai-rag-media";

import { activities, activity } from "../src/data/genai-rag/questions";
import { genaiLabs, genaiModules } from "../src/data/genai-rag/catalog";
import { progressOf, type Step } from "../src/data/genai-rag/progress";
import { allTasks, publicLab, readAnswers, scoreLab } from "../src/lib/trust-ops/scoring";
import type { Attempt } from "../src/data/trust-ops/course";
import { assignableCourse } from "../src/lib/company/upskill-course";

const media = join(process.cwd(), "course-media", "genai-rag");

test("Gen AI course follows the workbook order with independent practice sheets", () => {
  assert.deepEqual(modules.map(unit => unit.id), ["1", "2", "3", "4", "5", "6"]);
  const hrefs = new Set<string>();
  for (const { id, sections } of modules) {
    assert.equal(sections[0].slug, "overview");
    assert.equal(sections.at(-1)?.slug, "summary");
    assert.equal(sections.length, id === "6" ? 5 : 7);
    for (const [index, section] of sections.entries()) {
      const href = sectionHref(id, section.slug);
      assert.ok(!hrefs.has(href) && section.blocks.length > 0, href);
      hrefs.add(href);
      if (index === 0 || index === sections.length - 1) continue;
      const no: string = `${id}.${index}`;
      assert.equal(section.slug, no.toLowerCase().replace(".", "-"));
      const { lab } = section;
      assert.ok(lab && lab.no === no && lab.review && lab.worksheet.length > 0, no);
      assert.ok(lab.worksheet.every(prompt => prompt.trim()), no);
      assert.equal(new Set(lab.worksheet).size, lab.worksheet.length, no);
      assert.ok(lab.blocks.length && lab.questions?.length === 4, no);
      assert.ok(lab.questions.every(({ q, a }) => q.trim() && a.trim()), no);
    }
  }
});

test("The capstone PDF is unavailable and Module 6 leads directly to the final", async () => {
  const request = new Request("http://localhost" + home + "/media/capstone/workbook.pdf");
  assert.equal((await serveCourseFile(request, ["capstone", "workbook.pdf"])).status, 404);
  assert.equal(afterModule(5, home)?.href, home + "/modules/6");
  assert.equal(afterModule(6, home)?.href, home + "/labs/final");
});

test("Each recorded section has its own video, poster and ordered captions", () => {
  const videos = new Set(["introduction"]);
  for (const { id, sections } of modules) {
    assert.ok(statSync(join(media, mediaSlug(id, "workbook.pdf"))).size > 0);
    for (const section of sections) {
      const file = mediaSlug(id, section.slug);
      assert.equal(Boolean(section.duration), id !== "6", file);
      if (!section.duration) continue;
      assert.ok(!videos.has(file), file);
      videos.add(file);
    }
  }
  for (const video of videos) {
    const base = join(media, video);
    assert.ok(statSync(base + ".mp4").size > 0 && statSync(base + ".jpg").size > 0, video);
    const captions = readFileSync(base + ".vtt", "utf8");
    assert.ok(captions.startsWith("WEBVTT"), video);
    let previous = "";
    for (const [, start, end] of captions.matchAll(/^([\d:.]+) --> ([\d:.]+)\r?$/gm)) {
      assert.ok(start >= previous && start < end, video);
      previous = end;
    }
    assert.ok(previous, video);
  }
});

test("Gen AI labs require five valid responses without a mark, assignments pass at 7/10", () => {
  assert.equal(assignableCourse("genai-rag")?.slug, "genai-rag");
  assert.equal(activities.length, 28 + 6 + 1);
  const prompts = new Set<string>();
  for (const lab of activities) {
    const questions = allTasks(lab);
    assert.equal(questions.length, lab.kind === "final" ? 30 : lab.kind === "lab" ? 5 : 10);
    const safe = publicLab(lab);
    for (const t of safe.sections.flatMap(s => s.tasks)) {
      assert.ok(!("key" in t) && !("why" in t));
    }
    const answers = (right: number) => Object.fromEntries(questions.map((t, i) => {
      assert.ok(t.kind === "choice");
      return [t.id, i < right ? t.key : t.options.find(o => o.id !== t.key)!.id];
    }));
    for (const t of questions) {
      assert.ok(t.kind === "choice" && t.why && t.options.some(o => o.id === t.key));
      assert.equal(new Set(t.options.map(o => o.label)).size, 4);
      assert.ok(!prompts.has(t.prompt), t.prompt);
      prompts.add(t.prompt);
    }
    if (lab.kind === "lab") {
      assert.deepEqual(lab.pass, []);
      const wrong = answers(0);
      assert.equal(Object.keys(readAnswers(lab, wrong)).length, 5);
      wrong[questions[0].id] = "invalid";
      assert.equal(Object.keys(readAnswers(lab, wrong)).length, 4);
      continue;
    }
    const minimum = lab.kind === "final" ? 21 : 7;
    assert.equal(scoreLab(lab, answers(minimum - 1)).passed, false);
    assert.equal(scoreLab(lab, answers(minimum)).passed, true);
  }
});

test("Gen AI assignments lock until all required labs, then unlock the next module and final in order", () => {
  const attempts: Attempt[] = [];
  const steps: Step[] = [];
  const at = new Date().toISOString();
  for (const { no } of genaiModules) {
    const check = "check-" + no;
    assert.ok(progressOf(attempts, steps).open(no));
    assert.ok(!progressOf(attempts, steps).open(no + 1));
    const unit = modules[no - 1];
    assert.deepEqual(unit.sections.slice(1, -1).map(s => s.lab?.no), genaiLabs(no));
    for (const number of genaiLabs(no)) {
      assert.ok(!progressOf(attempts, steps).canAttempt(no, check));
      const lab = activity(number.replace(".", "-"));
      assert.equal(lab?.module, no);
      steps.push({ module: no, step: "lab:" + lab!.slug, at });
    }
    assert.ok(progressOf(attempts, steps).canAttempt(no, check));
    attempts.push({ lab: check, score: 60, passed: false, at });
    assert.ok(!progressOf(attempts, steps).open(no + 1));
    assert.ok(!progressOf(attempts, steps).canAttempt(6, "final"));
    attempts.push({ lab: check, score: 70, passed: true, at });
  }
  assert.equal(progressOf(attempts, steps).done, 6);
  const base = "/org/example/learning/genai-rag";
  assert.equal(afterModule(6, base, progressOf(attempts, steps))?.href, base + "/labs/final");
  const fail = { lab: "final", score: 60, passed: false, at };
  for (let n = 0; n < 3; n++) {
    assert.ok(progressOf(attempts, steps).canAttempt(6, "final"));
    attempts.push(fail);
  }
  assert.ok(!progressOf(attempts, steps).canAttempt(6, "final"));
  assert.equal(afterModule(6, base, progressOf(attempts, steps)), null);
  attempts.pop();
  attempts.push({ ...fail, score: 70, passed: true });
  const p = progressOf(attempts, steps);
  assert.ok(p.certified && !p.canAttempt(6, "final"));
  assert.equal(afterModule(6, base, p)?.href, base + "/certificate");
});
