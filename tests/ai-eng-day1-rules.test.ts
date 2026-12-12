import { strict as assert } from "node:assert";
import { test } from "node:test";
import { AI_ENG_COURSE, aiEngDay } from "../src/data/ai-engineering/course";
import type { FileRule } from "../src/lib/github/day-rules";

/** A tiny stand-in for the real checker: the labels of the rules a text fails. */
function failures(rule: FileRule, text: string): string[] {
  const failed: string[] = [];
  if (rule.minChars && text.trim().length < rule.minChars) failed.push("minChars");
  for (const c of rule.contains ?? []) {
    const flags = c.flags ?? "im";
    const count = (text.match(new RegExp(c.pattern, flags.includes("g") ? flags : flags + "g")) ?? []).length;
    if (count < (c.minCount ?? 1)) failed.push(c.label);
  }
  return failed;
}

const day = aiEngDay(1)!;
const rule = day.rules.files[0];

const GOOD = `# Day 1: Prompt engineering

Chat app I used: Claude

## 1. Zero-shot prompt

### Prompt

Summarise this meeting note in three bullet points for my manager: the launch moves to 11 March, QA needs two more days, the ad budget stays.

### Answer

- Launch moves to 11 March.
- QA needs two more days for payments.
- Ad budget is unchanged.

## 2. Few-shot prompt

### Prompt

Sort each ticket into Billing, Login, Bug or Other.

Example 1:
Ticket: I was charged twice. Category: Billing

Example 2:
Ticket: Reset link is broken. Category: Login

Now do this one:
Ticket: Can I change the email on my invoice?

### Answer

Billing

## 3. Role prompt

### Prompt

You are a support lead. Write a calm reply under 80 words to a customer who was logged out three times today.

### Answer

I am sorry you lost work today. Our team is looking into the logouts now, and I will update you by tomorrow.

## What I learned

Examples made the labels consistent. Giving a role and a word limit made the email much shorter and calmer.
`;

test("the course has its slug and Day 1 checks day-01/prompts.md", () => {
  assert.equal(AI_ENG_COURSE, "ai-engineering-beginners");
  assert.equal(day.rules.course, AI_ENG_COURSE);
  assert.equal(day.rules.day, 1);
  assert.equal(rule.path, "day-01/prompts.md");
  assert.equal(aiEngDay(99), null);
});

test("a filled-in file passes", () => {
  assert.deepEqual(failures(rule, GOOD), []);
});

test("the bare template fails, on the answers and the reflection", () => {
  const failed = failures(rule, day.task.templates[0].text);
  assert.ok(failed.some((l) => /answer/i.test(l)), "unfilled answers passed");
  assert.ok(failed.some((l) => /what i learned/i.test(l)), "unfilled reflection passed");
});

test("a file without the few-shot section fails", () => {
  const noFewShot = GOOD.replace(/## 2\. Few-shot prompt[\s\S]*?(?=## 3\.)/, "");
  const failed = failures(rule, noFewShot);
  assert.ok(failed.some((l) => /few-shot prompt section/i.test(l)));
  assert.ok(failed.some((l) => /two labelled examples/i.test(l)));
});

test("lowercase and variant headings pass", () => {
  const variant = GOOD.replace("## 1. Zero-shot prompt", "### zero shot")
    .replace("## 2. Few-shot prompt", "## Few Shot Prompt")
    .replace("## 3. Role prompt", "### system-style prompt")
    .replace("## What I learned", "### what i learned today")
    .replace(/### Answer/g, "#### output");
  assert.deepEqual(failures(rule, variant), []);
});

test("inline bold answers count", () => {
  const inline = GOOD.replace(/### Answer\n\n/g, "**Answer:** ");
  assert.deepEqual(failures(rule, inline), []);
});

test("a filled file with only one answer fails", () => {
  let n = 0;
  const one = GOOD.replace(/### Answer\n\n[^\n]*/g, (m) => (n++ === 0 ? m : "### Answer\n\n(Paste the answer you got here.)"));
  assert.ok(failures(rule, one).some((l) => /three answers/i.test(l)));
});
