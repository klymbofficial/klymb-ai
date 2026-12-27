import { strict as assert } from "node:assert";
import { test } from "node:test";
import { HACKATHON, XPECTRUM_HACKATHON } from "../src/data/hackathon";
import { githubRepo, isPrivateAddress, judgeAverage, parseCaseFile, readReview, safePublicUrl, scoreApiReply, scoreChecks, scoreRubric, testTotal, type ApiCase, type BriefCases } from "../src/lib/hackathon-eval";

/** The demo case printed in the Context War brief. */
const demo: ApiCase = {
  id: "CW-001",
  kind: "qualifying",
  input: {
    case_id: "CW-001",
    question: "Does Asha qualify for the Nexa drive?",
    documents: ["D1", "D2", "D3", "D4", "D5"].map((id) => ({ id, text: `record ${id}` })),
  },
  expected: { decision: "eligible", evidence: [["D1", "D3", "D5"]] },
};

test("Context War scores the brief's own examples: 100, 88 and 85", () => {
  assert.equal(scoreApiReply(demo, { case_id: "CW-001", decision: "eligible", evidence: ["D1", "D3", "D5"] }).score, 100);
  assert.equal(scoreApiReply(demo, { decision: "eligible", evidence: ["D1", "D3"] }).score, 88);
  assert.equal(scoreApiReply(demo, { decision: "eligible", evidence: ["D1", "D3", "D5", "D2", "D4"] }).score, 85);
});

test("Context War: a wrong decision still earns its evidence points", () => {
  const r = scoreApiReply(demo, { decision: "ineligible", evidence: ["D1", "D3", "D5"] });
  assert.equal(r.score, 60);
  assert.deepEqual(r.parts, { decision: 0, evidence: 60 });
});

test("Context War: invalid replies earn zero, with a reason", () => {
  for (const reply of [
    null, "eligible", { decision: "maybe", evidence: ["D1"] }, { decision: "eligible", evidence: [] },
    { decision: "eligible", evidence: ["D1", "D1"] }, { decision: "eligible", evidence: ["D9"] },
    { decision: "eligible", evidence: ["D1", "D2", "D3", "D4", "D5", "D1"] }, { decision: "eligible" },
  ]) {
    const r = scoreApiReply(demo, reply);
    assert.equal(r.score, 0, JSON.stringify(reply));
    assert.ok(r.error);
  }
});

test("Context War: the best of several accepted evidence sets is used", () => {
  const c: ApiCase = { ...demo, expected: { decision: "ineligible", evidence: [["D1", "D3"], ["D1", "D5"]] } };
  assert.equal(scoreApiReply(c, { decision: "ineligible", evidence: ["D1", "D5"] }).score, 100);
  assert.equal(scoreApiReply(c, { decision: "ineligible", evidence: ["D1", "D3"] }).score, 100);
});

const rubric = [
  { key: "decision", label: "Correct decision", max: 40 }, { key: "misleading", label: "Misleading claims", max: 20 },
  { key: "evidence", label: "Evidence", max: 15 }, { key: "uncertainty", label: "Uncertainty", max: 15 }, { key: "reliable", label: "Reliable output", max: 10 },
];

test("rubric marks add up, and refuse anything outside 0 to each part's max", () => {
  assert.equal(scoreRubric(rubric, { decision: "40", misleading: 20, evidence: 10, uncertainty: 15, reliable: 5 })?.score, 90);
  assert.equal(scoreRubric(rubric, { decision: 41, misleading: 0, evidence: 0, uncertainty: 0, reliable: 0 }), null);
  assert.equal(scoreRubric(rubric, { decision: 40, misleading: 0, evidence: 0, uncertainty: 0 }), null);
  assert.equal(scoreRubric(rubric, { decision: 2.5, misleading: 0, evidence: 0, uncertainty: 0, reliable: 0 }), null);
});

test("Vibe Code totals: qualifying up to 50, live up to 20, the page's own example", () => {
  // "90% on qualifying cases, 80% live ... give 45 + 16"
  const brief: BriefCases = {
    method: "rubric", parts: rubric,
    cases: [
      { id: "Q1", kind: "qualifying", title: "a", input: "x", expected: "y" }, { id: "Q2", kind: "qualifying", title: "b", input: "x", expected: "y" },
      { id: "L1", kind: "live", title: "c", input: "x", expected: "y" },
    ],
  };
  const t = testTotal(brief, [{ caseId: "Q1", score: 100, parts: {} }, { caseId: "Q2", score: 80, parts: {} }, { caseId: "L1", score: 80, parts: {} }]);
  assert.equal(t.points, 61);
  assert.deepEqual(t.breakdown.map((b) => b.points), [45, 16]);
  assert.equal(t.max, 70);
  // A case not yet run counts as zero.
  const part = testTotal(brief, [{ caseId: "Q1", score: 100, parts: {} }]);
  assert.equal(part.points, 25);
  assert.equal(part.done, 1);
});

test("Xpectrum totals: each check earns 10 × the share of its tests passed", () => {
  // "passing four of five earns 8"
  const brief: BriefCases = {
    method: "checks", checks: ["one", "two"],
    cases: [1, 2, 3, 4, 5].map((i) => ({ id: `T${i}`, kind: "qualifying" as const, title: "t", input: "x", expected: "y", checks: i === 5 ? [1, 2] : [1] })),
  };
  const results = brief.cases.map((c, i) => ({ caseId: c.id, ...scoreChecks(c, i === 0 ? [] : [1, 2]) }));
  const t = testTotal(brief, results);
  assert.deepEqual(t.breakdown.map((b) => b.points), [8, 10]);
  assert.equal(t.points, 18);
  assert.equal(t.max, 20);
});

test("judge average is out of 30, and null before anyone scores", () => {
  assert.equal(judgeAverage([]), null);
  assert.equal(judgeAverage([{ product: 8, prompting: 9, polish: 9 }, { product: 7, prompting: 8, polish: 8 }]), 24.5);
});

test("case files are checked against the event and its briefs", () => {
  const ids = HACKATHON.briefs.map((b) => b.id);
  const api = { method: "api", endpoint: "/api/context-war", cases: [demo] };
  assert.equal(parseCaseFile({ event: HACKATHON.eventId, briefs: { "context-war": api } }, HACKATHON.eventId, ids).ok, true);
  assert.equal(parseCaseFile({ event: XPECTRUM_HACKATHON.eventId, briefs: { "context-war": api } }, HACKATHON.eventId, ids).ok, false);
  assert.equal(parseCaseFile({ event: HACKATHON.eventId, briefs: { nope: api } }, HACKATHON.eventId, ids).ok, false);
  const typo = { ...api, cases: [{ ...demo, expected: { decision: "eligible", evidence: [["D1", "D99"]] } }] };
  assert.equal(parseCaseFile({ event: HACKATHON.eventId, briefs: { "context-war": typo } }, HACKATHON.eventId, ids).ok, false);
  const badRubric = { method: "rubric", parts: rubric.slice(1), cases: [{ id: "D-Q1", kind: "qualifying", title: "t", input: "x", expected: "y" }] };
  assert.equal(parseCaseFile({ event: HACKATHON.eventId, briefs: { "deception-challenge": badRubric } }, HACKATHON.eventId, ids).ok, false);
});

test("the runner only calls public https hosts", () => {
  assert.ok(safePublicUrl("https://team.vercel.app"));
  assert.ok(safePublicUrl("https://team.vercel.app/some/page"));
  for (const bad of ["http://team.vercel.app", "https://localhost", "https://127.0.0.1", "https://10.0.0.5", "https://[::1]", "https://intranet", "https://x.internal", "https://a:b@team.vercel.app", "https://team.vercel.app:8443", "not a url"]) {
    assert.equal(safePublicUrl(bad), null, bad);
  }
});

test("the runner refuses hosts that resolve to private addresses", () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "::1", "fd00::1", "fe80::1", "::ffff:10.0.0.1"]) assert.equal(isPrivateAddress(ip), true, ip);
  for (const ip of ["76.76.21.21", "8.8.8.8", "172.32.0.1", "2606:4700::1111"]) assert.equal(isPrivateAddress(ip), false, ip);
});

test("GitHub links give the owner and repo", () => {
  assert.deepEqual(githubRepo("https://github.com/you/project"), { owner: "you", repo: "project" });
  assert.deepEqual(githubRepo("https://github.com/you/project.git"), { owner: "you", repo: "project" });
  assert.deepEqual(githubRepo("https://github.com/you/project/tree/main/app"), { owner: "you", repo: "project" });
  assert.equal(githubRepo("https://gitlab.com/you/project"), null);
  assert.equal(githubRepo("http://github.com/you/project"), null);
});

test("the AI's reply is read with or without a code fence, and marks are held to 0 to 10", () => {
  assert.deepEqual(readReview('```json\n{"product": 7, "prompting": 5, "polish": 8, "notes": " ok "}\n```'), { product: 7, prompting: 5, polish: 8, notes: "ok" });
  assert.deepEqual(readReview('{"product": 12, "prompting": -1, "polish": 6.6, "notes": "x"}'), { product: 10, prompting: 0, polish: 7, notes: "x" });
  assert.equal(readReview("I cannot score this."), null);
  assert.equal(readReview('{"product": "high", "prompting": 5, "polish": 8, "notes": "x"}'), null);
});
