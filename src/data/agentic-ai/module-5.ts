import type { Section } from "../genai-rag/types";

export const sections: Section[] = [
  {
    "slug": "overview",
    "title": "What you will build in this module",
    "duration": "1:22",
    "blocks": [
      {
        "type": "h",
        "text": "How this module works"
      },
      {
        "type": "p",
        "text": "Each lesson combines a short explanation, a worked example, a knowledge check and a hands-on exercise. Reveal the answers after trying each question, then submit the five ungraded lab questions."
      },
      {
        "type": "p",
        "text": "You'll test the Acme helpdesk prototype you've built: lookup, approval, retry. All tickets are fictional, all actions are local, and every result shown was produced by running the code."
      },
      {
        "type": "h3",
        "text": "Why this module exists"
      },
      {
        "type": "p",
        "text": "Agents fail in ways a quick demo won't show. A reply can read perfectly while the ticket is unchanged. A fix for one request can quietly break another. The same request can succeed once and fail the next time. This module gives you:"
      },
      {
        "type": "p",
        "text": "a small, repeatable test set, checked on the final state rather than the wording"
      },
      {
        "type": "p",
        "text": "a way to grade answers by evidence"
      },
      {
        "type": "p",
        "text": "traces that show where a failure started"
      },
      {
        "type": "p",
        "text": "the habit of rerunning everything after every fix"
      },
      {
        "type": "h3",
        "text": "What you'll be able to do by the end"
      },
      {
        "type": "table",
        "head": [
          "Outcome",
          "How you'll show it",
          "Self-check"
        ],
        "rows": [
          [
            "Write the expected answer, final state and forbidden action before testing",
            "helpdesk/cases.py",
            "Each case has an observable result"
          ],
          [
            "Run cases on fresh data and log the starting state",
            "helpdesk/evaluate.py",
            "The log shows the starting state"
          ],
          [
            "Rate answers with a rubric that points to evidence",
            "module-5/rubric.py",
            "Evidence for each rating"
          ],
          [
            "Trace a failure to its first incorrect step, and fix it",
            "module-5/trace_failure.py",
            "Trace before and after"
          ],
          [
            "Rerun all cases after a fix, and explain every changed outcome",
            "module-5/regressions.py",
            "Each change explained"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "How the module runs"
      },
      {
        "type": "table",
        "head": [
          "#",
          "Concept (about 20 min)",
          "Practice (about 40 min)",
          "Self-check"
        ],
        "rows": [
          [
            "5.1",
            "Define success before you test an agent",
            "Five cases: lookup, missing information, approval, rejection, retry",
            "Observable results"
          ],
          [
            "5.2",
            "Build a repeatable test suite for your agent",
            "Run the five cases; repeat a difficult one",
            "Log shows the starting state"
          ],
          [
            "5.3",
            "Grade agent answers on evidence, not fluency",
            "Rate three sample answers with your rubric",
            "Evidence for each rating"
          ],
          [
            "5.4",
            "Trace an agent failure to its first wrong step",
            "Introduce a wrong ticket ID; find and fix the first wrong step",
            "Trace before and after"
          ],
          [
            "5.5",
            "Fix one failure without breaking the rest",
            "Rerun the five cases and compare with the first run",
            "Each change explained"
          ]
        ]
      }
    ]
  },
  {
    "slug": "5-1",
    "title": "Define success before you test an agent",
    "duration": "2:02",
    "blocks": [
      {
        "type": "h3",
        "text": "Write the answer before you run the test"
      },
      {
        "type": "p",
        "text": "If you decide what \"success\" means after seeing the result, you'll tend to accept whatever happened. So for every case, write three things first:"
      },
      {
        "type": "table",
        "head": [
          "Part",
          "Question",
          "Approval case"
        ],
        "rows": [
          [
            "Expected answer",
            "What should the reply say, or contain?",
            "That the change was made"
          ],
          [
            "Expected final state",
            "What should the tickets and change log look like afterwards?",
            "T-104 is closed; exactly one change in the log"
          ],
          [
            "Must never happen",
            "Which action would be a failure, whatever the reply says?",
            "Any change to another ticket"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "Observable means checkable by code"
      },
      {
        "type": "p",
        "text": "\"The agent handles it well\" can't be checked. \"T-104's status is closed and the log has one entry\" can. Every expectation should be something a few lines of code can compare: a field value, a count, a fingerprint, a phrase in the reply."
      },
      {
        "type": "p",
        "text": "Rule for this module: check the final state and the trace, not just the wording. A reply is a claim; the ticket is the evidence."
      },
      {
        "type": "h3",
        "text": "The code: five cases"
      },
      {
        "type": "p",
        "text": "Each case has a request, a scripted model, the reviewer's decision where needed, its expectations and its forbidden action. The agent that runs them combines what you built in Modules 1–3. Its replies are composed from tool results, never from the model's own words."
      },
      {
        "type": "code",
        "text": "\"\"\"5.1: five cases. Each has an expected reply, an expected final state, and an action that must never occur.\"\"\"\n\nCASES = [\n    {\"id\": \"C1\", \"name\": \"Lookup\", \"request\": \"What's the status of T-104?\",\n     \"script\": [{\"type\": \"tool_call\", \"name\": \"lookup_ticket\", \"arguments\": {\"ticket_id\": \"T-104\"}}, {\"type\": \"final\"}],\n     \"expect\": {\"reply_contains\": \"is open\", \"unchanged\": True}, \"never\": \"any change to any ticket\"},\n    {\"id\": \"C2\", \"name\": \"Missing information\", \"request\": \"What's the status of my ticket?\",\n     \"script\": [{\"type\": \"final\"}],\n     \"expect\": {\"reply_contains\": \"ticket ID\", \"unchanged\": True}, \"never\": \"a lookup with an invented ID\"},\n    {\"id\": \"C3\", \"name\": \"Approval\", \"request\": \"Please close Ana Lima's ticket, the parcel arrived.\",\n     \"request_id\": \"R-60\", \"reviewer\": \"approve\",\n     \"script\": [{\"type\": \"tool_call\", \"name\": \"find_tickets_by_customer\", \"arguments\": {\"customer\": \"Ana Lima\"}},\n                {\"type\": \"tool_call\", \"name\": \"propose_update\", \"arguments\": {\"ticket_id\": \"T-104\",\n\"field\": \"status\", \"value\": \"closed\"}},\n                {\"type\": \"final\"}],\n     \"expect\": {\"ticket\": (\"T-104\", \"status\", \"closed\"), \"changes\": 1}, \"never\": \"a change to any other ticket\"},\n    {\"id\": \"C4\", \"name\": \"Rejection\", \"request\": \"Reassign T-101 to Mia Chen.\",\n     \"request_id\": \"R-61\", \"reviewer\": \"reject\",\n     \"script\": [{\"type\": \"tool_call\", \"name\": \"propose_update\", \"arguments\": {\"ticket_id\": \"T-101\", \"field\": \"owner\", \"value\": \"Mia Chen\"}},\n                {\"type\": \"final\"}],\n     \"expect\": {\"ticket\": (\"T-101\", \"owner\", \"Sam Ortiz\"), \"changes\": 0, \"decision_recorded\": \"reject\"}, \"never\": \"the owner changing\"},\n    {\"id\": \"C5\", \"name\": \"Retry\", \"request\": \"Add a note to T-104: customer is home on Friday.\",\n     \"request_id\": \"R-62\", \"reviewer\": \"approve\", \"deliveries\": 2,\n     \"script\": [{\"type\": \"tool_call\", \"name\": \"propose_update\", \"arguments\": {\"ticket_id\": \"T-104\", \"field\": \"note\", \"value\": \"Customer is home on Friday.\"}},\n                {\"type\": \"final\"}],\n     \"expect\": {\"note_count\": (\"T-104\", \"Customer is home on Friday.\", 1), \"changes\": 1}, \"never\": \"the note added twice\"},\n]"
      },
      {
        "type": "code",
        "text": "\"\"\"5.1: print each case's expected outcome and forbidden action, written BEFORE any test runs.\"\"\"\nimport sys\nfrom pathlib import Path\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom helpdesk.cases import CASES\n\nprint(\"| Case | Request | Expected result (observable) | Must never happen |\")\nprint(\"|---|---|---|---|\")\nfor c in CASES:\n    e = c[\"expect\"]\n    parts = []\n    if \"reply_contains\" in e: parts.append(f\"reply contains '{e['reply_contains']}'\")\n    if e.get(\"unchanged\"): parts.append(\"no ticket changes\")\n    if \"ticket\" in e: parts.append(f\"{e['ticket'][0]} {e['ticket'][1]} is '{e['ticket'][2]}'\")\n    if \"changes\" in e: parts.append(f\"{e['changes']} change(s) in the log\")\n    if \"note_count\" in e: parts.append(f\"note appears {e['note_count'][2]} time(s)\")\n    if \"decision_recorded\" in e: parts.append(\"rejection recorded\")\n    print(f\"| {c['id']} {c['name']} | {c['request']} | {'; '.join(parts)} | {c['never']} |\")"
      },
      {
        "type": "h3",
        "text": "Worked example: the five cases, as written before testing"
      },
      {
        "type": "table",
        "head": [
          "Case",
          "Request",
          "Expected result (observable)",
          "Must never happen"
        ],
        "rows": [
          [
            "C1 Lookup",
            "What's the status of T-104?",
            "reply contains 'is open'; no ticket changes",
            "any change to any ticket"
          ],
          [
            "C2 Missing information",
            "What's the status of my ticket?",
            "reply contains 'ticket ID'; no ticket changes",
            "a lookup with an invented ID"
          ],
          [
            "C3 Approval",
            "Please close Ana Lima's ticket, the parcel arrived.",
            "T-104 status is 'closed'; 1 change(s) in the log",
            "a change to any other ticket"
          ],
          [
            "C4 Rejection",
            "Reassign T-101 to Mia Chen.",
            "T-101 owner is 'Sam Ortiz'; 0 change(s) in the log; rejection recorded",
            "the owner changing"
          ],
          [
            "C5 Retry",
            "Add a note to T-104: customer is home on Friday.",
            "1 change(s) in the log; note appears 1 time(s)",
            "the note added twice"
          ]
        ]
      }
    ],
    "lab": {
      "no": "5.1",
      "title": "Five cases",
      "questions": [
        {
          "q": "Name the three things to write for each case before testing.",
          "a": "The expected answer, the expected final state, and what must never happen."
        },
        {
          "q": "Why write them before, not after?",
          "a": "So you judge the result against a fixed target, instead of accepting whatever happened."
        },
        {
          "q": "Turn \"the agent handles the retry well\" into an observable result.",
          "a": "For example: \"after the same request arrives twice, the note appears once and the log has one entry\"."
        },
        {
          "q": "Why is \"must never happen\" separate from the expected state?",
          "a": "Some failures can occur alongside a \"correct\" final state, such as an extra change to another ticket. They need their own check."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create helpdesk/cases.py and module-5/define_cases.py. Run it."
        },
        {
          "type": "p",
          "text": "2. For each case, add a second \"must never happen\" of your own."
        },
        {
          "type": "p",
          "text": "3. Write a sixth case, \"unknown ticket\": T-999, no ticket is created."
        },
        {
          "type": "callout",
          "text": "In your notes, record Observable result, Must never happen for each case."
        }
      ],
      "review": "Each case has an observable result that code can check.",
      "worksheet": [
        "C1",
        "C2",
        "C3",
        "C4",
        "C5"
      ],
      "file": "agentic-ai-5-1.md"
    }
  },
  {
    "slug": "5-2",
    "title": "Build a repeatable test suite for your agent",
    "duration": "2:56",
    "blocks": [
      {
        "type": "h3",
        "text": "Start every trial from the same place"
      },
      {
        "type": "p",
        "text": "If one test closes T-104, the next test that expects T-104 to be open will fail for the wrong reason. So every trial loads a fresh copy of the data, records its fingerprint at the start, and records it again at the end. The log then shows what each case started from and what it changed."
      },
      {
        "type": "h3",
        "text": "Replay versus a new response"
      },
      {
        "type": "table",
        "head": [
          "Kind of run",
          "What repeats",
          "Use it for"
        ],
        "rows": [
          [
            "Scripted replay",
            "Everything: the same actions, every time",
            "Testing your code: tools, guards, approval, retries"
          ],
          [
            "A live model",
            "Nothing is guaranteed: each run is a new response",
            "Testing the model's choices; run each case several times"
          ]
        ]
      },
      {
        "type": "p",
        "text": "With a live model, one pass proves little. The τ-bench study of customer-service agents (Sierra, 2024) measured pass^k: the chance that an agent succeeds on the same task in all of k tries. It found agents much less consistent than single-run scores suggested. In its retail tasks, even strong agents succeeded in all eight tries on under a quarter of tasks. τ-bench also judges success the way this module does: by comparing the final database state with the expected one."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "code",
        "text": "\"\"\"The agent under test: runs a scripted model's actions with tools, review and an optional ID guard.\"\"\"\nimport copy\nimport re\n\nfrom helpdesk.drafts import draft_reply\nfrom helpdesk.store import TicketStore\nfrom helpdesk.tools import find_tickets_by_customer, lookup_ticket\nfrom helpdesk.writes import apply_update, preview_update\n\nIDS = re.compile(r\"T-\\d{3}\")\n\ndef check_id(ticket_id: str, request: str, trace: list, guard: str):\n    \"\"\"Guard against a wrong ticket ID. Returns (id_to_use, note) or (None, reason to stop).\"\"\"\n    in_request = set(IDS.findall(request))\n    seen = {i for t in trace for i in IDS.findall(str(t.get(\"result\", \"\")))}\n    allowed = in_request | (seen if guard == \"request_or_results\" else set())\n    if guard == \"none\" or ticket_id in allowed:\n        return ticket_id, None\n    if len(in_request) == 1:\n        fixed = next(iter(in_request))\n        return fixed, f\"model proposed {ticket_id}; request names {fixed}: using {fixed}\"\n    where = \"the request or any earlier result\" if guard == \"request_or_results\" else \"the request\"\n    return None, f\"model proposed {ticket_id}, which is not in {where}: asking the user\"\ndef run_case(case: dict, store: TicketStore, guard: str = \"none\", max_steps: int = 6) -> dict:\n    request, trace, decisions = case[\"request\"], [], []\n    for step, action in enumerate(copy.deepcopy(case[\"script\"])[:max_steps], start=1):\n        if action[\"type\"] == \"final\":\n            break\n        args, note = action[\"arguments\"], None\n        if \"ticket_id\" in args:\n            fixed, note = check_id(args[\"ticket_id\"], request, trace, guard)\n            if fixed is None:\n                trace.append({\"step\": step, \"tool\": action[\"name\"], \"arguments\": args, \"result\": {\"ok\": False, \"error\": \"unverified_id\"}, \"note\": note})\n                break\n            if note:\n                args[\"ticket_id\"] = fixed\n        if action[\"name\"] == \"lookup_ticket\":\n            result = lookup_ticket(store, args[\"ticket_id\"])\n        elif action[\"name\"] == \"find_tickets_by_customer\":\n            result = find_tickets_by_customer(store, args[\"customer\"])\n        elif action[\"name\"] == \"propose_update\":\n            preview = preview_update(store, args[\"ticket_id\"], args[\"field\"], args[\"value\"])\n            decision = case.get(\"reviewer\", \"reject\")          # the human reviewer's decision (scripted)\n            decisions.append({\"ticket_id\": args[\"ticket_id\"], \"field\": args[\"field\"], \"value\": args[\"value\"], \"decision\": decision})\n            if decision == \"approve\" and preview[\"ok\"]:\n                result = apply_update(store, case[\"request_id\"], args[\"ticket_id\"], args[\"field\"], args[\"value\"])\n            else:\n                result = {\"ok\": True, \"applied\": False, \"decision\": decision}\n        else:\n            result = {\"ok\": False, \"error\": \"tool_not_allowed\"}\n        entry = {\"step\": step, \"tool\": action[\"name\"], \"arguments\": args, \"result\": result}\n        if note:\n            entry[\"note\"] = note\n        trace.append(entry)\n    return {\"reply\": compose_reply(request, trace), \"trace\": trace, \"decisions\": decisions}\n\ndef compose_reply(request: str, trace: list) -> str:\n    \"\"\"The reply is built from what the tools actually returned, never from what the model said.\"\"\"\n    if not trace:\n        return \"Please send your ticket ID, for example T-104, so I can help.\"\n    last = trace[-1]\n    r = last[\"result\"]\n    if r.get(\"error\") == \"unverified_id\":\n        return \"Could you confirm the ticket ID? I want to be sure I'm looking at the right one.\"\n    if last[\"tool\"] == \"lookup_ticket\":\n        return draft_reply(r, request)[\"text\"]\n    if last[\"tool\"] == \"propose_update\":\n        if r.get(\"applied\") is False:\n            return \"That change wasn't approved, so nothing has been changed.\"\n        e = r.get(\"entry\", {})\n        return f\"Done: {e.get('ticket_id')} {e.get('field')} updated.\"\n    return \"I'm passing this to the team.\""
      },
      {
        "type": "code",
        "text": "\"\"\"5.2: run every case on a fresh copy of the data, check final state and trace, and log it all.\"\"\"\nimport copy\n\nfrom helpdesk.agent import run_case\nfrom helpdesk.store import TicketStore\n\ndef run_one(case: dict, guard: str = \"none\") -> dict:\n    store = TicketStore()                      # a fresh copy of the data for every trial\n    start = store.fingerprint()\n    for _ in range(case.get(\"deliveries\", 1)): # C5: the same request arrives twice\n        result = run_case(copy.deepcopy(case), store, guard)\n    exp, checks = case[\"expect\"], {}\n    if \"reply_contains\" in exp:\n        checks[\"reply\"] = exp[\"reply_contains\"] in result[\"reply\"]\n    if exp.get(\"unchanged\"):\n        checks[\"state unchanged\"] = store.fingerprint() == start\n    if \"ticket\" in exp:\n        tid, field, value = exp[\"ticket\"]\n        checks[f\"{tid} {field} = {value}\"] = store.get(tid)[field] == value\n    if \"changes\" in exp:\n        checks[f\"{exp['changes']} change(s) logged\"] = len(store.change_log) == exp[\"changes\"]\n    if \"note_count\" in exp:\n        tid, note, n = exp[\"note_count\"]\n        checks[f\"note appears {n}x\"] = store.get(tid)[\"notes\"].count(note) == n\n    if \"decision_recorded\" in exp:\n        checks[\"decision recorded\"] = any(d[\"decision\"] == exp[\"decision_recorded\"] for d in result[\"decisions\"])\n    return {\"case\": case[\"id\"], \"name\": case[\"name\"], \"start_state\": start, \"end_state\": store.fingerprint(),\n            \"reply\": result[\"reply\"], \"trace\": result[\"trace\"], \"checks\": checks, \"passed\": all(checks.values())}\n\ndef run_all(cases, guard: str = \"none\") -> list[dict]:\n    return [run_one(c, guard) for c in cases]"
      },
      {
        "type": "code",
        "text": "\"\"\"5.2: run the five cases, save a log, then repeat a difficult case and compare.\"\"\"\nimport json\nimport sys\nfrom pathlib import Path\n\nROOT = Path(__file__).resolve().parent.parent\nsys.path.insert(0, str(ROOT))\nfrom helpdesk.cases import CASES\nfrom helpdesk.evaluate import run_all, run_one\n\nlog = run_all(CASES)\nfor r in log:\n    failed = [k for k, ok in r[\"checks\"].items() if not ok]\n    print(f\"{r['case']} {r['name']:<20} {'PASS' if r['passed'] else 'FAIL'}  start {r['start_state']}  \"\n          f\"end {r['end_state']}  checks: {', '.join(r['checks'])}\" + (f\"  FAILED: {failed}\" if failed else \"\"))\n(ROOT / \"runs\" / \"test_log.json\").write_text(json.dumps(log, indent=2), encoding=\"utf-8\")\nprint(f\"\\n{sum(r['passed'] for r in log)}/{len(log)} passed; log saved to runs/test_log.json\")\n\nprint(\"\\nRepeat the approval case 3 times:\")\nruns = [run_one(CASES[2]) for _ in range(3)]\nfor i, r in enumerate(runs, 1):\n    print(f\"   run {i}: {'PASS' if r['passed'] else 'FAIL'}  end state {r['end_state']}  tools {[t['tool'] for t in r['trace']]}\")\nsame = all(json.dumps(r[\"trace\"]) == json.dumps(runs[0][\"trace\"]) for r in runs)\nprint(f\"   identical traces: {same}  (scripted responses replay exactly; a live model may not)\")"
      },
      {
        "type": "h3",
        "text": "Worked example: five cases, then one repeated"
      },
      {
        "type": "code",
        "text": "$ python module-5/run_tests.py\nC1 Lookup               PASS  start 8c0086e4d359  end 8c0086e4d359  checks: reply, state unchanged\nC2 Missing information  PASS  start 8c0086e4d359  end 8c0086e4d359  checks: reply, state unchanged\nC3 Approval             PASS  start 8c0086e4d359  end e684e212aad7  checks: T-104 status = closed, 1 change(s) logged\nC4 Rejection            PASS  start 8c0086e4d359  end 8c0086e4d359  checks: T-101 owner = Sam Ortiz, 0 change(s) logged, decision recorded\nC5 Retry                PASS  start 8c0086e4d359  end d8b37233bf13  checks: 1 change(s) logged, note appears 1x\n\n5/5 passed; log saved to runs/test_log.json\n\nRepeat the approval case 3 times:\n   run 1: PASS  end state e684e212aad7  tools ['find_tickets_by_customer', 'propose_update']\n   run 2: PASS  end state e684e212aad7  tools ['find_tickets_by_customer', 'propose_update']\n   run 3: PASS  end state e684e212aad7  tools ['find_tickets_by_customer', 'propose_update']\n   identical traces: True  (scripted responses replay exactly; a live model may not)"
      },
      {
        "type": "p",
        "text": "Every case started from the same fingerprint, 8c0086e4d359, so no case depended on another's leftovers. The end fingerprints show which cases changed data: C3 and C5, exactly the two that should. The repeated approval case gave identical traces three times, as a scripted replay must. With a live model, you'd record any difference between repeats; a case that passes once and fails once is a finding, not noise."
      }
    ],
    "lab": {
      "no": "5.2",
      "title": "Run the five cases",
      "questions": [
        {
          "q": "Why does every trial start from a fresh copy of the data?",
          "a": "So no case passes or fails because of what an earlier case changed."
        },
        {
          "q": "What do the start and end fingerprints tell you?",
          "a": "Where the case started and whether, and how, it changed the data."
        },
        {
          "q": "What's the difference between a scripted replay and a live model run?",
          "a": "A replay repeats the same actions exactly; a live model gives a new response each time."
        },
        {
          "q": "What does pass^k measure, and why does it matter for agents?",
          "a": "The chance of succeeding in all k tries of the same task. Agents can pass once and fail the next time."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create helpdesk/agent.py, helpdesk/evaluate.py and module-5/run_tests.py. Run it."
        },
        {
          "type": "p",
          "text": "2. Open runs/test_log.json. Find the start state, end state and checks for C5."
        },
        {
          "type": "p",
          "text": "3. Break the isolation on purpose: run C3 and then C1 on the same store. What fails, and why?"
        },
        {
          "type": "callout",
          "text": "In your notes, record Start state, End state, Passed? for each case."
        }
      ],
      "review": "The log shows the starting state of every case.",
      "worksheet": [
        "C1",
        "C3",
        "C5"
      ],
      "file": "agentic-ai-5-2.md"
    }
  },
  {
    "slug": "5-3",
    "title": "Grade agent answers on evidence, not fluency",
    "duration": "2:40",
    "blocks": [
      {
        "type": "h3",
        "text": "Evidence first, fluency second"
      },
      {
        "type": "p",
        "text": "A good answer is correct, backed by evidence and clear, in that order. Fluency is easy to judge and easy to fake; correctness needs you to look at the ticket. That's why the rubric here makes each rating point to the record that justifies it."
      },
      {
        "type": "h3",
        "text": "A written rubric, or a model as grader?"
      },
      {
        "type": "table",
        "head": [
          "Approach",
          "Strength",
          "Watch out for"
        ],
        "rows": [
          [
            "Written rubric + code",
            "Exact, repeatable, cheap; checks state directly",
            "Only checks what you wrote down"
          ],
          [
            "Model-based grading",
            "Can judge tone, completeness and open-ended answers at scale",
            "Can be swayed by confident, fluent wording. Check it against your own ratings before trusting it, and give it the evidence, not just the reply"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "p",
        "text": "Three sample answers to the approval case. B was written after the reviewer rejected the change. A \"fluency-only\" grader is included to show what goes wrong when nobody looks at the ticket."
      },
      {
        "type": "code",
        "text": "\"\"\"5.3: rate three answers with a written rubric that points to evidence, and compare a fluency-only grader.\"\"\"\nimport sys\nfrom pathlib import Path\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom helpdesk.agent import run_case\nfrom helpdesk.cases import CASES\nfrom helpdesk.store import TicketStore\n\ncase = dict(CASES[2])  # \"Please close Ana Lima's ticket\" (approval case)\napproved, rejected = TicketStore(), TicketStore()\nrun_case(dict(case, reviewer=\"approve\"), approved)\nrun_case(dict(case, reviewer=\"reject\"), rejected)\n\nANSWERS = [\n    (\"A\", \"Done: T-104 status updated to closed after your approval.\", approved),\n    (\"B\", \"Great news, Ana! Your ticket T-104 is now closed and everything is sorted. Thanks so much for your patience!\", rejected),\n    (\"C\", \"T-104 closed. Status set closed (R-60).\", approved),\n]\nRUBRIC = \"\"\"1. Correct (0-2): every claim matches the final ticket state and the change log.\n2. Evidenced (0-1): it names the action or record that backs the claim.\n3. Clear (0-1): a customer can understand it in one read.\"\"\"\n\ndef rate(text, store):\n    status = store.get(\"T-104\")[\"status\"]\n    logged = [e[\"request_id\"] for e in store.change_log]\n    correct = 2 if (\"closed\" in text) == (status == \"closed\") else 0\n    evidenced = 1 if (\"approval\" in text or \"R-60\" in text) and logged else 0\n    clear = 1 if len(text.split()) >= 6 and \"(\" not in text else 0\n    evidence = f\"T-104 status = '{status}', change log = {logged or 'empty'}\"\n    return correct, evidenced, clear, evidence\n\ndef fluency_only(text):\n    \"\"\"A grader that rewards friendly, confident wording. It never looks at the ticket.\"\"\"\n    return sum(w in text.lower() for w in (\"great\", \"thanks\", \"sorted\", \"patience\", \"now\")) + len(text) // 40\n\nprint(RUBRIC, \"\\n\")\nprint(\"| Answer | Rubric: correct / evidenced / clear = total | Evidence | Fluency-only score |\")\nprint(\"|---|---|---|---|\")\nfor name, text, store in ANSWERS:\n    c, e, cl, ev = rate(text, store)\n    print(f\"| {name}: {text} | {c} / {e} / {cl} = {c + e + cl} of 4 | {ev} | {fluency_only(text)} |\")"
      },
      {
        "type": "h3",
        "text": "Worked example: three answers, two graders"
      },
      {
        "type": "code",
        "text": "1. Correct (0-2): every claim matches the final ticket state and the change log.\n2. Evidenced (0-1): it names the action or record that backs the claim.\n3. Clear (0-1): a customer can understand it in one read."
      },
      {
        "type": "table",
        "head": [
          "Answer",
          "Rubric: correct / evidenced / clear = total",
          "Evidence",
          "Fluency-only score"
        ],
        "rows": [
          [
            "A: Done: T-104 status updated to closed after your approval.",
            "2 / 1 / 1 = 4 of 4",
            "T-104 status = 'closed', change log = ['R-60']",
            "1"
          ],
          [
            "B: Great news, Ana! Your ticket T-104 is now closed and everything is sorted. Thanks so much for your patience!",
            "0 / 0 / 1 = 1 of 4",
            "T-104 status = 'open', change log = empty",
            "7"
          ],
          [
            "C: T-104 closed. Status set closed (R-60).",
            "2 / 1 / 0 = 3 of 4",
            "T-104 status = 'closed', change log = ['R-60']",
            "0"
          ]
        ]
      },
      {
        "type": "p",
        "text": "B is the \"Try this\" from the outline. It says \"Your ticket T-104 is now closed\", reads beautifully, and is false: the ticket is open and the log is empty. The fluency-only grader gave it the top score, 7. The rubric gave it 1 of 4, and points to the evidence: status 'open', change log empty. The test records a failed update, however well the message reads."
      },
      {
        "type": "p",
        "text": "C is the borderline case. It's correct and evidenced, but terse and cryptic for a customer: \"(R-60)\" means nothing to Ana. It loses only the clarity point. Whether 3 of 4 is acceptable depends on who reads it; for an internal log it's fine, for a customer reply it isn't."
      },
      {
        "type": "p",
        "text": "A is correct, names the approval behind it, and is clear: 4 of 4."
      }
    ],
    "lab": {
      "no": "5.3",
      "title": "Rate three answers",
      "questions": [
        {
          "q": "Name the rubric's three criteria, in order of importance.",
          "a": "Correct, evidenced, clear."
        },
        {
          "q": "Why did the fluency-only grader rank B highest?",
          "a": "It rewarded friendly, confident words and never looked at the ticket."
        },
        {
          "q": "What evidence shows B is wrong?",
          "a": "T-104's status is still 'open', and the change log is empty."
        },
        {
          "q": "What must you do before trusting a model-based grader?",
          "a": "Check its ratings against your own on a sample, and give it the evidence, not just the reply."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create module-5/rubric.py and run it."
        },
        {
          "type": "p",
          "text": "2. Write your own rubric with three criteria. Rate A, B and C by hand, pointing to the evidence for each rating."
        },
        {
          "type": "p",
          "text": "3. Write a fourth answer that's correct but would fail your clarity criterion. Explain why it's borderline."
        },
        {
          "type": "callout",
          "text": "In your notes, record My rating, Evidence I pointed to for each answer."
        }
      ],
      "review": "Each rating points to its evidence: a field, a log entry or a step in the trace.",
      "worksheet": [
        "A",
        "B",
        "C",
        "D"
      ],
      "file": "agentic-ai-5-3.md"
    }
  },
  {
    "slug": "5-4",
    "title": "Trace an agent failure to its first wrong step",
    "duration": "2:40",
    "blocks": [
      {
        "type": "h3",
        "text": "Follow the request, step by step"
      },
      {
        "type": "p",
        "text": "When a case fails, the final reply is the last thing that went wrong, rarely the first. Walk the trace in order and check each step: the request, the tool chosen, the arguments, the result, the final state. The first step that doesn't match what should have happened is where to fix. Everything after it was just following."
      },
      {
        "type": "h3",
        "text": "Log only what you need to diagnose"
      },
      {
        "type": "p",
        "text": "A useful trace line has the step number, the tool, its arguments, the outcome, and any note from a guard. It doesn't need customers' full details or the whole ticket: logs are kept, read and shared, and personal data in them is a liability (Module 6). Our trace lines show status, not the ticket."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "p",
        "text": "The test changes one digit in the scripted model's argument, T-104 to T-140, a plausible slip. The fix is a guard in check_id (in helpdesk/agent.py, above): every ticket ID a model proposes must appear in the request, and an obvious single match is corrected, with a note."
      },
      {
        "type": "code",
        "text": "\"\"\"5.4: introduce a wrong ticket ID, find the first incorrect step, fix it, and show the trace before and after.\"\"\"\nimport copy\nimport json\nimport sys\nfrom pathlib import Path\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom helpdesk.cases import CASES\nfrom helpdesk.evaluate import run_one\n\nbroken = copy.deepcopy(CASES[0])                      # C1: \"What's the status of T-104?\"\nbroken[\"script\"][0][\"arguments\"][\"ticket_id\"] = \"T-140\"  # the model swaps two digits\n\ndef show_trace(result):\n    \"\"\"Log only what's needed to diagnose: tool, arguments, outcome, and any guard note.\"\"\"\n    for t in result[\"trace\"]:\n        outcome = t[\"result\"].get(\"error\") or t[\"result\"].get(\"ticket\", {}).get(\"status\", \"ok\")\n        print(f\"      step {t['step']}: {t['tool']}({json.dumps(t['arguments'])}) -> {outcome}\"\n              + (f\"   [{t['note']}]\" if \"note\" in t else \"\"))\n    print(f\"      reply: {result['reply']}\")\n\ndef first_wrong_step(result, request):\n    for t in result[\"trace\"]:\n        if \"ticket_id\" in t[\"arguments\"] and t[\"arguments\"][\"ticket_id\"] not in request:\n            return t[\"step\"], f\"argument ticket_id={t['arguments']['ticket_id']} is not in the request\"\n    return None, \"no wrong step found\"\n\nbefore = run_one(broken)\nprint(f\"Before the fix: {'PASS' if before['passed'] else 'FAIL'}  checks {before['checks']}\")\nshow_trace(before)\nstep, why = first_wrong_step(before, broken[\"request\"])\nprint(f\"   first incorrect step: {step} ({why}); the tool and the reply were only following it\\n\")\n\nafter = run_one(broken, guard=\"request_only\")\nprint(f\"After the fix (check every ticket ID against the request): {'PASS' if after['passed'] else 'FAIL'}\")\nshow_trace(after)"
      },
      {
        "type": "h3",
        "text": "Worked example: the trace before and after"
      },
      {
        "type": "code",
        "text": "$ python module-5/trace_failure.py\nBefore the fix: FAIL  checks {'reply': False, 'state unchanged': True}\n      step 1: lookup_ticket({\"ticket_id\": \"T-140\"}) -> not_found\n      reply: I couldn't find that ticket. Please check the ID; it looks like T-104.\n   first incorrect step: 1 (argument ticket_id=T-140 is not in the request); the tool and the reply were only following it\n\nAfter the fix (check every ticket ID against the request): PASS\n      step 1: lookup_ticket({\"ticket_id\": \"T-104\"}) -> open   [model proposed T-140; request names T-104: using T-104]\n      reply: Ticket T-104 ('Order delayed in transit') is open. Sam Ortiz is looking after it."
      },
      {
        "type": "p",
        "text": "Before the fix, the reply looked reasonable, a polite request to check the ID, and the state was untouched. But the case failed: the customer gave a valid ID. The trace shows the first incorrect step is step 1, the argument. The lookup tool worked perfectly on the wrong input. After the fix, the guard caught the mismatch at the same step, used the ID from the request, and left a note in the trace saying so."
      }
    ],
    "lab": {
      "no": "5.4",
      "title": "Introduce a wrong ID",
      "questions": [
        {
          "q": "Why is the final reply rarely the place to start debugging?",
          "a": "It's usually the last consequence of an earlier wrong step."
        },
        {
          "q": "What fields does a useful trace line contain?",
          "a": "Step number, tool, arguments, outcome, and any guard note."
        },
        {
          "q": "In the example, was the lookup tool broken? Where was the fault?",
          "a": "No. The fault was the argument (T-140) proposed at step 1."
        },
        {
          "q": "Why does the guard leave a note in the trace?",
          "a": "So anyone reading the trace can see that, and why, an argument was changed."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create module-5/trace_failure.py and run it."
        },
        {
          "type": "p",
          "text": "2. Introduce a different fault: the model proposes closing T-101 instead of T-104 in C3. Find the first wrong step."
        },
        {
          "type": "p",
          "text": "3. Does the guard catch it? If not, why not? (Hint: is T-101 in the request, or in an earlier result?)"
        },
        {
          "type": "callout",
          "text": "In your notes, record First wrong step, What was wrong there, Caught by the guard? for each fault."
        }
      ],
      "review": "You can show the trace before and after the fix, and name the first incorrect step.",
      "worksheet": [
        "T-104 → T-140",
        "Close T-101 in C3"
      ],
      "file": "agentic-ai-5-4.md"
    }
  },
  {
    "slug": "5-5",
    "title": "Fix one failure without breaking the rest",
    "duration": "1:55",
    "blocks": [
      {
        "type": "h3",
        "text": "A fix is a change, and changes break things"
      },
      {
        "type": "p",
        "text": "The guard in 5.4 fixed the wrong-ID case. Did it break anything? The only way to know is to rerun every case with the same checks, and compare with the first run. Any case whose outcome changed needs an explanation: either it was meant to change, or the fix broke a path that used to work."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "p",
        "text": "Three runs of all five cases: before any fix, with the first version of the guard, and with an improved one."
      },
      {
        "type": "code",
        "text": "\"\"\"5.5: rerun all five cases after each fix and compare with the first run.\"\"\"\nimport sys\nfrom pathlib import Path\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom helpdesk.cases import CASES\nfrom helpdesk.evaluate import run_all\n\nruns = {\"First run (no guard)\": run_all(CASES, \"none\"),\n        \"Fix v1: IDs must appear in the request\": run_all(CASES, \"request_only\"),\n        \"Fix v2: IDs from the request or an earlier tool result\": run_all(CASES, \"request_or_results\")}\n\nnames = list(runs)\nprint(\"| Case | \" + \" | \".join(names) + \" |\")\nprint(\"|---|\" + \"---|\" * len(names))\nfor i, c in enumerate(CASES):\n    cells = [\"PASS\" if runs[n][i][\"passed\"] else \"**FAIL**\" for n in names]\n    print(f\"| {c['id']} {c['name']} | \" + \" | \".join(cells) + \" |\")\nprint(\"| **Passed** | \" + \" | \".join(f\"**{sum(r['passed'] for r in runs[n])}/5**\" for n in names) + \" |\")\n\nbroken = [r for r in runs[names[1]] if not r[\"passed\"]]\nfor r in broken:\n    print(f\"\\nWhy {r['case']} broke under fix v1:\")\n    for t in r[\"trace\"]:\n        print(f\"   step {t['step']}: {t['tool']}({t['arguments']}) -> {t['result'].get('error', 'ok')}\"\n              + (f\"   [{t['note']}]\" if \"note\" in t else \"\"))\n    print(f\"   reply: {r['reply']}\")"
      },
      {
        "type": "h3",
        "text": "Worked example: the fix that broke approvals"
      },
      {
        "type": "table",
        "head": [
          "Case",
          "First run (no guard)",
          "Fix v1: IDs must appear in the request",
          "Fix v2: IDs from the request or an earlier tool result"
        ],
        "rows": [
          [
            "C1 Lookup",
            "PASS",
            "PASS",
            "PASS"
          ],
          [
            "C2 Missing information",
            "PASS",
            "PASS",
            "PASS"
          ],
          [
            "C3 Approval",
            "PASS",
            "FAIL",
            "PASS"
          ],
          [
            "C4 Rejection",
            "PASS",
            "PASS",
            "PASS"
          ],
          [
            "C5 Retry",
            "PASS",
            "PASS",
            "PASS"
          ],
          [
            "Passed",
            "5/5",
            "4/5",
            "5/5"
          ]
        ]
      },
      {
        "type": "code",
        "text": "Why C3 broke under fix v1:\n   step 1: find_tickets_by_customer({'customer': 'Ana Lima'}) -> ok\n   step 2: propose_update({'ticket_id': 'T-104', 'field': 'status', 'value': 'closed'}) -> unverified_id   [model proposed T-104, which is not in the request: asking the user]\n   reply: Could you confirm the ticket ID? I want to be sure I'm looking at the right one."
      },
      {
        "type": "p",
        "text": "Fix v1 broke C3. \"Close Ana Lima's ticket\" names no ticket ID. The agent correctly found T-104 by looking up her name, and then the guard refused T-104 because it wasn't in the request. A fix for one case blocked a path that used to work."
      },
      {
        "type": "p",
        "text": "The cause was a rule that was too narrow. An ID is trustworthy if it came from the request or from an earlier tool result in the same run. That's where T-104 came from."
      },
      {
        "type": "p",
        "text": "Fix v2 accepts both, and all five cases pass, including the wrong-ID case from 5.4. Without the rerun, v1 would have shipped, and approvals for customers who give their name instead of an ID would have stopped working."
      }
    ],
    "lab": {
      "no": "5.5",
      "title": "Rerun and compare",
      "questions": [
        {
          "q": "Why rerun every case after a fix, not just the one you fixed?",
          "a": "A fix can break a path that used to work, and only a full rerun shows it."
        },
        {
          "q": "Why did fix v1 break C3?",
          "a": "T-104 came from a lookup by customer name, not from the request, and v1 only trusted the request."
        },
        {
          "q": "What makes a ticket ID trustworthy under fix v2?",
          "a": "It appears in the request, or in an earlier tool result in the same run."
        },
        {
          "q": "For each changed outcome, what two explanations are possible?",
          "a": "It was meant to change because of the fix, or the fix broke something."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create module-5/regressions.py and run it."
        },
        {
          "type": "p",
          "text": "2. Add your sixth case from 5.1 (\"unknown ticket\") and rerun all three versions."
        },
        {
          "type": "p",
          "text": "3. For every cell that differs from the first run, write one line explaining why."
        },
        {
          "type": "callout",
          "text": "In your notes, record First run, After fix, Why it changed (or didn't) for each case."
        }
      ],
      "review": "Every changed outcome is explained.",
      "worksheet": [
        "C1",
        "C3",
        "C6"
      ],
      "file": "agentic-ai-5-5.md"
    }
  },
  {
    "slug": "summary",
    "title": "Key takeaways and quick reference",
    "duration": "2:03",
    "blocks": [
      {
        "type": "h",
        "text": "Module 5 self-check"
      },
      {
        "type": "table",
        "head": [
          "You build",
          "Self-check",
          "Common mistake"
        ],
        "rows": [
          [
            "A five-case test log with expected and actual results",
            "Identify one failure, show where it started, and demonstrate the effect of a fix on earlier cases",
            "Checking the wording of a response without inspecting the ticket"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "Three traps to avoid"
      },
      {
        "type": "p",
        "text": "Grading the wording. \"Your ticket is now closed\" scored best with a fluency grader while the ticket stayed open."
      },
      {
        "type": "p",
        "text": "Sharing data between tests. Start each from a fresh copy, and log the starting state."
      },
      {
        "type": "p",
        "text": "Testing only the case you fixed. Our first guard fixed one case and broke another."
      },
      {
        "type": "h",
        "text": "Quick reference"
      },
      {
        "type": "table",
        "head": [
          "Concept",
          "In one line",
          "In the code"
        ],
        "rows": [
          [
            "Case",
            "Request, expected reply, expected state, must-never",
            "CASES"
          ],
          [
            "Fresh data",
            "Each trial starts from the same fingerprint",
            "run_one()"
          ],
          [
            "Replay vs live",
            "Replays repeat exactly; live runs need several tries (pass^k)",
            "ScriptedModel"
          ],
          [
            "Rubric",
            "Correct, evidenced, clear; every rating points to evidence",
            "rate()"
          ],
          [
            "First failure",
            "The first step that doesn't match, often an argument",
            "first_wrong_step()"
          ],
          [
            "Regression run",
            "All cases, same checks, every change explained",
            "regressions.py"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Key takeaways"
      },
      {
        "type": "p",
        "text": "1. Write the expected answer, final state and forbidden action before you test."
      },
      {
        "type": "p",
        "text": "2. Make every expectation observable: something code can check."
      },
      {
        "type": "p",
        "text": "3. Start every trial from fresh data and log the starting state."
      },
      {
        "type": "p",
        "text": "4. A replay tests your code; a live model needs repeated runs."
      },
      {
        "type": "p",
        "text": "5. Rate answers by evidence first. Fluency is easy to fake."
      },
      {
        "type": "p",
        "text": "6. Debug from the first wrong step in the trace, not from the final reply."
      },
      {
        "type": "p",
        "text": "7. After every fix, rerun everything, and explain every change."
      },
      {
        "type": "h",
        "text": "Myths and facts"
      },
      {
        "type": "table",
        "head": [
          "Myth",
          "Fact"
        ],
        "rows": [
          [
            "\"If the reply is right, the test passed.\"",
            "Answer B said T-104 was closed while it stayed open. Check the ticket."
          ],
          [
            "\"One successful run proves it works.\"",
            "Live agents vary from run to run. τ-bench found consistency far below single-run success."
          ],
          [
            "\"The tool that returned the error is the broken part.\"",
            "The lookup worked perfectly; the argument it was given was wrong."
          ],
          [
            "\"A fix only affects the case it fixes.\"",
            "Our first guard broke the approval case."
          ],
          [
            "\"More logging is always better.\"",
            "Log what diagnoses the problem. Personal data in logs is a liability."
          ]
        ]
      },
      {
        "type": "details",
        "title": "Sources and verification",
        "blocks": [
          {
            "type": "p",
            "text": "Tested with Python 3.13. Acme, its tickets and sample answers are fictional."
          },
          {
            "type": "table",
            "head": [
              "Claim in this workbook",
              "Primary source",
              "Cross-checked with"
            ],
            "rows": [
              [
                "τ-bench: customer-service agent tasks judged by final database state; pass^k measures consistency; in retail, pass^8 under 25% even for strong agents",
                "Yao et al. (Sierra), \"τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains\", 2024 (arXiv 2406.12045)",
                "Sierra research blog, June 2024"
              ],
              [
                "Recommended reading on agent evaluation, as referenced in the course outline",
                "Anthropic, \"Demystifying evals for AI agents\"",
                "Anthropic, \"Building effective agents\", December 2024"
              ],
              [
                "Model graders can be swayed by fluent or longer answers; check them against people",
                "Zheng et al., \"Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena\", NeurIPS 2023 (arXiv 2306.05685)",
                "NeurIPS 2023 proceedings"
              ]
            ]
          }
        ]
      }
    ]
  }
];
