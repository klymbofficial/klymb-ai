import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanPreviewEvent, pathInLink, readVisit } from "@/lib/trust-ops/preview-events";
import { buildReport, duration, pathLabel, type ReportEvent } from "@/lib/trust-ops/preview-report";

const CODE = "a".repeat(40);

test("only the course's own pages count, and never with the link's code", () => {
  assert.equal(pathInLink(`/course-preview/${CODE}`), "/");
  assert.equal(pathInLink(`/course-preview/${CODE}/`), "/");
  assert.equal(pathInLink(`/course-preview/${CODE}/modules/3`), "/modules/3");
  assert.equal(pathInLink(`/course-preview/${CODE}/modules/3/lessons/3-2`), "/modules/3/lessons/3-2");
  assert.equal(pathInLink(`/course-preview/${CODE}/modules/8/lessons/summary`), "/modules/8/lessons/summary");
  assert.equal(pathInLink(`/course-preview/${CODE}/labs/1-6`), "/labs/1-6");
  assert.equal(pathInLink(`/course-preview/${CODE}/labs/check-4`), "/labs/check-4");
  assert.equal(pathInLink(`/course-preview/${CODE}/labs/final`), "/labs/final");
  assert.equal(pathInLink(`/course-preview/${CODE}/modules/9`), null);
  assert.equal(pathInLink(`/course-preview/${CODE}/events`), null);
  assert.equal(pathInLink(`/org/acme/learning/content-integrity`), null);
});

test("the visit cookie is two 16-character ids, or nothing", () => {
  assert.deepEqual(readVisit("0123456789abcdef.fedcba9876543210"), { visitor: "0123456789abcdef", visit: "fedcba9876543210" });
  assert.equal(readVisit("0123456789abcdef"), null);
  assert.equal(readVisit("0123456789ABCDEF.fedcba9876543210"), null);
  assert.equal(readVisit("x.y"), null);
  assert.equal(readVisit(undefined), null);
});

test("events from the browser are checked, and it can't send a score", () => {
  assert.deepEqual(cleanPreviewEvent({ kind: "page", path: "/modules/1", detail: { junk: 1 } }), { kind: "page", path: "/modules/1", detail: {} });
  assert.deepEqual(cleanPreviewEvent({ kind: "time", path: "/", detail: { seconds: 42 } }), { kind: "time", path: "/", detail: { seconds: 42 } });
  assert.equal(cleanPreviewEvent({ kind: "time", path: "/", detail: { seconds: 0 } }), null);
  assert.equal(cleanPreviewEvent({ kind: "time", path: "/", detail: { seconds: 99999 } }), null);
  assert.equal(cleanPreviewEvent({ kind: "time", path: "/", detail: { seconds: 1.5 } }), null);
  assert.deepEqual(cleanPreviewEvent({ kind: "video", path: "/modules/2", detail: { module: 2, reached: 50 } }), { kind: "video", path: "/modules/2", detail: { module: 2, reached: 50 } });
  assert.equal(cleanPreviewEvent({ kind: "video", path: "/modules/2", detail: { module: 3, reached: 50 } }), null);
  assert.equal(cleanPreviewEvent({ kind: "video", path: "/modules/2", detail: { module: 2, reached: 40 } }), null);
  assert.equal(cleanPreviewEvent({ kind: "attempt", path: "/labs/final", detail: { percent: 100, passed: true } }), null);
  assert.equal(cleanPreviewEvent({ kind: "page", path: "/admin" }), null);
  assert.equal(cleanPreviewEvent("page"), null);
  assert.equal(cleanPreviewEvent(null), null);
});

test("pages are named the way the course names them", () => {
  assert.equal(pathLabel("/"), "Course home");
  assert.match(pathLabel("/modules/1"), /^Module 1 · \S/);
  assert.match(pathLabel("/modules/3/lessons/3-2"), /^Lesson 3\.2 · \S/);
  assert.equal(pathLabel("/modules/3/lessons/summary"), "Module 3 summary");
  assert.equal(pathLabel("/labs/1-6"), "Lab 1.6 · Make a fake, then catch it");
  assert.equal(pathLabel("/labs/check-1"), "Module 1 check");
  assert.equal(pathLabel("/labs/final"), "Final assessment");
});

test("the report adds up visits, time, videos and best scores", () => {
  const base = { visitor: "1111111111111111", city: "Pune", region: "MH", country: "IN", device: "desktop" };
  const ev = (visit: string, at: string, kind: ReportEvent["kind"], path: string, detail: ReportEvent["detail"] = {}): ReportEvent =>
    ({ ...base, visit, at: `2026-12-17T${at}:00.000Z`, kind, path, detail });
  const v1 = "aaaaaaaaaaaaaaaa";
  const v2 = "bbbbbbbbbbbbbbbb";
  const r = buildReport([
    ev(v1, "10:00", "page", "/"),
    ev(v1, "10:00", "page", "/"),
    ev(v1, "10:01", "time", "/", { seconds: 30 }),
    ev(v1, "10:01", "page", "/modules/1"),
    ev(v1, "10:02", "video", "/modules/1", { module: 1, reached: 0 }),
    ev(v1, "10:05", "video", "/modules/1", { module: 1, reached: 25 }),
    ev(v1, "10:09", "time", "/modules/1", { seconds: 480 }),
    ev(v1, "10:10", "page", "/labs/check-1"),
    ev(v1, "10:14", "attempt", "/labs/check-1", { percent: 40, passed: false }),
    ev(v1, "10:16", "attempt", "/labs/check-1", { percent: 90, passed: true }),
    ev(v2, "14:00", "page", "/modules/3/lessons/3-2"),
    ev(v2, "14:03", "time", "/modules/3/lessons/3-2", { seconds: 180 }),
  ]);
  assert.equal(r.visits.length, 2);
  assert.equal(r.visits[0].id, v2, "newest visit first");
  assert.equal(r.browsers, 1);
  assert.equal(r.seconds, 690);
  assert.equal(r.modulesOpened, 2);
  assert.equal(r.videosStarted, 1);
  assert.equal(r.visits[1].place, "Pune, MH, India");
  const first = r.visits[1].steps;
  assert.equal(first.filter((s) => s.kind === "page" && s.path === "/").length, 1, "a page opened twice at once is one open");
  assert.deepEqual(first.filter((s) => s.kind === "video").map((s) => s.kind === "video" && s.reached), [25], "one line per video, at its furthest");
  const m1 = r.modules[0];
  assert.equal(m1.seconds, 480);
  assert.equal(m1.video, 25);
  assert.deepEqual(m1.check && { tries: m1.check.tries, best: m1.check.best, passed: m1.check.passed }, { tries: 2, best: 90, passed: true });
  const m3 = r.modules[2];
  assert.equal(m3.lessonsOpened, 1);
  assert.equal(m3.seconds, 180);
  assert.equal(r.modules[7].opened, false);
  assert.deepEqual(r.tests.map((t) => t.label), ["Module 1 check"]);
});

test("an empty link has an empty report", () => {
  const r = buildReport([]);
  assert.equal(r.visits.length, 0);
  assert.equal(r.firstAt, null);
  assert.equal(r.modules.length, 8);
});

test("durations read like a person would say them", () => {
  assert.equal(duration(45), "45 s");
  assert.equal(duration(720), "12 min");
  assert.equal(duration(3900), "1 h 5 min");
  assert.equal(duration(7200), "2 h");
});
