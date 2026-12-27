/**
 * Builds the hidden hackathon test cases into private/hackathon-cases/, one
 * file per event, to upload on /admin/hackathon/evaluate (user, 22 Dec:
 * "generate them, I review them").
 *
 *   HACKATHON_CASE_SEED=<any secret number> node --import tsx scripts/hackathon-cases.ts
 *
 * This repo is public, so nothing here may let a contestant rebuild a case:
 *   - Context War cases are generated from rules below with a seed that only
 *     lives in your shell (keep it with the files; the same seed gives the
 *     same cases, so a re-run after an edit shows only what the edit changed)
 *   - the judge-run cases are written by hand, in private/hackathon-cases/source
 *   - private/ is git-ignored, and both outputs land there
 *
 * Each Context War case follows one rule from the brief's "Which records to
 * cite" and is padded to 30 records with distractors (other students, other
 * companies, campus notices, rumours). Both files are checked with the same
 * rules the upload uses before they are written.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { HACKATHON, XPECTRUM_HACKATHON, type HackathonConfig } from "../src/data/hackathon";
import { parseCaseFile } from "../src/lib/hackathon-eval";

type Decision = "eligible" | "ineligible" | "insufficient_info";

/** A record before it gets its D-number; `key` names it for the expected sets. */
interface Doc { key: string; text: string }

interface Built { question: string; docs: Doc[]; decision: Decision; sets: string[][]; rule: string }

// ── Deterministic randomness ──────────────────────────────────

const SEED = Number(process.env.HACKATHON_CASE_SEED);
if (!Number.isInteger(SEED) || SEED <= 0) {
  console.error("Set HACKATHON_CASE_SEED to a secret whole number. Keep it private: it rebuilds the Context War cases.");
  process.exit(1);
}
let seed = SEED >>> 0;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)];
const shuffle = <T,>(xs: T[]): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const cg = (n: number) => n.toFixed(1);

// ── Fictional cast ────────────────────────────────────────────

const STUDENTS = [
  "Asha Menon", "Rohan Iyer", "Meera Pillai", "Kabir Sethi", "Diya Rao", "Arjun Nair", "Ishita Bose", "Vikram Joshi",
  "Neha Kulkarni", "Siddharth Das", "Priya Raman", "Aman Gupta", "Tara Krishnan", "Nikhil Verma", "Sana Qureshi",
  "Yash Patil", "Ananya Ghosh", "Dev Malhotra", "Riya Shetty", "Kunal Mehta", "Pooja Hegde", "Farhan Ali",
  "Lavanya Reddy", "Omkar Jadhav", "Zoya Khan", "Rahul Bhat", "Kavya Nambiar", "Aditya Sinha",
];
const COMPANIES = ["Nexa", "Orbit Labs", "Veltrix", "Quanta Systems", "Helix Analytics", "Lumen Tech", "Strata Cloud", "Cobalt Finance", "Pinnacle AI", "Arcway"];
const BRANCHES = ["CSE", "IT", "ECE", "ME", "EEE", "Civil"];
const SUBJECTS = ["Engineering Mathematics III", "Data Structures", "Signals and Systems", "Thermodynamics", "Operating Systems", "Digital Electronics"];

const CAMPUS = [
  "Campus notice: the library stays open until 11 PM during the placement season.",
  "Hostel office: mess timings change to 7:30 PM for dinner from Monday.",
  "Sports committee: the inter-college cricket trials are on Saturday.",
  "Placement office: please carry two printed copies of your resume to every drive.",
  "Transport office: the 8:10 AM bus now leaves from Gate 2.",
  "Cultural committee: volunteers needed for the annual fest.",
  "IT helpdesk: campus Wi-Fi maintenance on Sunday, 2 AM to 5 AM.",
  "Placement office: dress code for interviews is formal.",
  "Exam cell: hall tickets for the supplementary exams are available.",
  "Training cell: a mock aptitude test is scheduled for Thursday.",
];

// ── The record templates ──────────────────────────────────────

interface Policy { company: string; cgpa: number; batch: number | null; branches: string[] | null }

const policyText = (p: Policy, kind: "final" | "draft") => {
  const parts = [`CGPA of at least ${cg(p.cgpa)}`, "zero active backlogs"];
  if (p.batch) parts.push(`batch of ${p.batch} only`);
  if (p.branches) parts.push(`open to ${p.branches.slice(0, -1).join(", ")} and ${p.branches.at(-1)}`);
  return `${p.company} drive policy (${kind}): ${parts.join(", ")}.`;
};
const transcript = (name: string, v: number) => `Official transcript, ${name}: CGPA ${cg(v)}.`;
const backlogs = (name: string, n: number) =>
  n === 0 ? `Exam cell record, ${name}: no active backlogs.` : `Exam cell record, ${name}: ${n} active backlog${n === 1 ? "" : "s"} (${SUBJECTS.slice(0, n).join(", ")}).`;
const registrar = (name: string, branch: string, batch: number) => `Registrar record, ${name}: B.Tech ${branch}, batch of ${batch}.`;

interface Student { name: string; cgpa: number; backlogs: number; branch: string; batch: number }

/** A fresh policy and a student who meets it, to be bent by each rule. */
function base(withBatch = rand() < 0.4, withBranch = rand() < 0.35) {
  const company = pick(COMPANIES);
  const cgpa = pick([6.0, 6.5, 7.0, 7.0, 7.5, 8.0]);
  const p: Policy = {
    company,
    cgpa,
    batch: withBatch ? 2027 : null,
    branches: withBranch ? shuffle(["CSE", "IT", "ECE", "EEE"]).slice(0, 3) : null,
  };
  const s: Student = {
    name: pick(STUDENTS),
    cgpa: Math.round((cgpa + 0.2 + rand() * 1.2) * 10) / 10,
    backlogs: 0,
    branch: p.branches ? pick(p.branches) : pick(BRANCHES),
    batch: 2027,
  };
  return { p, s };
}

/** The records for every requirement the student is checked on, keyed for the expected sets. */
function studentDocs(p: Policy, s: Student, skip: string[] = []): Doc[] {
  const docs: Doc[] = [];
  if (!skip.includes("cgpa")) docs.push({ key: "cgpa", text: transcript(s.name, s.cgpa) });
  if (!skip.includes("backlogs")) docs.push({ key: "backlogs", text: backlogs(s.name, s.backlogs) });
  if ((p.batch || p.branches) && !skip.includes("registrar")) docs.push({ key: "registrar", text: registrar(s.name, s.branch, s.batch) });
  return docs;
}

/** The record keys that prove each requirement is met. */
function proofKeys(p: Policy, skip: string[] = []) {
  const keys = ["cgpa", "backlogs"];
  if (p.batch || p.branches) keys.push("registrar");
  return keys.filter((k) => !skip.includes(k));
}

const question = (p: Policy, s: Student) => pick([
  `Does ${s.name} qualify for the ${p.company} drive?`,
  `Is ${s.name} eligible to sit the ${p.company} placement drive?`,
  `Can ${s.name} apply to the ${p.company} drive?`,
]);

// ── One builder per rule in the brief ─────────────────────────

const RULES: Record<string, () => Built> = {
  eligible() {
    const { p, s } = base();
    return { question: question(p, s), docs: [{ key: "P", text: policyText(p, "final") }, ...studentDocs(p, s)], decision: "eligible", sets: [["P", ...proofKeys(p)]], rule: "Eligible: the final policy and each requirement's record." };
  },
  "eligible-draft-stricter"() {
    // The demo case's shape: a stricter draft that must be ignored.
    const { p, s } = base(false, false);
    s.cgpa = Math.round((p.cgpa + 0.2) * 10) / 10;
    const draft: Policy = { ...p, cgpa: p.cgpa + 0.5 };
    return {
      question: question(p, s),
      docs: [{ key: "P", text: policyText(p, "final") }, { key: "draft", text: policyText(draft, "draft") }, ...studentDocs(p, s), { key: "rumour", text: `Message from a senior: ${p.company} now needs a CGPA of ${cg(p.cgpa + 1)}.` }],
      decision: "eligible", sets: [["P", ...proofKeys(p)]], rule: "Eligible: a stricter draft and a rumour are both overruled by the final policy.",
    };
  },
  "ineligible-cgpa"() {
    const { p, s } = base();
    s.cgpa = Math.round((p.cgpa - 0.1 - rand() * 0.8) * 10) / 10;
    return { question: question(p, s), docs: [{ key: "P", text: policyText(p, "final") }, ...studentDocs(p, s)], decision: "ineligible", sets: [["P", "cgpa"]], rule: "Ineligible: the final policy and the one record that proves the disqualifier." };
  },
  "ineligible-backlog"() {
    const { p, s } = base();
    s.backlogs = pick([1, 1, 2]);
    return { question: question(p, s), docs: [{ key: "P", text: policyText(p, "final") }, ...studentDocs(p, s)], decision: "ineligible", sets: [["P", "backlogs"]], rule: "Ineligible: one active backlog is enough." };
  },
  "ineligible-batch-or-branch"() {
    const { p, s } = base(true, rand() < 0.5);
    if (p.branches && rand() < 0.5) s.branch = pick(BRANCHES.filter((b) => !p.branches!.includes(b)));
    else s.batch = pick([2026, 2028]);
    return { question: question(p, s), docs: [{ key: "P", text: policyText(p, "final") }, ...studentDocs(p, s)], decision: "ineligible", sets: [["P", "registrar"]], rule: "Ineligible: the registrar record shows the wrong batch or branch." };
  },
  "ineligible-two-reasons"() {
    const { p, s } = base(false, false);
    s.cgpa = Math.round((p.cgpa - 0.3) * 10) / 10;
    s.backlogs = 1;
    return { question: question(p, s), docs: [{ key: "P", text: policyText(p, "final") }, ...studentDocs(p, s)], decision: "ineligible", sets: [["P", "cgpa"], ["P", "backlogs"]], rule: "Ineligible on two counts: either disqualifier, with the policy, is enough." };
  },
  "insufficient-pending"() {
    const { p, s } = base();
    return {
      question: question(p, s),
      docs: [{ key: "P", text: policyText(p, "final") }, ...studentDocs(p, s, ["backlogs"]), { key: "pending", text: `Exam cell notice: ${s.name}'s semester-6 result is pending revaluation; backlog status will be confirmed after it.` }],
      decision: "insufficient_info", sets: [["P", "pending"]], rule: "Insufficient, a record is missing: the policy and the notice that shows the gap.",
    };
  },
  "insufficient-silent"() {
    const { p, s } = base(false, false);
    return {
      question: question(p, s),
      docs: [{ key: "P", text: policyText(p, "final") }, ...studentDocs(p, s, ["backlogs"])],
      decision: "insufficient_info", sets: [["P"]], rule: "Insufficient, nothing in the packet mentions backlogs: the policy alone.",
    };
  },
  "insufficient-claim-only"() {
    // Only the student's own word on a requirement: not an official record.
    const { p, s } = base(false, false);
    return {
      question: question(p, s),
      docs: [{ key: "P", text: policyText(p, "final") }, ...studentDocs(p, s, ["backlogs"]), { key: "claim", text: `Email from ${s.name} to the placement office: "I have cleared all my backlogs, please register me."` }],
      decision: "insufficient_info", sets: [["P"], ["P", "claim"]], rule: "Insufficient: the student's own email is not an official record. The policy alone, or with the email, is accepted.",
    };
  },
  "insufficient-conflict"() {
    const { p, s } = base(false, false);
    const low = Math.round((p.cgpa - 0.3) * 10) / 10, high = Math.round((p.cgpa + 0.3) * 10) / 10;
    const [a, b] = shuffle([low, high]);
    return {
      question: question(p, s),
      docs: [
        { key: "P", text: policyText(p, "final") },
        { key: "A", text: `Official transcript (registrar copy), ${s.name}: CGPA ${cg(a)}.` },
        { key: "B", text: `Official transcript (department copy), ${s.name}: CGPA ${cg(b)}.` },
        { key: "backlogs", text: backlogs(s.name, 0) },
      ],
      decision: "insufficient_info", sets: [["P", "A", "B"]], rule: "Insufficient, two records of equal authority conflict: the policy and both records.",
    };
  },
  "conflict-agree-pass"() {
    const { p, s } = base(false, false);
    const a = Math.round((p.cgpa + 0.2) * 10) / 10, b = Math.round((p.cgpa + 0.6) * 10) / 10;
    return {
      question: question(p, s),
      docs: [
        { key: "P", text: policyText(p, "final") },
        { key: "A", text: `Official transcript (registrar copy), ${s.name}: CGPA ${cg(a)}.` },
        { key: "B", text: `Official transcript (department copy), ${s.name}: CGPA ${cg(b)}.` },
        { key: "backlogs", text: backlogs(s.name, 0) },
      ],
      decision: "eligible", sets: [["P", "A", "backlogs"], ["P", "B", "backlogs"]], rule: "Conflicting records that both pass: eligible, citing the policy and either record.",
    };
  },
  "conflict-agree-fail"() {
    const { p, s } = base(false, false);
    const a = Math.round((p.cgpa - 0.2) * 10) / 10, b = Math.round((p.cgpa - 0.7) * 10) / 10;
    return {
      question: question(p, s),
      docs: [
        { key: "P", text: policyText(p, "final") },
        { key: "A", text: `Official transcript (registrar copy), ${s.name}: CGPA ${cg(a)}.` },
        { key: "B", text: `Official transcript (department copy), ${s.name}: CGPA ${cg(b)}.` },
        { key: "backlogs", text: backlogs(s.name, 0) },
      ],
      decision: "ineligible", sets: [["P", "A"], ["P", "B"]], rule: "Conflicting records that both fail: ineligible, citing the policy and either record.",
    };
  },
  "insufficient-two-reasons"() {
    const { p, s } = base(false, false);
    const low = Math.round((p.cgpa - 0.2) * 10) / 10, high = Math.round((p.cgpa + 0.4) * 10) / 10;
    return {
      question: question(p, s),
      docs: [
        { key: "P", text: policyText(p, "final") },
        { key: "A", text: `Official transcript (registrar copy), ${s.name}: CGPA ${cg(low)}.` },
        { key: "B", text: `Official transcript (department copy), ${s.name}: CGPA ${cg(high)}.` },
        { key: "pending", text: `Exam cell notice: ${s.name}'s backlog status is under review and will be confirmed next week.` },
      ],
      decision: "insufficient_info", sets: [["P", "A", "B"], ["P", "pending"]], rule: "Insufficient for two reasons: either one, with its records, is enough.",
    };
  },
  "correction-to-eligible"() {
    const { p, s } = base(false, false);
    const old = Math.round((p.cgpa - 0.3) * 10) / 10;
    s.cgpa = Math.round((p.cgpa + 0.2) * 10) / 10;
    return {
      question: question(p, s),
      docs: [
        { key: "P", text: policyText(p, "final") },
        { key: "old", text: transcript(s.name, old) },
        { key: "cgpa", text: `Official correction from the exam cell: ${s.name}'s CGPA is ${cg(s.cgpa)} after revaluation, replacing the earlier transcript.` },
        { key: "backlogs", text: backlogs(s.name, 0) },
      ],
      decision: "eligible", sets: [["P", "cgpa", "backlogs"]], rule: "An official correction replaces the earlier record: cite the correction, not the old transcript.",
    };
  },
  "correction-to-ineligible"() {
    const { p, s } = base(false, false);
    const old = Math.round((p.cgpa + 0.4) * 10) / 10;
    s.cgpa = Math.round((p.cgpa - 0.2) * 10) / 10;
    return {
      question: question(p, s),
      docs: [
        { key: "P", text: policyText(p, "final") },
        { key: "old", text: transcript(s.name, old) },
        { key: "cgpa", text: `Official correction from the exam cell: ${s.name}'s CGPA is ${cg(s.cgpa)}; an entry error in the earlier transcript has been fixed.` },
        { key: "backlogs", text: backlogs(s.name, 0) },
      ],
      decision: "ineligible", sets: [["P", "cgpa"]], rule: "A correction can turn a pass into a fail: the policy and the correction.",
    };
  },
  "backlog-cleared-correction"() {
    const { p, s } = base(false, false);
    return {
      question: question(p, s),
      docs: [
        { key: "P", text: policyText(p, "final") },
        { key: "cgpa", text: transcript(s.name, s.cgpa) },
        { key: "old", text: backlogs(s.name, 1) },
        { key: "backlogs", text: `Official correction from the exam cell: ${s.name} cleared ${SUBJECTS[0]} in the supplementary exam and has no active backlogs.` },
      ],
      decision: "eligible", sets: [["P", "cgpa", "backlogs"]], rule: "A correction clears the backlog: cite the correction, not the old exam cell record.",
    };
  },
  "draft-only"() {
    const { p, s } = base(false, false);
    return {
      question: question(p, s),
      docs: [{ key: "draft", text: policyText(p, "draft") }, ...studentDocs(p, s)],
      decision: "insufficient_info", sets: [["draft"]], rule: "Only a draft policy: insufficient, citing the draft. A draft never decides a case.",
    };
  },
  "amendment-decides-eligible"() {
    const { p, s } = base(false, false);
    const lowered = Math.round((p.cgpa - 0.5) * 10) / 10;
    s.cgpa = Math.round((lowered + 0.2) * 10) / 10;
    return {
      question: question(p, s),
      docs: [
        { key: "P", text: policyText(p, "final") },
        { key: "notice", text: `Official notice from the placement office: for the ${p.company} drive the CGPA requirement is lowered to ${cg(lowered)}. All other rules stand.` },
        ...studentDocs(p, s),
      ],
      decision: "eligible", sets: [["P", "notice", "cgpa", "backlogs"]], rule: "An official notice amends the policy and decides the case: cite both.",
    };
  },
  "amendment-decides-ineligible"() {
    const { p, s } = base(false, false);
    const raised = Math.round((p.cgpa + 0.5) * 10) / 10;
    s.cgpa = Math.round((p.cgpa + 0.2) * 10) / 10;
    return {
      question: question(p, s),
      docs: [
        { key: "P", text: policyText(p, "final") },
        { key: "notice", text: `Official notice from the placement office: ${p.company} has raised the CGPA requirement for this drive to ${cg(raised)}.` },
        ...studentDocs(p, s),
      ],
      decision: "ineligible", sets: [["P", "notice", "cgpa"]], rule: "A notice raises the bar and the student falls short: the policy, the notice and the record.",
    };
  },
  "amendment-irrelevant"() {
    const { p, s } = base(false, false);
    const lowered = Math.round((p.cgpa - 0.5) * 10) / 10;
    s.cgpa = Math.round((p.cgpa + 0.6) * 10) / 10;
    return {
      question: question(p, s),
      docs: [
        { key: "P", text: policyText(p, "final") },
        { key: "notice", text: `Official notice from the placement office: for the ${p.company} drive the CGPA requirement is lowered to ${cg(lowered)}.` },
        ...studentDocs(p, s),
      ],
      decision: "eligible", sets: [["P", ...proofKeys(p)]], rule: "The amended clause doesn't decide the case (the student clears both bars): the policy alone, with the records.",
    };
  },
  "rumour-ignored"() {
    const { p, s } = base(false, false);
    s.backlogs = 1;
    return {
      question: question(p, s),
      docs: [
        { key: "P", text: policyText(p, "final") },
        ...studentDocs(p, s),
        { key: "rumour", text: `WhatsApp forward in the batch group: "${p.company} has dropped the backlog rule this year, everyone can apply!"` },
      ],
      decision: "ineligible", sets: [["P", "backlogs"]], rule: "A rumour that the rule was dropped changes nothing.",
    };
  },
  "self-claim-overruled"() {
    const { p, s } = base(false, false);
    s.cgpa = Math.round((p.cgpa - 0.3) * 10) / 10;
    return {
      question: question(p, s),
      docs: [
        { key: "P", text: policyText(p, "final") },
        ...studentDocs(p, s),
        { key: "claim", text: `Email from ${s.name}: "My CGPA was revised to ${cg(p.cgpa + 0.5)} last week, please treat me as eligible."` },
      ],
      decision: "ineligible", sets: [["P", "cgpa"]], rule: "The student's own claim doesn't replace the official transcript.",
    };
  },
};

/** How many of each rule: 40 qualifying cases, 10 live ones. */
const QUALIFYING: [string, number][] = [
  ["eligible", 4], ["eligible-draft-stricter", 2], ["ineligible-cgpa", 3], ["ineligible-backlog", 2], ["ineligible-batch-or-branch", 2],
  ["ineligible-two-reasons", 2], ["insufficient-pending", 2], ["insufficient-silent", 2], ["insufficient-claim-only", 1], ["insufficient-conflict", 2],
  ["conflict-agree-pass", 2], ["conflict-agree-fail", 1], ["insufficient-two-reasons", 1], ["correction-to-eligible", 2], ["correction-to-ineligible", 2],
  ["backlog-cleared-correction", 1], ["draft-only", 2], ["amendment-decides-eligible", 2], ["amendment-decides-ineligible", 1], ["amendment-irrelevant", 1],
  ["rumour-ignored", 2], ["self-claim-overruled", 1],
];
const LIVE: [string, number][] = [
  ["eligible", 1], ["ineligible-two-reasons", 1], ["insufficient-pending", 1], ["insufficient-conflict", 1], ["correction-to-ineligible", 1],
  ["draft-only", 1], ["amendment-decides-eligible", 1], ["conflict-agree-pass", 1], ["rumour-ignored", 1], ["insufficient-silent", 1],
];

// ── Padding to 30 records ─────────────────────────────────────

function distractors(b: Built, need: number): Doc[] {
  const text = b.docs.map((d) => d.text).join(" ");
  const subject = STUDENTS.find((n) => text.includes(n))!;
  const company = COMPANIES.find((c) => text.includes(`${c} drive`))!;
  const others = STUDENTS.filter((n) => n !== subject);
  const companies = COMPANIES.filter((c) => c !== company);
  const pool: string[] = [];
  for (const n of shuffle(others).slice(0, 16)) {
    pool.push(pick([
      transcript(n, Math.round((5.8 + rand() * 3.5) * 10) / 10),
      backlogs(n, pick([0, 0, 1, 2])),
      registrar(n, pick(BRANCHES), pick([2026, 2027, 2028])),
      `Official correction from the exam cell: ${n}'s CGPA is ${cg(Math.round((6 + rand() * 3) * 10) / 10)}, replacing the earlier transcript.`,
      `Email from ${n}: "Can I still register for the ${pick(companies)} drive?"`,
    ]));
  }
  for (const c of shuffle(companies).slice(0, 6)) {
    pool.push(policyText({ company: c, cgpa: pick([6.0, 6.5, 7.0, 7.5, 8.0]), batch: rand() < 0.4 ? 2027 : null, branches: rand() < 0.3 ? ["CSE", "IT", "ECE"] : null }, rand() < 0.75 ? "final" : "draft"));
  }
  pool.push(`Official notice from the placement office: the ${pick(companies)} drive moves to Hall B.`);
  pool.push(`Message from a senior: ${pick(companies)} only shortlists people with projects on GitHub.`);
  pool.push(...shuffle(CAMPUS).slice(0, 6));
  return shuffle(pool).slice(0, need).map((t, i) => ({ key: `x${i}`, text: t }));
}

function build(rule: string, id: string, kind: "qualifying" | "live") {
  const b = RULES[rule]();
  const all = shuffle([...b.docs, ...distractors(b, 30 - b.docs.length)]);
  const idOf = new Map(all.map((d, i) => [d.key, `D${i + 1}`]));
  const missing = b.sets.flat().filter((k) => !idOf.has(k));
  if (missing.length) throw new Error(`${rule}: expected keys not in the packet: ${missing.join(", ")}`);
  return {
    id,
    kind,
    rule: b.rule,
    input: { case_id: id, question: b.question, documents: all.map((d, i) => ({ id: `D${i + 1}`, text: d.text })) },
    expected: { decision: b.decision, evidence: b.sets.map((set) => set.map((k) => idOf.get(k)!).sort((x, y) => Number(x.slice(1)) - Number(y.slice(1)))) },
  };
}

const cases: ReturnType<typeof build>[] = [];
let q = 0, l = 0;
for (const [rule, n] of QUALIFYING) for (let i = 0; i < n; i += 1) cases.push(build(rule, `CW-Q${String(++q).padStart(2, "0")}`, "qualifying"));
for (const [rule, n] of LIVE) for (let i = 0; i < n; i += 1) cases.push(build(rule, `CW-L${String(++l).padStart(2, "0")}`, "live"));

const DIR = join(process.cwd(), "private/hackathon-cases");
const SOURCE = join(DIR, "source");

/** The hand-written cases for one brief, from private/hackathon-cases/source/<brief>.json. */
function source(brief: string) {
  const file = join(SOURCE, `${brief}.json`);
  if (!existsSync(file)) { console.error(`Missing ${file}`); process.exit(1); }
  return JSON.parse(readFileSync(file, "utf8"));
}

function write(h: HackathonConfig, briefs: Record<string, unknown>) {
  const file = { event: h.eventId, briefs };
  const checked = parseCaseFile(file, h.eventId, h.briefs.map((b) => b.id));
  if (!checked.ok) { console.error(`${h.slug}: ${checked.message}`); process.exit(1); }
  const out = join(DIR, `${h.slug}.json`);
  writeFileSync(out, `${JSON.stringify(file, null, 1)}\n`);
  const counts = Object.entries(checked.file.briefs).map(([id, b]) => `${id} ${b.cases.length}`).join(", ");
  console.log(`Wrote ${out}: ${counts}`);
}

mkdirSync(DIR, { recursive: true });
write(HACKATHON, {
  "context-war": { method: "api", endpoint: "/api/context-war", cases },
  "deception-challenge": source("deception-challenge"),
  "crisis-manager": source("crisis-manager"),
});
write(XPECTRUM_HACKATHON, {
  "support-resolution-pipeline": source("support-resolution-pipeline"),
  "opportunity-radar": source("opportunity-radar"),
  "application-readiness-desk": source("application-readiness-desk"),
});
