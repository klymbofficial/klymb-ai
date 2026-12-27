import { strict as assert } from "node:assert";
import { test } from "node:test";
import { HACKATHONS } from "../src/data/hackathon";
import { announcementFor } from "../src/data/hackathon/winners";
import { displayName, notesForTeam, ordinal, plainError, points, rankAmong } from "../src/lib/hackathon-results";

test("names typed all in one case get capitals; others stay as typed", () => {
  assert.equal(displayName("tarun teja patro"), "Tarun Teja Patro");
  assert.equal(displayName("VENKATA JAIRAM SHARMA MERIKAPUDI"), "Venkata Jairam Sharma Merikapudi");
  assert.equal(displayName("  anne-marie  o'brien "), "Anne-Marie O'Brien");
  assert.equal(displayName("Shristi Sharmistha"), "Shristi Sharmistha");
  assert.equal(displayName("McKenzie deSilva"), "McKenzie deSilva");
  assert.equal(displayName("1234"), "1234");
});

test("ordinals", () => {
  assert.deepEqual([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 74, 101, 111].map(ordinal), ["1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "22nd", "23rd", "74th", "101st", "111th"]);
});

test("ties share a place, and the next place skips", () => {
  const totals = [94.74, 93.97, 93.97, 80];
  assert.equal(rankAmong(94.74, totals), 1);
  assert.equal(rankAmong(93.97, totals), 2);
  assert.equal(rankAmong(80, totals), 4);
});

test("scores show at most two decimals", () => {
  assert.equal(points(86.7), "86.7");
  assert.equal(points(70), "70");
  assert.equal(points(62.704), "62.7");
  assert.equal(points(46.765), "46.77");
});

test("the AI draft's notes drop the lines meant for judges", () => {
  const notes = [
    "README documents inputs and outputs.",
    "- No PROMPTS.md in the repo.",
    "Check by hand: POST the demo case to the live URL.",
    "To check by hand: open the import link.",
    "To verify by hand: GitHub PROMPTS.md link vs repo copy.",
    "",
  ].join("\n");
  assert.deepEqual(notesForTeam(notes), ["README documents inputs and outputs.", "No PROMPTS.md in the repo."]);
});

test("the AI draft's notes keep what it saw, not what it asked the judges or doubted from old knowledge", () => {
  const notes = [
    "- Live link returns HTTP 200; verify the endpoint accepts the exact payload by hand.",
    "- Suspicious: model names like \"claude-opus-5-5\" do not appear to exist.",
    "- The log lists \"Google Antigravity\", a known Easter egg, so it may be padded.",
    "- The engine is rule-based; this fits the problem but should be verified against edge cases.",
    "- package.json pins TypeScript ^7.0.2, which looks implausible; the README documents the API.",
    "- No missing AI log; prompting is not in the 0–2 range.",
    "- PROMPTS.md shows steering (e.g., a locked JSON schema). Worth checking by hand: the 30-record packet.",
  ].join("\n");
  assert.deepEqual(notesForTeam(notes), [
    "Live link returns HTTP 200.",
    "The engine is rule-based.",
    "The README documents the API.",
    "PROMPTS.md shows steering (e.g., a locked JSON schema).",
  ]);
});

test("API failures are told plainly, never by echoing the reply", () => {
  // A 422 body can quote the hidden case's documents back.
  assert.equal(plainError('HTTP 422: {"detail":[{"loc":["body","documents",0,"content"],"input":{"id":"D1","text":"Offer letter"}}]}'), "Your API answered 422: the endpoint rejected the request's format.");
  assert.equal(plainError("HTTP 404"), "Your API answered 404: the endpoint was not found.");
  assert.equal(plainError('HTTP 401: {"protection":{"vercel_auth_callback":"https://vercel.com/sso-api?url=x"}}'), "Your API answered 401: the deployment is behind Vercel's login (Deployment Protection), so the case never reached your app.");
  assert.equal(plainError('HTTP 500: {"error":"Gemini API error: API key not valid"}'), "Your API answered 500: the AI service it calls refused (an API key, quota or credits problem).");
  assert.equal(plainError('HTTP 500: {"error":"A server error has occurred"}'), "Your API answered 500: the server hit an error.");
  assert.equal(plainError("The reply was not JSON: <html>Offer letter for Asha</html>"), "The reply was not JSON.");
  assert.equal(plainError("No answer within 30 seconds."), "No answer within 30 seconds.");
  assert.equal(plainError(null), null);
});

test("every announcement belongs to a real event, and its stories add up", () => {
  const events = new Set(HACKATHONS.map((h) => h.eventId));
  let found = 0;
  for (const h of HACKATHONS) {
    const a = announcementFor(h.eventId);
    if (!a) continue;
    found += 1;
    assert.ok(events.has(h.eventId));
    assert.ok(a.stories.length >= 1 && a.stories.length <= 3, `${h.eventId}: one to three stories`);
    assert.equal(new Set(a.stories.map((s) => s.code)).size, a.stories.length, `${h.eventId}: a team has one story`);
    for (const s of a.stories) {
      assert.match(s.code, /^[A-Z0-9]{6}$/);
      assert.ok(Math.abs(s.tests + s.judges - s.total) < 0.01, `${s.code}: tests plus judges is the total`);
      assert.ok(s.tests >= 0 && s.tests <= 70 && s.judges >= 0 && s.judges <= 30, `${s.code}: within 70 and 30`);
      assert.ok(s.why && s.move.title && s.move.body, `${s.code}: has its why and its move`);
    }
    // The repo is public: no email addresses or phone numbers in the announcement.
    const text = JSON.stringify(a);
    assert.doesNotMatch(text, /@[a-z0-9-]+\.[a-z]/i);
    assert.doesNotMatch(text, /\+?\d[\d ]{9,}\d/);
  }
  assert.equal(found, 2);
});

const ENTRY_TALLY = /\b(?:no|zero|all|\d[\d,]*)\s+(?:other\s+)?(?:entries|entry|teams|submissions|contenders|participants)\b/i;

test("the announcement never says how many entries there were", () => {
  let runs = 0;
  for (const h of HACKATHONS) {
    const a = announcementFor(h.eventId);
    if (!a) continue;
    runs += 1;
    for (const line of [...a.run.steps, a.run.result]) {
      // A number may count problems or winners, or say what every entry went through ("50 … sent to every API"); never how many entries.
      const rest = line.replace(/\b\d+ (?:problems?|winners?)\b/g, "");
      assert.ok(!/\d/.test(rest) || /\b(?:every|each)\b/i.test(rest), `${h.eventId}: "${line}"`);
    }
    // Nor do the rule and the stories: no "114 entries", and not that a problem had none.
    for (const text of [a.rule, ...a.stories.flatMap((s) => [s.why, s.move.title, s.move.body])]) {
      assert.doesNotMatch(text, ENTRY_TALLY, `${h.eventId}: "${text.slice(0, 80)}…"`);
    }
  }
  assert.equal(runs, 2);
});
