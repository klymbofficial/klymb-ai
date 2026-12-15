import { strict as assert } from "node:assert";
import { test } from "node:test";
import { AI_ENG_COURSE, aiEngDay, aiEngVideoFiles } from "../src/data/ai-engineering/course";
import { checkDay } from "../src/lib/github/check";

const day = aiEngDay(2)!;
const [scriptRule, outputRule] = day.rules.files;
const template = (path: string) => day.task.templates.find((t) => t.path === path)!.text;

/** The labels a pair of files fails, from the real checker. */
function failed(files: Record<string, string>): string[] {
  return checkDay(day.rules, new Map(Object.entries(files))).results.filter((r) => !r.passed).map((r) => r.label);
}

const SCRIPT = template("day-02/call_llm.py");

const OUTPUT = `# Day 2: Calling an AI model from code

## Run 1

Role and prompt I used: friendly support lead; reply to a customer logged out three times.

### Output

Prompt: A customer says our app logged them out three times today. Write a short reply.

Answer: I'm sorry you were logged out three times today. We're looking into it now and will update you by tomorrow.

## Run 2

Role and prompt I used: strict editor, three bullet points; review "our app is very fast and very good".

### Output

Answer: - Replace "very fast" with a number. - "very good" says nothing. - Say who it is fast for.

## What I learned

The role in system_instruction changed the tone a lot. Running it from code means I can try the same prompt again and compare.
`;

test("Day 2 belongs to the course and lists both files", () => {
  assert.equal(day.rules.course, AI_ENG_COURSE);
  assert.deepEqual(day.rules.files.map((f) => f.path), ["day-02/call_llm.py", "day-02/output.md"]);
  assert.deepEqual(day.task.templates.map((t) => t.path), ["day-02/call_llm.py", "day-02/output.md"]);
});

test("the starter script with filled-in output passes", () => {
  assert.deepEqual(failed({ "day-02/call_llm.py": SCRIPT, "day-02/output.md": OUTPUT }), []);
});

test("the unfilled output starter fails on runs and what I learned", () => {
  const f = failed({ "day-02/call_llm.py": SCRIPT, "day-02/output.md": template("day-02/output.md") });
  assert.ok(f.includes("Two runs, output pasted in"));
  assert.ok(f.includes("What I learned, in your own words"));
});

test("one run is not enough", () => {
  const one = OUTPUT.replace(/## Run 2[\s\S]*?## What I learned/, "## What I learned");
  assert.ok(failed({ "day-02/call_llm.py": SCRIPT, "day-02/output.md": one }).includes("Two runs, output pasted in"));
});

test("a key written into either file fails", () => {
  const key = "AIza" + "x".repeat(35);
  const leaky = SCRIPT.replace('os.environ["GEMINI_API_KEY"]', `"${key}"`);
  const f = failed({ "day-02/call_llm.py": leaky, "day-02/output.md": OUTPUT });
  assert.ok(f.includes("No API key in the file"));
  assert.ok(f.includes("Reads the key from the environment"));
  assert.ok(failed({ "day-02/call_llm.py": SCRIPT, "day-02/output.md": OUTPUT + "\nsk-" + "a".repeat(40) }).includes("No API key in the file"));
});

test("a script that never calls the model fails", () => {
  const f = failed({ "day-02/call_llm.py": SCRIPT.replace(/client\.models\.generate_content/, "client.models.count_tokens"), "day-02/output.md": OUTPUT });
  assert.ok(f.includes("Sends the prompt (generate_content)"));
});

test("the script's rules see the files apart", () => {
  assert.equal(scriptRule.path, "day-02/call_llm.py");
  assert.equal(outputRule.path, "day-02/output.md");
  assert.ok(failed({ "day-02/call_llm.py": SCRIPT }).includes("Your output"));
});

test("only the days' own videos are lent", () => {
  // 15ae27d replaced the System Design stand-ins with both languages of each lesson.
  assert.deepEqual([...aiEngVideoFiles].sort(), [
    "ai-eng-day-1-en.mp4", "ai-eng-day-1.mp4", "ai-eng-day-2-en.mp4", "ai-eng-day-2.mp4",
  ]);
  for (const unrelated of ["essentials-day-3-en.mp4", "essentials-day-4-en.mp4", "overview.mp4", "ai-eng-day-3.mp4"]) {
    assert.ok(!aiEngVideoFiles.has(unrelated), unrelated);
  }
});
