import type { Section } from "../genai-rag/types";

export const sections: Section[] = [
  {
    "slug": "overview",
    "title": "What you will build in this module",
    "duration": "1:24",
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
        "text": "Every ticket, person and company in the examples is fictional. Acme is the sample company whose helpdesk you'll build throughout the course. You start with six fictional support tickets and grow one prototype, module by module."
      },
      {
        "type": "h3",
        "text": "How each part works"
      },
      {
        "type": "table",
        "head": [
          "Step",
          "Time",
          "What you do"
        ],
        "rows": [
          [
            "1 Concept",
            "About 20 min",
            "Read the section. One idea, explored through the Acme helpdesk."
          ],
          [
            "2 Practice",
            "About 40 min",
            "Work through the practice sheet and add the piece to your prototype."
          ],
          [
            "3 Self-check",
            "A few minutes",
            "Compare your result with the self-check at the end of the practice sheet."
          ]
        ]
      },
      {
        "type": "h3",
        "text": "Scripted model responses: why the course uses them"
      },
      {
        "type": "p",
        "text": "Every core exercise uses scripted model responses: the replies a model would send, saved in your code and played back in order. That makes every run repeatable. The same input gives the same trace every time, so you can test the parts you write (the loop, the tools, the checks) without paying for, or waiting on, a model."
      },
      {
        "type": "p",
        "text": "Got approved model access? You can also compare a real model's tool choice with your scripted one. The code is built so a real model can be swapped in, as long as it returns the same shapes. You never need an API key for this course. If you do use one, the rule from every Klymb course holds: keep it in an environment variable, never in code, and use only fictional data."
      },
      {
        "type": "h3",
        "text": "Why this module exists"
      },
      {
        "type": "p",
        "text": "An agent is a program that lets a model choose its next step: which tool to call, with what, and when to stop. That freedom is useful and risky. Most agent failures are not clever. A loop that never stops; a tool called with the wrong ID; a reply that sounds right although no tool ever ran. You'll build the loop yourself, from plain Python, so you can see each of these happen and stop them."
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
            "Decide whether a request needs a single prompt, a fixed workflow or an agent",
            "Three classified requests",
            "A reason for each choice"
          ],
          [
            "Read and run a tool call: name, arguments, result",
            "module-1/lookup.py",
            "Each input gives a distinct result"
          ],
          [
            "Turn messages into validated JSON, then check the meaning",
            "module-1/intake.py",
            "A missing owner stays unknown"
          ],
          [
            "Write an agent loop with a stopping rule",
            "helpdesk/loop.py",
            "The loop stops at your limit"
          ],
          [
            "Connect a lookup to a reply draft, safely",
            "module-1/prototype.py",
            "No ticket changes during a lookup"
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
            "1.1",
            "Choose the right design: prompt, workflow or agent",
            "Classify a summary, a status lookup and a request to investigate a delay",
            "A reason for each"
          ],
          [
            "1.2",
            "Give an LLM tools with function calling",
            "Write a ticket lookup; try an existing ID, an unknown ID and an empty input",
            "Distinct results"
          ],
          [
            "1.3",
            "Turn customer messages into structured support tickets",
            "Turn three messages into JSON, one with no owner",
            "Owner stays unknown"
          ],
          [
            "1.4",
            "Build the loop at the heart of every AI agent",
            "Replay a lookup and an answer; then a lookup in a loop",
            "Stops at the limit"
          ],
          [
            "1.5",
            "Build a working helpdesk agent, end to end",
            "Run both paths on local data and save the calls",
            "No ticket changes"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "Before you start: set up once"
      },
      {
        "type": "code",
        "text": "mkdir acme-helpdesk && cd acme-helpdesk\npython -m venv .venv\nsource .venv/bin/activate        # Windows: .venv\\Scripts\\activate\npip install pydantic \"mcp>=2\" langgraph   # MCP and LangGraph are used from Module 2\nmkdir data helpdesk module-1 runs\ntouch helpdesk/__init__.py"
      },
      {
        "type": "p",
        "text": "Save the six fictional Acme tickets as data/tickets.json:"
      },
      {
        "type": "code",
        "text": "[\n  {\"id\": \"T-101\", \"title\": \"Password reset email not arriving\", \"customer\": \"Lena Park\", \"status\": \"open\", \"priority\": \"normal\", \"owner\": \"Sam Ortiz\", \"notes\": []},\n  {\"id\": \"T-102\", \"title\": \"Invoice shows the wrong VAT number\", \"customer\": \"Ravi Shah\", \"status\": \"open\", \"priority\": \"normal\", \"owner\": \"Mia Chen\", \"notes\": []},\n  {\"id\": \"T-103\", \"title\": \"Cannot add a second user to the account\", \"customer\": \"Tom Reid\", \"status\": \"pending\", \"priority\": \"low\", \"owner\": null, \"notes\": []},\n  {\"id\": \"T-104\", \"title\": \"Order delayed in transit\", \"customer\": \"Ana Lima\", \"status\": \"open\", \"priority\": \"high\", \"owner\": \"Sam Ortiz\", \"notes\": [\"Courier says the parcel is held at the depot.\"]},\n  {\"id\": \"T-105\", \"title\": \"Refund for a duplicate charge\", \"customer\": \"Joe Wells\", \"status\": \"closed\", \"priority\": \"normal\", \"owner\": \"Mia Chen\", \"notes\": []},\n  {\"id\": \"T-106\", \"title\": \"Login fails after password change\", \"customer\": \"Ines Costa\", \"status\": \"open\", \"priority\": \"high\", \"owner\": null, \"notes\": []}\n]"
      },
      {
        "type": "p",
        "text": "Your project will grow like this. Everything runs on your own computer, and every action stays local:"
      },
      {
        "type": "code",
        "text": "acme-helpdesk/\n  data/tickets.json      fictional tickets (never real customer data)\n  helpdesk/              the prototype: store, tools, loop, drafts…\n  module-1/ … module-6/  practice scripts and notes for each module\n  runs/                  saved traces of what the agent did"
      }
    ]
  },
  {
    "slug": "1-1",
    "title": "Choose the right design: prompt, workflow or agent",
    "duration": "4:32",
    "blocks": [
      {
        "type": "h3",
        "text": "Three ways to use a model"
      },
      {
        "type": "table",
        "head": [
          "Design",
          "What it is",
          "Acme example",
          "Freedom"
        ],
        "rows": [
          [
            "Single prompt",
            "One model call: text in, text out. No tools, no steps",
            "\"Summarise this long ticket thread in three lines\"",
            "None: you decide everything"
          ],
          [
            "Workflow",
            "A fixed sequence your code controls: the model fills in steps, but the path is set",
            "\"What's the status of T-104?\" → look up → write a reply",
            "Low: the model fills gaps; your code picks the path"
          ],
          [
            "Agent",
            "A loop where the model chooses its next step from allowed tools, until it's done or a limit is hit",
            "\"Find out why Ana's order is late\": check the ticket, the notes, maybe ask a question, decide",
            "High: the model picks the path"
          ]
        ]
      },
      {
        "type": "p",
        "text": "Anthropic's guide Building effective agents draws the same line. Workflows orchestrate models and tools through predefined code paths; agents dynamically direct their own processes and tool use. Its main advice is to find the simplest design that works, and add complexity only when it clearly improves results."
      },
      {
        "type": "h3",
        "text": "How much freedom does a request need?"
      },
      {
        "type": "p",
        "text": "Do you know the steps in advance? If yes, write them as a workflow. It's cheaper, faster and easier to test."
      },
      {
        "type": "p",
        "text": "Do the steps depend on what you find? \"Investigate\" usually means yes: the next step depends on the last result. That's where an agent earns its cost."
      },
      {
        "type": "p",
        "text": "What happens if it goes wrong? The more an action can change, the less freedom it should get, and the more checks and approvals (Module 3)."
      },
      {
        "type": "p",
        "text": "Rule for this course: start with the least freedom that does the job. Freedom is a cost you pay in testing, predictability and risk."
      },
      {
        "type": "h3",
        "text": "Case study: Klarna's AI assistant"
      },
      {
        "type": "p",
        "text": "In February 2024, the payments company Klarna announced that its AI assistant had handled 2.3 million customer conversations in its first month. That was two-thirds of its customer-service chats, which Klarna said was the work of about 700 full-time agents. It reported that errands were resolved in under 2 minutes instead of 11, with customer satisfaction on a par with human agents."
      },
      {
        "type": "p",
        "text": "In 2025 Klarna's chief executive, Sebastian Siemiatkowski, said the company would make sure customers could always reach a human. He said cost had been too dominant a factor in its approach, and that this had led to lower quality."
      },
      {
        "type": "h3",
        "text": "Why it matters for you"
      },
      {
        "type": "p",
        "text": "Most support requests are routine. Status, payment and refund questions follow known steps: a workflow, not open-ended autonomy."
      },
      {
        "type": "p",
        "text": "The hard cases are the expensive ones. Complaints, unusual problems and upset customers need judgement, and often a person."
      },
      {
        "type": "p",
        "text": "Design the handoff. Deciding what the system should not do on its own is part of the design, not an afterthought."
      },
      {
        "type": "h3",
        "text": "Reflection"
      },
      {
        "type": "p",
        "text": "1. Which of your team's requests follow the same steps every time?"
      },
      {
        "type": "p",
        "text": "2. Which need someone to investigate before anyone knows the steps?"
      },
      {
        "type": "p",
        "text": "3. Which should always reach a person, however good the agent is?"
      }
    ],
    "lab": {
      "no": "1.1",
      "title": "Classify three requests",
      "questions": [
        {
          "q": "What is the difference between a workflow and an agent?",
          "a": "In a workflow your code fixes the sequence of steps; in an agent the model chooses each next step."
        },
        {
          "q": "When does a request justify an agent's extra freedom?",
          "a": "When the steps can't be known in advance, because each depends on what the last one found."
        },
        {
          "q": "Why start with the least freedom that does the job?",
          "a": "Every extra freedom costs testing, predictability and risk; take only what the request needs."
        },
        {
          "q": "From the Klarna case, name one kind of request that should reach a person.",
          "a": "For example complaints, unusual problems, or upset customers: cases that need judgement."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "Decide whether each request needs a single prompt, a workflow or an agent. Write your reason, and what could go wrong if you gave it more freedom than it needs."
        },
        {
          "type": "details",
          "title": "Compare your choices",
          "blocks": [
            {
              "type": "table",
              "head": [
                "Request",
                "Design",
                "Reason"
              ],
              "rows": [
                [
                  "Summarise the T-104 thread",
                  "Single prompt",
                  "All the input is known; no tools or steps are needed. More freedom would only add cost."
                ],
                [
                  "Status of T-104",
                  "Workflow",
                  "The steps are fixed: look up, then reply. An agent might skip the lookup or wander."
                ],
                [
                  "Investigate Ana's delay",
                  "Agent",
                  "The next step depends on what each lookup finds. Keep it read-only and step-limited, and route any change for approval."
                ]
              ]
            }
          ]
        },
        {
          "type": "callout",
          "text": "In your notes, record Design, Reason, and the risk of too much freedom for each request."
        }
      ],
      "review": "Each request has a design and a reason. Use “Compare your choices” to review your reasoning.",
      "worksheet": [
        "\"Summarise the thread on T-104 for the team lead.\"",
        "\"What's the status of T-104?\"",
        "\"Ana's order is three days late. Find out why and tell her what we can do.\""
      ],
      "file": "agentic-ai-1-1.md"
    }
  },
  {
    "slug": "1-2",
    "title": "Give an LLM tools with function calling",
    "duration": "3:14",
    "blocks": [
      {
        "type": "h3",
        "text": "A tool call is just data"
      },
      {
        "type": "p",
        "text": "A model can't run code. When it wants information, it replies with a request: the name of a tool and the arguments to call it with. Your code reads that request, runs the matching function, and sends the result back. The model never touches your data directly; your code does, and only through the tools you allow."
      },
      {
        "type": "callout",
        "text": "Figure 1.2 – A tool call: the model asks, your code decides and acts."
      },
      {
        "type": "p",
        "text": "In Python, the model's request is simply a dictionary:"
      },
      {
        "type": "code",
        "text": "{\"type\": \"tool_call\", \"name\": \"lookup_ticket\", \"arguments\": {\"ticket_id\": \"T-104\"}}"
      },
      {
        "type": "h3",
        "text": "Every input deserves a distinct result"
      },
      {
        "type": "p",
        "text": "The model reads the result to decide what to do next, so the result must say clearly what happened. \"Not found\" and \"you didn't give me an ID\" need different next steps: one asks the user to check the ID, the other asks for one. A tool that returns None for both leaves the model guessing."
      },
      {
        "type": "table",
        "head": [
          "Input",
          "Result",
          "What the model should do next"
        ],
        "rows": [
          [
            "\"T-104\" (exists)",
            "ok: true and the ticket",
            "Answer from the ticket"
          ],
          [
            "\"T-999\" (doesn't exist)",
            "error: not_found",
            "Ask for a valid ID; never invent a ticket"
          ],
          [
            "\"\" (empty)",
            "error: empty_input",
            "Ask the user for the ID"
          ],
          [
            "\"order 12\" (not an ID)",
            "error: invalid_id",
            "Explain the format, such as T-104"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "p",
        "text": "Two files: a ticket store that hands out copies, so nothing outside it can change a ticket by accident, and the lookup tool."
      },
      {
        "type": "code",
        "text": "\"\"\"The ticket store: fictional Acme tickets, loaded from JSON. Every read returns a copy.\"\"\"\nimport copy\nimport hashlib\nimport json\nfrom pathlib import Path\n\nDATA = Path(__file__).resolve().parent.parent / \"data\" / \"tickets.json\"\nclass TicketStore:\n    def __init__(self, path: Path = DATA):\n        self._tickets = {t[\"id\"]: t for t in json.loads(Path(path).read_text(encoding=\"utf-8\"))}\n\n    def get(self, ticket_id: str) -> dict | None:\n        ticket = self._tickets.get(ticket_id)\n        return copy.deepcopy(ticket) if ticket else None  # callers can't change the store by accident\n\n    def ids(self) -> list[str]:\n        return sorted(self._tickets)\n\n    def fingerprint(self) -> str:\n        \"\"\"A short hash of every ticket: if it's the same before and after, nothing changed.\"\"\"\n        blob = json.dumps(self._tickets, sort_keys=True).encode()\n        return hashlib.sha256(blob).hexdigest()[:12]"
      },
      {
        "type": "code",
        "text": "\"\"\"Tools the agent may call. Each returns a dictionary: ok=True with data, or ok=False with an error.\"\"\"\nimport re\n\nfrom helpdesk.store import TicketStore\n\nTICKET_ID = re.compile(r\"^T-\\d{3}$\")\n\ndef lookup_ticket(store: TicketStore, ticket_id: str) -> dict:\n    \"\"\"Read one ticket. Never changes anything.\"\"\"\n    if not ticket_id or not ticket_id.strip():\n        return {\"ok\": False, \"error\": \"empty_input\", \"message\": \"No ticket ID was given.\"}\n    ticket_id = ticket_id.strip().upper()\n    if not TICKET_ID.match(ticket_id):\n        return {\"ok\": False, \"error\": \"invalid_id\", \"message\": f\"'{ticket_id}' is not a ticket ID like T-104.\"}\n    ticket = store.get(ticket_id)\n    if ticket is None:\n        return {\"ok\": False, \"error\": \"not_found\", \"message\": f\"No ticket {ticket_id} exists.\"}\n    return {\"ok\": True, \"ticket\": {k: ticket[k] for k in (\"id\", \"title\", \"status\", \"priority\", \"owner\")}}"
      },
      {
        "type": "p",
        "text": "And the practice script, which plays three tool calls a model might send:"
      },
      {
        "type": "code",
        "text": "\"\"\"1.2: a model's tool call is just data. Run the ticket lookup on three inputs.\"\"\"\nimport json\nimport sys\nfrom pathlib import Path\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom helpdesk.store import TicketStore\nfrom helpdesk.tools import lookup_ticket\n\nTOOLS = {\"lookup_ticket\": lookup_ticket}\n\n# What a model sends back when it wants a tool: a name and arguments. Here, written by hand.\nproposed_calls = [\n    {\"type\": \"tool_call\", \"name\": \"lookup_ticket\", \"arguments\": {\"ticket_id\": \"T-104\"}},\n    {\"type\": \"tool_call\", \"name\": \"lookup_ticket\", \"arguments\": {\"ticket_id\": \"T-999\"}},\n    {\"type\": \"tool_call\", \"name\": \"lookup_ticket\", \"arguments\": {\"ticket_id\": \"\"}},\n]\nstore = TicketStore()\nfor call in proposed_calls:\n    tool = TOOLS[call[\"name\"]]                 # 1. find the tool by name\n    result = tool(store, **call[\"arguments\"])  # 2. run it with the model's arguments\n    print(f\"{json.dumps(call['arguments'])} -> {json.dumps(result)}\")  # 3. the result goes back to the model"
      },
      {
        "type": "h3",
        "text": "Worked example: three inputs, three results"
      },
      {
        "type": "code",
        "text": "$ python module-1/lookup.py\n{\"ticket_id\": \"T-104\"} -> {\"ok\": true, \"ticket\": {\"id\": \"T-104\", \"title\": \"Order delayed in transit\", \"status\": \"open\", \"priority\": \"high\", \"owner\": \"Sam Ortiz\"}}\n{\"ticket_id\": \"T-999\"} -> {\"ok\": false, \"error\": \"not_found\", \"message\": \"No ticket T-999 exists.\"}\n{\"ticket_id\": \"\"} -> {\"ok\": false, \"error\": \"empty_input\", \"message\": \"No ticket ID was given.\"}"
      },
      {
        "type": "p",
        "text": "Notice the lookup returns only the fields a reply needs, and leaves out the customer's name and the notes. A tool's result is something the model will read and may repeat. Give it what it needs, not everything you have. You'll take this further in 2.5."
      }
    ],
    "lab": {
      "no": "1.2",
      "title": "Write a ticket lookup",
      "questions": [
        {
          "q": "Who actually runs a tool: the model or your code?",
          "a": "Your code. The model only proposes a call."
        },
        {
          "q": "Why should \"not found\" and \"empty input\" give different results?",
          "a": "They need different next steps: check the ID, or provide one."
        },
        {
          "q": "Why does TicketStore.get return a copy?",
          "a": "So nothing outside the store can change a ticket by editing what it was given."
        },
        {
          "q": "Why doesn't the lookup return the ticket's notes?",
          "a": "A reply doesn't need them, and the model may repeat whatever it's given. Return only what's needed."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create helpdesk/store.py, helpdesk/tools.py and module-1/lookup.py, and run python module-1/lookup.py."
        },
        {
          "type": "p",
          "text": "2. Add a fourth call with \"order 12\" as the ID. What does it return?"
        },
        {
          "type": "p",
          "text": "3. Add a call to a tool that doesn't exist, \"delete_ticket\". What happens? (In 1.4 the loop handles this properly.)"
        },
        {
          "type": "callout",
          "text": "In your notes, record Result (ok / error), What the model should do next for each input."
        }
      ],
      "review": "Each input has a distinct result: ok, not_found, empty_input and invalid_id.",
      "worksheet": [
        "T-104",
        "T-999",
        "(empty)",
        "order 12"
      ],
      "file": "agentic-ai-1-2.md"
    }
  },
  {
    "slug": "1-3",
    "title": "Turn customer messages into structured support tickets",
    "duration": "2:46",
    "blocks": [
      {
        "type": "h3",
        "text": "Define what a ticket needs"
      },
      {
        "type": "p",
        "text": "When a message arrives, the agent turns it into a structured ticket your code can route, store and test. Write the shape down first, with Pydantic: field names, types, and the allowed values for each."
      },
      {
        "type": "p",
        "text": "category and priority are limited to a fixed list ( Literal), so \"Billing!\" or \"urgent-ish\" are rejected."
      },
      {
        "type": "p",
        "text": "owner may be None. Unknown is a valid answer. A field that must always be filled in invites the model to make something up."
      },
      {
        "type": "h3",
        "text": "Two checks, in order"
      },
      {
        "type": "table",
        "head": [
          "Check",
          "Question",
          "Catches"
        ],
        "rows": [
          [
            "1 Format",
            "Are the fields there, with the right types and allowed values?",
            "Missing fields, wrong types, values outside the list"
          ],
          [
            "2 Meaning",
            "Does the message actually say this?",
            "Valid but invented values: an owner nobody named, a customer who isn't the sender"
          ]
        ]
      },
      {
        "type": "p",
        "text": "The second check is the one people skip. A reply can pass every format rule and still be wrong. Here, the scripted reply for the third message invents an owner."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "code",
        "text": "\"\"\"1.3: turn three messages into validated tickets. Check the format, then check the meaning.\"\"\"\nimport sys\nfrom pathlib import Path\nfrom typing import Literal\n\nfrom pydantic import BaseModel, ValidationError\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\n\nclass TicketIntake(BaseModel):\n    customer: str\n    summary: str\n    category: Literal[\"access\", \"billing\", \"delivery\", \"other\"]\n    priority: Literal[\"low\", \"normal\", \"high\"]\n    owner: str | None = None  # None means \"unknown\", and unknown is an honest answer\n\nMESSAGES = [\n    \"From Ana Lima: my order still hasn't arrived and I need it by Friday. Sam Ortiz is handling it.\",\n    \"From Ravi Shah: the invoice has the wrong VAT number on it. Please ask Mia Chen to fix it.\",\n    \"From Ines Costa: I changed my password and now I can't log in at all.\",\n]\n\n# Scripted model replies: exactly what a model returned for each message, saved so tests repeat.\nSCRIPTED_REPLIES = [\n    '{\"customer\": \"Ana Lima\", \"summary\": \"Order delayed, needed by Friday\", \"category\": \"delivery\", \"priority\": \"high\", \"owner\": \"Sam Ortiz\"}',\n    '{\"customer\": \"Ravi Shah\", \"summary\": \"Wrong VAT number on invoice\", \"category\": \"billing\", \"priority\": \"normal\", \"owner\": \"Mia Chen\"}',\n    '{\"customer\": \"Ines Costa\", \"summary\": \"Cannot log in after password change\", \"category\": \"access\", \"priority\": \"high\", \"owner\": \"Sam Ortiz\"}',\n]\n\ndef check_meaning(intake: TicketIntake, message: str) -> list[str]:\n    \"\"\"Valid JSON can still be wrong. Each field must be supported by the message itself.\"\"\"\n    problems = []\n    if intake.owner and intake.owner not in message:\n        problems.append(f\"owner '{intake.owner}' is not named in the message: set to unknown\")\n        intake.owner = None\n    if intake.customer not in message:\n        problems.append(f\"customer '{intake.customer}' is not in the message\")\n    return problems\n\nif __name__ == \"__main__\":\n    for message, reply in zip(MESSAGES, SCRIPTED_REPLIES):\n        try:\n            intake = TicketIntake.model_validate_json(reply)  # 1. format: fields and types\n        except ValidationError as err:\n            print(f\"INVALID FORMAT: {err.errors()[0]['msg']}\")\n            continue\n        problems = check_meaning(intake, message)            # 2. meaning: does the message say so?\n        print(intake.model_dump_json())\n        for p in problems:\n            print(f\"   meaning check: {p}\")"
      },
      {
        "type": "h3",
        "text": "Worked example: three messages"
      },
      {
        "type": "code",
        "text": "$ python module-1/intake.py\n{\"customer\":\"Ana Lima\",\"summary\":\"Order delayed, needed by Friday\",\"category\":\"delivery\",\"priority\":\"high\",\"owner\":\"Sam Ortiz\"}\n{\"customer\":\"Ravi Shah\",\"summary\":\"Wrong VAT number on invoice\",\"category\":\"billing\",\"priority\":\"normal\",\"owner\":\"Mia Chen\"}\n{\"customer\":\"Ines Costa\",\"summary\":\"Cannot log in after password change\",\"category\":\"access\",\"priority\":\"high\",\"owner\":null}\n   meaning check: owner 'Sam Ortiz' is not named in the message: set to unknown"
      },
      {
        "type": "p",
        "text": "All three replies passed the format check. The third named \"Sam Ortiz\" as owner, a plausible guess, since Sam owns two other tickets. But Ines's message names no one. The meaning check caught it and set the owner back to unknown, so a later step will ask instead of assuming."
      }
    ],
    "lab": {
      "no": "1.3",
      "title": "Three messages into JSON",
      "questions": [
        {
          "q": "Why is owner allowed to be None?",
          "a": "Because sometimes nobody has been named. Forcing a value invites an invented one."
        },
        {
          "q": "Name the two checks, in order, and what each catches.",
          "a": "Format (fields, types, allowed values), then meaning (does the message say so?)."
        },
        {
          "q": "The third reply was valid JSON. Why was it still wrong?",
          "a": "It named an owner the message never mentioned."
        },
        {
          "q": "What does Literal[\"low\", \"normal\", \"high\"] prevent?",
          "a": "Any priority outside those three values, such as \"urgent\"."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create module-1/intake.py and run it."
        },
        {
          "type": "p",
          "text": "2. Write a fourth message and a scripted reply with \"priority\": \"urgent\". Which check catches it?"
        },
        {
          "type": "p",
          "text": "3. Write a fifth where the reply gets the customer's name wrong. Does the meaning check catch it?"
        },
        {
          "type": "callout",
          "text": "In your notes, record Format check, Meaning check, Final owner for each message."
        }
      ],
      "review": "The message with no owner ends with \"owner\": null.",
      "worksheet": [
        "Ana Lima",
        "Ravi Shah",
        "Ines Costa",
        "Your 4th / 5th"
      ],
      "file": "agentic-ai-1-3.md"
    }
  },
  {
    "slug": "1-4",
    "title": "Build the loop at the heart of every AI agent",
    "duration": "3:51",
    "blocks": [
      {
        "type": "h3",
        "text": "Four steps, repeated"
      },
      {
        "type": "p",
        "text": "1. Read the proposed action from the model: a tool call, or a final answer."
      },
      {
        "type": "p",
        "text": "2. Call an allowed tool, and only an allowed one. A request for anything else gets an error, not an action."
      },
      {
        "type": "p",
        "text": "3. Record the result in the history, so the model sees it, and in the trace, so you see it."
      },
      {
        "type": "p",
        "text": "4. Decide what's next: loop again, or stop."
      },
      {
        "type": "p",
        "text": "This read–act–observe cycle is the pattern behind most agents. The ReAct research (Yao et al., 2022) showed that interleaving reasoning with tool actions in this way lets a model look things up and correct course as it goes."
      },
      {
        "type": "h3",
        "text": "Two ways to stop, and you need both"
      },
      {
        "type": "p",
        "text": "Completion: the model returns a final answer."
      },
      {
        "type": "p",
        "text": "A step limit: after N steps, stop whatever the model wants. Models can get stuck repeating the same call, or chasing a result that will never come. Without a limit, the loop runs until something breaks, or your budget does."
      },
      {
        "type": "p",
        "text": "Rule for this course: every loop has a step limit, and every trace says why it stopped."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "p",
        "text": "The scripted model plays saved responses in order. With repeat_last=True it keeps proposing the same action, like a stuck model."
      },
      {
        "type": "code",
        "text": "\"\"\"A scripted model: returns saved responses in order, so every run is repeatable.\nWith approved model access you can swap in a real model that returns the same shapes.\"\"\"\n\nclass ScriptedModel:\n    def __init__(self, responses: list[dict], repeat_last: bool = False):\n        self.responses, self.repeat_last, self.calls = list(responses), repeat_last, 0\n\n    def next_action(self, history: list[dict]) -> dict:\n        self.calls += 1\n        if self.responses:\n            action = self.responses.pop(0)\n            if not self.responses and self.repeat_last:\n                self.responses.append(action)  # keep proposing the same thing: a stuck model\n            return action\n        return {\"type\": \"final\", \"text\": \"(the script has no more responses)\"}"
      },
      {
        "type": "code",
        "text": "\"\"\"The agent loop: read the proposed action, call an allowed tool, record the result, decide what's next.\"\"\"\nfrom helpdesk.tools import lookup_ticket\n\nALLOWED_TOOLS = {\"lookup_ticket\": lookup_ticket}\n\ndef run_agent(model, store, request: str, max_steps: int = 5) -> dict:\n    history = [{\"role\": \"user\", \"content\": request}]\n    trace = []\n    for step in range(1, max_steps + 1):\n        action = model.next_action(history)\n        if action[\"type\"] == \"final\":                      # stop: the model says it's done\n            trace.append({\"step\": step, \"action\": \"final\", \"text\": action[\"text\"]})\n            return {\"stopped\": \"completed\", \"answer\": action[\"text\"], \"steps\": step, \"trace\": trace}\n        name, args = action[\"name\"], action.get(\"arguments\", {})\n        if name not in ALLOWED_TOOLS:                       # never run a tool that isn't on the list\n            result = {\"ok\": False, \"error\": \"tool_not_allowed\", \"message\": f\"No tool named {name}.\"}\n        else:\n            result = ALLOWED_TOOLS[name](store, **args)\n        trace.append({\"step\": step, \"action\": name, \"arguments\": args, \"result\": result})\n        history.append({\"role\": \"tool\", \"name\": name, \"content\": result})\n    return {\"stopped\": \"step_limit\", \"answer\": None, \"steps\": max_steps, \"trace\": trace}  # stop: limit reached"
      },
      {
        "type": "code",
        "text": "\"\"\"1.4: replay a lookup followed by an answer; then a model that repeats the lookup forever.\"\"\"\nimport sys\nfrom pathlib import Path\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom helpdesk.loop import run_agent\nfrom helpdesk.scripted import ScriptedModel\nfrom helpdesk.store import TicketStore\n\nlookup = {\"type\": \"tool_call\", \"name\": \"lookup_ticket\", \"arguments\": {\"ticket_id\": \"T-104\"}}\nanswer = {\"type\": \"final\", \"text\": \"Ticket T-104 is open. The order is delayed in transit.\"}\n\nfor title, model in [(\"Lookup, then answer\", ScriptedModel([lookup, answer])),\n                     (\"Lookup repeated forever\", ScriptedModel([lookup], repeat_last=True))]:\n    result = run_agent(model, TicketStore(), \"What's the status of T-104?\", max_steps=4)\n    print(f\"{title}: stopped = {result['stopped']} after {result['steps']} steps\")\n    for t in result[\"trace\"]:\n        print(f\"   step {t['step']}: {t['action']} {t.get('arguments', '')}\")"
      },
      {
        "type": "h3",
        "text": "Worked example: one that finishes, one that doesn't"
      },
      {
        "type": "code",
        "text": "$ python module-1/loop_demo.py\nLookup, then answer: stopped = completed after 2 steps\n   step 1: lookup_ticket {'ticket_id': 'T-104'}\n   step 2: final Lookup repeated forever: stopped = step_limit after 4 steps\n   step 1: lookup_ticket {'ticket_id': 'T-104'}\n   step 2: lookup_ticket {'ticket_id': 'T-104'}\n   step 3: lookup_ticket {'ticket_id': 'T-104'}\n   step 4: lookup_ticket {'ticket_id': 'T-104'}"
      },
      {
        "type": "p",
        "text": "The first run took two steps and stopped because the model answered. The second never answered. It looked up T-104 again and again, and the loop stopped at the limit of 4, with step_limit recorded as the reason. Without the limit, it would never have stopped."
      }
    ],
    "lab": {
      "no": "1.4",
      "title": "Replay, then loop",
      "questions": [
        {
          "q": "Name the four steps of the loop.",
          "a": "Read the proposed action, call an allowed tool, record the result, decide what's next."
        },
        {
          "q": "What are the two ways the loop stops?",
          "a": "Completion (a final answer) and the step limit."
        },
        {
          "q": "What happens when the model asks for a tool that isn't in ALLOWED_TOOLS?",
          "a": "It gets a tool_not_allowed error; nothing runs."
        },
        {
          "q": "Why record the stop reason in the trace?",
          "a": "So you can tell a finished run from one that was cut off."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create helpdesk/scripted.py, helpdesk/loop.py and module-1/loop_demo.py. Run it."
        },
        {
          "type": "p",
          "text": "2. Change max_steps to 2, then 10. Confirm the stuck run always stops exactly at the limit."
        },
        {
          "type": "p",
          "text": "3. Script a model that asks for delete_ticket. Check the trace shows tool_not_allowed, and that nothing changed."
        },
        {
          "type": "callout",
          "text": "In your notes, record Limit, Stopped because, Steps taken for each script."
        }
      ],
      "review": "The repeating loop stops at exactly the limit you set, and the trace says step_limit.",
      "worksheet": [
        "Lookup, then answer",
        "Lookup forever",
        "delete_ticket"
      ],
      "file": "agentic-ai-1-4.md"
    }
  },
  {
    "slug": "1-5",
    "title": "Build a working helpdesk agent, end to end",
    "duration": "3:16",
    "blocks": [
      {
        "type": "h3",
        "text": "Connect the lookup to a reply"
      },
      {
        "type": "p",
        "text": "The prototype handles one kind of request, \"What's the status of ticket X?\", end to end. The agent looks the ticket up, and a separate function drafts a reply from the result. Three design choices make it safe:"
      },
      {
        "type": "p",
        "text": "The draft is a separate object. It describes the ticket, it never edits it. Ticket data and the proposed response live apart, so a draft can be thrown away without consequence."
      },
      {
        "type": "p",
        "text": "A missing ticket is handled explicitly. \"Not found\" leads to a clear request for a valid ID, never to a reply about a ticket that doesn't exist."
      },
      {
        "type": "p",
        "text": "Every draft says what it's based on, and that's checked against the trace."
      },
      {
        "type": "h3",
        "text": "A plausible reply is not proof that a tool ran"
      },
      {
        "type": "p",
        "text": "Models can write \"Your ticket is closed\" without ever looking the ticket up. The sentence sounds right because it's the kind of thing support replies say. The defence is simple: every draft records which tool result it was based on, and verified() checks that the call really appears in this run's trace. No matching call, no reply."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "code",
        "text": "\"\"\"Reply drafts. A draft is a separate object: it never edits the ticket it describes.\"\"\"\n\ndef draft_reply(lookup_result: dict, customer_request: str) -> dict:\n    if not lookup_result[\"ok\"]:\n        if lookup_result[\"error\"] == \"not_found\":\n            text = \"I couldn't find that ticket. Please check the ID; it looks like T-104.\"\n        else:\n            text = \"Please send the ticket ID, for example T-104, so I can look it up.\"\n        return {\"ticket_id\": None, \"text\": text, \"based_on\": lookup_result[\"error\"]}\n    t = lookup_result[\"ticket\"]\n    text = f\"Ticket {t['id']} ('{t['title']}') is {t['status']}.\"\n    if t[\"owner\"]:\n        text += f\" {t['owner']} is looking after it.\"\n    return {\"ticket_id\": t[\"id\"], \"text\": text, \"based_on\": f\"lookup_ticket({t['id']})\"}\n\ndef verified(draft: dict, trace: list[dict]) -> bool:\n    \"\"\"A reply is only as good as the tool call behind it: was that lookup really in this run?\"\"\"\n    return any(f\"{t['action']}({t.get('arguments', {}).get('ticket_id')})\" == draft[\"based_on\"]\n               or t.get(\"result\", {}).get(\"error\") == draft[\"based_on\"] for t in trace)"
      },
      {
        "type": "code",
        "text": "\"\"\"1.5: look up a ticket, draft a reply, save the sequence of calls, and prove nothing changed.\"\"\"\nimport json\nimport sys\nfrom pathlib import Path\n\nROOT = Path(__file__).resolve().parent.parent\nsys.path.insert(0, str(ROOT))\nfrom helpdesk.drafts import draft_reply, verified\nfrom helpdesk.loop import run_agent\nfrom helpdesk.scripted import ScriptedModel\nfrom helpdesk.store import TicketStore\n\ndef handle(request: str, ticket_id: str, store: TicketStore) -> dict:\n    model = ScriptedModel([{\"type\": \"tool_call\", \"name\": \"lookup_ticket\", \"arguments\": {\"ticket_id\": ticket_id}},\n                           {\"type\": \"final\", \"text\": \"draft ready\"}])\n    run = run_agent(model, store, request, max_steps=3)\n    lookup = run[\"trace\"][0][\"result\"]\n    draft = draft_reply(lookup, request)\n    return {\"request\": request, \"trace\": run[\"trace\"], \"draft\": draft, \"verified\": verified(draft, run[\"trace\"])}\n\nif __name__ == \"__main__\":\n    store = TicketStore()\n    before = store.fingerprint()\n    runs = [handle(\"What's the status of T-104?\", \"T-104\", store),\n            handle(\"What's the status of T-999?\", \"T-999\", store)]\n    after = store.fingerprint()\n    for r in runs:\n        print(f\"{r['request']}\\n   draft: {r['draft']['text']}\\n   based on: {r['draft']['based_on']}  verified: {r['verified']}\")\n    print(f\"\\nTickets before: {before}   after: {after}   unchanged: {before == after}\")\n    out = ROOT / \"runs\" / \"prototype_calls.json\"\n    out.write_text(json.dumps(runs, indent=2), encoding=\"utf-8\")\n    print(f\"Saved the sequence of calls to {out.relative_to(ROOT)}\")\n\n    # A plausible reply with no tool behind it:\n    claim = {\"ticket_id\": \"T-104\", \"text\": \"Ticket T-104 is closed.\", \"based_on\": \"lookup_ticket(T-104)\"}\n    print(f\"\\nUnbacked reply '{claim['text']}' verified against an empty trace: {verified(claim, [])}\")"
      },
      {
        "type": "h3",
        "text": "Worked example: both paths, and a reply with nothing behind it"
      },
      {
        "type": "code",
        "text": "$ python module-1/prototype.py\nWhat's the status of T-104?\n   draft: Ticket T-104 ('Order delayed in transit') is open. Sam Ortiz is looking after it.\n   based on: lookup_ticket(T-104)  verified: True\nWhat's the status of T-999?\n   draft: I couldn't find that ticket. Please check the ID; it looks like T-104.\n   based on: not_found  verified: True\n\nTickets before: 8c0086e4d359   after: 8c0086e4d359   unchanged: True\nSaved the sequence of calls to runs/prototype_calls.json\n\nUnbacked reply 'Ticket T-104 is closed.' verified against an empty trace: False"
      },
      {
        "type": "p",
        "text": "Known ticket: the reply states the real status and owner, and is verified against the lookup in the trace."
      },
      {
        "type": "p",
        "text": "Unknown ticket: the reply asks for a valid ID and creates nothing."
      },
      {
        "type": "p",
        "text": "Nothing changed: the fingerprint of all six tickets is identical before and after both runs."
      },
      {
        "type": "p",
        "text": "The unbacked claim \"Ticket T-104 is closed\", which is also false, fails verification, because no lookup appears in its trace."
      },
      {
        "type": "p",
        "text": "The saved file runs/prototype_calls.json is your first trace: the exact sequence of calls, arguments and results. In Module 5 you'll use traces like it to find the first wrong step in a failing run."
      }
    ],
    "lab": {
      "no": "1.5",
      "title": "Run both paths and save the calls",
      "questions": [
        {
          "q": "Why keep the reply draft separate from the ticket?",
          "a": "So a draft can be discarded or changed without ever touching ticket data."
        },
        {
          "q": "What does the prototype do when the ticket doesn't exist?",
          "a": "It drafts a request for a valid ID, and creates nothing."
        },
        {
          "q": "How does the fingerprint show that a lookup changed nothing?",
          "a": "It hashes every ticket; the same hash before and after means nothing changed."
        },
        {
          "q": "Why did the claim \"Ticket T-104 is closed\" fail verification?",
          "a": "No lookup of T-104 appeared in its trace, so nothing backed the claim."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create helpdesk/drafts.py and module-1/prototype.py. Run it."
        },
        {
          "type": "p",
          "text": "2. Open runs/prototype_calls.json. Find the arguments and the result for each call."
        },
        {
          "type": "p",
          "text": "3. Add a third request with an empty ID. Does the draft ask for an ID?"
        },
        {
          "type": "p",
          "text": "4. Try this: a user asks for the status of T-104, then T-999. Check the first reply says \"open\", and the second asks for a valid ID."
        },
        {
          "type": "callout",
          "text": "In your notes, record Draft reply, Verified?, Tickets unchanged? for each request."
        }
      ],
      "review": "The fingerprint is the same before and after: no ticket changes during a lookup.",
      "worksheet": [
        "T-104",
        "T-999",
        "(empty)"
      ],
      "file": "agentic-ai-1-5.md"
    }
  },
  {
    "slug": "summary",
    "title": "Key takeaways and quick reference",
    "duration": "2:01",
    "blocks": [
      {
        "type": "h",
        "text": "Module 1 self-check"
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
            "A Python loop that looks up a ticket and drafts a response",
            "Try a missing ID and a repeated action. Check for a clear stop and no unintended changes",
            "Treating a plausible reply as proof that a tool ran"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "Three traps to avoid"
      },
      {
        "type": "p",
        "text": "Giving an agent freedom a workflow could handle. If you know the steps, write them down."
      },
      {
        "type": "p",
        "text": "A loop with no limit. A stuck model will repeat itself until something breaks."
      },
      {
        "type": "p",
        "text": "Trusting the reply instead of the trace. The trace shows what ran; the reply only shows what was said."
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
            "Workflow vs agent",
            "Your code picks the path vs the model picks the path",
            "1.1 classification"
          ],
          [
            "Tool call",
            "A name and arguments; your code runs it",
            "{\"name\": …, \"arguments\": …}"
          ],
          [
            "Distinct results",
            "Every outcome tells the model what to do next",
            "ok, not_found, empty_input, invalid_id"
          ],
          [
            "Structured output",
            "Check format, then meaning; unknown is allowed",
            "TicketIntake, check_meaning"
          ],
          [
            "Agent loop",
            "Read, act, record, decide; stop on completion or limit",
            "run_agent(…, max_steps)"
          ],
          [
            "Allowed tools",
            "Anything not listed gets an error, not an action",
            "ALLOWED_TOOLS"
          ],
          [
            "Verified reply",
            "Every draft names the tool result it's based on",
            "verified(draft, trace)"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Key takeaways"
      },
      {
        "type": "p",
        "text": "1. Use the least freedom that does the job: prompt, then workflow, then agent."
      },
      {
        "type": "p",
        "text": "2. A tool call is data. The model asks; your code checks, runs and returns."
      },
      {
        "type": "p",
        "text": "3. Give every outcome a distinct result, so the next step is clear."
      },
      {
        "type": "p",
        "text": "4. Check structured output twice: format, then meaning. Unknown is an honest value."
      },
      {
        "type": "p",
        "text": "5. Every loop has a step limit, and every trace records why it stopped."
      },
      {
        "type": "p",
        "text": "6. Keep drafts apart from data, and handle missing tickets explicitly."
      },
      {
        "type": "p",
        "text": "7. A plausible reply is not proof. Check the trace."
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
            "\"Agents are always better than workflows.\"",
            "For known steps, a workflow is cheaper, faster and easier to test. Agents earn their cost when steps depend on what's found."
          ],
          [
            "\"The model calls the tool.\"",
            "The model only asks. Your code decides whether to run it."
          ],
          [
            "\"Valid JSON means correct data.\"",
            "Our third reply was valid and invented an owner. Check meaning, not just format."
          ],
          [
            "\"The model will stop when it's done.\"",
            "A stuck model repeated the same lookup until the limit stopped it."
          ],
          [
            "\"If the reply says the ticket is closed, it is.\"",
            "Only the trace and the ticket itself can show that. Replies can be confident and unbacked."
          ]
        ]
      },
      {
        "type": "details",
        "title": "Sources and verification",
        "blocks": [
          {
            "type": "p",
            "text": "Tested with Python 3.13 and pydantic 2. Acme, its tickets and its people are fictional."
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
                "Workflows use predefined code paths; agents direct their own process and tool use; start with the simplest solution",
                "Anthropic, \"Building effective agents\", December 2024",
                "Anthropic documentation: tool use overview"
              ],
              [
                "Tool use: the model returns a tool name and arguments; the application runs the tool and returns the result",
                "Anthropic documentation: \"Tool use with Claude\"",
                "OpenAI and Google Gemini function-calling documentation"
              ],
              [
                "Reasoning interleaved with tool actions (ReAct)",
                "Yao et al., \"ReAct: Synergizing Reasoning and Acting in Language Models\", ICLR 2023 (arXiv 2210.03629)",
                "ICLR 2023 proceedings"
              ],
              [
                "Klarna, February 2024: 2.3 million conversations in the first month, two-thirds of chats, about 700 full-time agents' work, under 2 minutes vs 11",
                "Klarna press release, 27 February 2024",
                "Reuters; Forbes coverage, February 2024"
              ],
              [
                "Klarna, 2025: customers will always be able to reach a human; cost had been too dominant, lowering quality",
                "Bloomberg interview with Sebastian Siemiatkowski, May 2025",
                "Fortune; CX Dive coverage, May 2025"
              ],
              [
                "Pydantic models, Literal fields and JSON validation",
                "Pydantic v2 documentation",
                "Tested in this workbook"
              ]
            ]
          }
        ]
      }
    ]
  }
];
