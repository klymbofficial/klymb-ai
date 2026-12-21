import { strict as assert } from "node:assert";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { home, modules } from "../src/app/course-preview/agentic-ai/course";
import { afterModule, mediaSlug, modulesFor } from "../src/app/course-preview/genai-rag/course";
import { AGENTIC, GENAI, courseInfo, genaiLabs } from "../src/data/genai-rag/catalog";
import { activity, agenticActivities } from "../src/data/genai-rag/questions";
import { serveCourseFile } from "../src/lib/company/genai-rag-media";
import { assignableCourse } from "../src/lib/company/upskill-course";
import { allTasks, publicLab, readAnswers, scoreLab } from "../src/lib/trust-ops/scoring";

test("Agentic AI has separate assignments, all six workbooks and 41 captioned clips", () => {
  assert.equal(assignableCourse(AGENTIC)?.title, courseInfo[AGENTIC].title);
  assert.notEqual(modulesFor(AGENTIC), modulesFor(GENAI));
  assert.equal(modules.length, 6);
  const clips = new Set(["introduction"]);
  for (const { id, sections } of modules) {
    assert.deepEqual(sections.slice(1, -1).map(s => s.lab?.no), genaiLabs(Number(id)));
    assert.equal(sections[0].slug, "overview");
    assert.equal(sections.at(-1)?.slug, "summary");
    for (const section of sections) {
      assert.ok(section.blocks.length && section.duration);
      clips.add(mediaSlug(id, section.slug));
      if (!section.lab) continue;
      const { lab } = section;
      assert.ok(lab.blocks.length && lab.review && lab.questions?.length === 4);
      assert.ok(lab.questions.every(item => item.q.trim() && item.a.trim()));
      assert.equal(activity(section.slug, AGENTIC)?.no, lab.no);
    }
  }
  assert.equal(clips.size, 41);
  for (const clip of clips) {
    const path = join("course-media", "agentic-ai", clip);
    for (const ext of [".mp4", ".jpg"]) assert.ok(statSync(path + ext).size > 0);
    const vtt = readFileSync(path + ".vtt", "utf8");
    assert.ok(vtt.startsWith("WEBVTT"));
    let last = "";
    for (const [, start, end] of vtt.matchAll(/^([\d:.]+) --> ([\d:.]+)/gm)) {
      assert.ok(start >= last && start < end, clip);
      last = end;
    }
    assert.ok(last, clip);
  }
  assert.equal(afterModule(6, home, null, modules)?.href, home + "/labs/final");
});

test("Agentic AI exposes Module 6 recordings only in its own media routes", async () => {
  const req = new Request("http://localhost", { method: "HEAD", headers: { Range: "bytes=0-7" } });
  const result = await serveCourseFile(req, ["6", "6-3.mp4"], AGENTIC);
  assert.equal(result.status, 206);
  assert.equal(result.headers.get("Content-Length"), "8");
  assert.equal((await serveCourseFile(req, ["6", "6-3.mp4"], GENAI)).status, 404);
  for (const name of ["6/6-4.mp4", "workbook.pdf", "capstone/workbook.pdf", "../genai-rag/overview.mp4"]) {
    assert.equal((await serveCourseFile(req, name.split("/"), AGENTIC)).status, 404);
  }
});

test("Agentic AI uses unique questions, ungraded labs and 70% on every assessment", () => {
  const prompts = new Set<string>();
  assert.equal(agenticActivities.length, 35);
  for (const lab of agenticActivities) {
    const tasks = allTasks(lab);
    assert.equal(tasks.length, lab.kind === "lab" ? 5 : lab.kind === "final" ? 30 : 10);
    assert.notDeepEqual(tasks, allTasks(activity(lab.slug, GENAI)!));
    for (const t of publicLab(lab).sections.flatMap(s => s.tasks)) {
      assert.ok(!("key" in t) && !("why" in t));
    }
    for (const t of tasks) {
      assert.ok(t.kind === "choice" && t.why && t.options.some(o => o.id === t.key));
      assert.equal(new Set(t.options.map(o => o.label)).size, 4);
      assert.ok(!prompts.has(t.prompt), t.prompt);
      prompts.add(t.prompt);
    }
    const answers = (n: number) => Object.fromEntries(tasks.map((t, i) => {
      assert.ok(t.kind === "choice");
      return [t.id, i < n ? t.key : t.options.find(o => o.id !== t.key)!.id];
    }));
    if (lab.kind === "lab") {
      assert.deepEqual(lab.pass, []);
      assert.equal(Object.keys(readAnswers(lab, answers(0))).length, 5);
      continue;
    }
    const threshold = lab.kind === "final" ? 21 : 7;
    assert.equal(scoreLab(lab, answers(threshold - 1)).passed, false);
    assert.equal(scoreLab(lab, answers(threshold)).passed, true);
  }
  assert.equal(prompts.size, 230);
});
