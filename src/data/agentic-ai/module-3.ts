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
        "text": "You keep building the Acme helpdesk prototype. From 3.3 you'll use LangGraph, a library for building agent workflows as graphs of steps with saved state. All tickets are fictional, all actions are local, and every output shown was produced by running the code."
      },
      {
        "type": "h3",
        "text": "Why this module exists"
      },
      {
        "type": "p",
        "text": "The loop from Module 1 works, but its decisions are hidden inside one function. When something goes wrong, or when a change needs a person's approval, you want each decision to be a visible step you can inspect, pause and resume. This module turns the loop into a workflow:"
      },
      {
        "type": "p",
        "text": "routes that keep routine requests predictable"
      },
      {
        "type": "p",
        "text": "plans that notice missing inputs"
      },
      {
        "type": "p",
        "text": "a graph with saved state"
      },
      {
        "type": "p",
        "text": "a pause that doesn't repeat a change when it resumes"
      },
      {
        "type": "p",
        "text": "a human approval tied to the exact action being approved"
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
            "Route requests by type, so only changes enter the review path",
            "module-3/routing.py",
            "Only a change enters review"
          ],
          [
            "Decide when a plan helps, and revise it when an input is missing",
            "module-3/planning.py",
            "Explain the result and extra steps"
          ],
          [
            "Represent a request as state in a LangGraph workflow",
            "helpdesk/graph_lookup.py",
            "Same output as 1.5"
          ],
          [
            "Pause and resume without repeating a change",
            "module-3/pause_resume.py",
            "The update takes effect once"
          ],
          [
            "Ask a person to approve, reject or edit, tied to the exact action",
            "helpdesk/approval.py",
            "No change without a current approval"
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
            "3.1",
            "Route every request to the right workflow",
            "Route status questions to lookup and change requests to a preview",
            "Only a change enters review"
          ],
          [
            "3.2",
            "Build agents that plan first and revise as they go",
            "Compare a direct and a planned route on the same two requests",
            "Explain the extra steps"
          ],
          [
            "3.3",
            "Rebuild your agent as a LangGraph workflow",
            "Move the 1.5 lookup into a small LangGraph workflow",
            "Same outputs as 1.5"
          ],
          [
            "3.4",
            "Pause an agent and resume it without repeating work",
            "Pause after a local update; resume with the same request ID",
            "The update happens once"
          ],
          [
            "3.5",
            "Put a human in the loop before any change is made",
            "Play the reviewer: approve, reject and edit three requests",
            "No change without fresh approval"
          ]
        ]
      }
    ]
  },
  {
    "slug": "3-1",
    "title": "Route every request to the right workflow",
    "duration": "2:21",
    "blocks": [
      {
        "type": "h3",
        "text": "A chain, and a route"
      },
      {
        "type": "p",
        "text": "A chain runs fixed steps in a fixed order: look up, then draft. It's predictable and easy to test."
      },
      {
        "type": "p",
        "text": "A route first decides what kind of request it is, then sends it down the chain built for that kind. Anthropic's Building effective agents calls this the routing pattern: sort the inputs first, so each kind gets a specialised, predictable path."
      },
      {
        "type": "h3",
        "text": "Keep routine steps predictable, and make exceptions visible"
      },
      {
        "type": "table",
        "head": [
          "Request type",
          "Path",
          "Why"
        ],
        "rows": [
          [
            "status",
            "lookup → answer",
            "Read-only; safe to run straight away"
          ],
          [
            "change",
            "preview → review queue",
            "Changes a record, so a person decides (3.5)"
          ],
          [
            "anything else",
            "handed to a person",
            "An unknown type must never fall into a write path by default"
          ]
        ]
      },
      {
        "type": "p",
        "text": "Rule for this module: the default route is the safest one. Anything the router doesn't recognise goes to a person, never to an action."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "p",
        "text": "The classification is scripted: the type and fields a model returned for each request, saved so the test repeats."
      },
      {
        "type": "code",
        "text": "\"\"\"3.1: route each request by type. Status questions go to lookup; change requests go to a preview and review.\"\"\"\nimport re\nimport sys\nfrom pathlib import Path\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom helpdesk.store import TicketStore\nfrom helpdesk.tools import lookup_ticket\nfrom helpdesk.writes import preview_update\n\n# Scripted classification: the type and fields a model returned for each request.\nCLASSIFIED = {\n    \"What's the status of T-101?\": {\"type\": \"status\", \"ticket_id\": \"T-101\"},\n    \"Please close T-104, the parcel arrived.\": {\"type\": \"change\", \"ticket_id\": \"T-104\", \"field\": \"status\", \"value\": \"closed\"},\n    \"Add a note to T-106: customer tried a new browser.\": {\"type\": \"change\", \"ticket_id\": \"T-106\", \"field\": \"note\", \"value\": \"Customer tried a new browser.\"},\n    \"Can someone call me back?\": {\"type\": \"other\"},\n}\nREVIEW_QUEUE: list[dict] = []\ndef status_path(store, c):\n    return f\"lookup -> {lookup_ticket(store, c['ticket_id'])['ticket']['status']}\"\n\ndef change_path(store, c):\n    preview = preview_update(store, c[\"ticket_id\"], c[\"field\"], c[\"value\"])\n    REVIEW_QUEUE.append({\"ticket_id\": c[\"ticket_id\"], \"field\": c[\"field\"], \"value\": c[\"value\"]})\n    return f\"preview ({c['field']} -> {c['value'][:24]}) -> sent for review\"\n\ndef other_path(store, c):\n    return \"no matching route -> handed to a person\"\n\nROUTES = {\"status\": status_path, \"change\": change_path, \"other\": other_path}\n\nif __name__ == \"__main__\":\n    store = TicketStore()\n    before = store.fingerprint()\n    for request, c in CLASSIFIED.items():\n        route = ROUTES.get(c[\"type\"], other_path)  # unknown types never fall into a write path\n        print(f\"[{c['type']:<6}] {request}\\n          {route(store, c)}\")\n    print(f\"\\nReview queue: {len(REVIEW_QUEUE)} item(s): {[q['ticket_id'] for q in REVIEW_QUEUE]}\")\n    print(f\"Tickets changed by routing: {before != store.fingerprint()}\")"
      },
      {
        "type": "h3",
        "text": "Worked example: four requests, three routes"
      },
      {
        "type": "code",
        "text": "$ python module-3/routing.py\n[status] What's the status of T-101?\n          lookup -> open\n[change] Please close T-104, the parcel arrived.\n          preview (status -> closed) -> sent for review\n[change] Add a note to T-106: customer tried a new browser.\n          preview (note -> Customer tried a new bro) -> sent for review\n[other ] Can someone call me back?\n          no matching route -> handed to a person\n\nReview queue: 2 item(s): ['T-104', 'T-106']\nTickets changed by routing: False"
      },
      {
        "type": "p",
        "text": "Only the two change requests reached the review queue, and routing itself changed nothing: previews are read-only. The request the router couldn't classify went to a person."
      }
    ],
    "lab": {
      "no": "3.1",
      "title": "Route four requests",
      "questions": [
        {
          "q": "What's the difference between a chain and a route?",
          "a": "A chain runs fixed steps in order; a route first decides the request type, then picks a chain for it."
        },
        {
          "q": "Which requests enter the review path, and why?",
          "a": "Change requests, because they would alter a record and need a person's decision."
        },
        {
          "q": "Where should an unrecognised request go?",
          "a": "To a person; never into a write path."
        },
        {
          "q": "Why did routing leave the tickets unchanged?",
          "a": "Previews are read-only, and nothing in routing applies a change."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create module-3/routing.py and run it."
        },
        {
          "type": "p",
          "text": "2. Add a request whose scripted classification has a type the router doesn't know, such as \"refund\". Confirm it goes to a person."
        },
        {
          "type": "p",
          "text": "3. Add a status request for T-999. What should its path do? Make it say so."
        }
      ],
      "review": "Only change requests enter the review queue.",
      "worksheet": [
        "Exercise notes"
      ],
      "file": "agentic-ai-3-1.md"
    }
  },
  {
    "slug": "3-2",
    "title": "Build agents that plan first and revise as they go",
    "duration": "2:42",
    "blocks": [
      {
        "type": "h3",
        "text": "When a plan helps"
      },
      {
        "type": "p",
        "text": "A plan writes the steps down before acting. Research on \"plan-and-solve\" prompting (Wang et al., 2023) found that asking a model to devise a plan first, then carry it out, reduced missed steps. A plan costs something too: extra steps and extra calls."
      },
      {
        "type": "table",
        "head": [
          "Plan first when…",
          "Act directly when…"
        ],
        "rows": [
          [
            "The request needs several steps, in an order that matters",
            "One known step does the job"
          ],
          [
            "An input might be missing, such as a name instead of an ID",
            "All inputs are present"
          ],
          [
            "A wrong step would be costly",
            "Steps are read-only and cheap"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "Revise the plan, don't push through it"
      },
      {
        "type": "p",
        "text": "Before acting, check that each step has the inputs it needs. If one is missing, revise the plan: add a step to find it, or ask the user. Never fill the gap with a guess. A plan that names its inputs makes the gap visible before anything runs."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "p",
        "text": "A new read-only tool, added to helpdesk/tools.py, lets the plan find a ticket from a customer's name:"
      },
      {
        "type": "code",
        "text": "def find_tickets_by_customer(store: TicketStore, customer: str) -> dict:\n    \"\"\"Read-only: ticket IDs for a customer's name. Used when a request gives a name, not an ID.\"\"\"\n    found = [i for i in store.ids() if store.get(i)[\"customer\"].lower() == customer.strip().lower()]\n    if not found:\n        return {\"ok\": False, \"error\": \"not_found\", \"message\": f\"No tickets for '{customer}'.\"}\n    return {\"ok\": True, \"ticket_ids\": found}"
      },
      {
        "type": "code",
        "text": "\"\"\"3.2: a direct route vs a planned route on the same two requests. Revise the plan when an input is missing.\"\"\"\nimport sys\nfrom pathlib import Path\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom helpdesk.store import TicketStore\nfrom helpdesk.tools import find_tickets_by_customer, lookup_ticket\nfrom helpdesk.writes import preview_update\n\nREQUESTS = [\n    {\"text\": \"What's the status of T-104?\", \"ticket_id\": \"T-104\", \"goal\": \"status\"},\n    {\"text\": \"Ana Lima's order is still late. Reassign her ticket to Mia Chen.\", \"ticket_id\": None,\n     \"customer\": \"Ana Lima\", \"goal\": \"reassign\", \"owner\": \"Mia Chen\"},\n]\ndef direct(store, r):\n    \"\"\"Act straight away with what the request gives.\"\"\"\n    if r[\"goal\"] == \"status\":\n        return [f\"lookup_ticket({r['ticket_id']}) -> {lookup_ticket(store, r['ticket_id'])['ticket']['status']}\"]\n    result = preview_update(store, r[\"ticket_id\"], \"owner\", r[\"owner\"]) if r[\"ticket_id\"] else \\\n        {\"ok\": False, \"error\": \"no ticket ID\"}\n    return [f\"preview_update({r['ticket_id']}) -> {result.get('error', 'ok')}  (stuck: nothing to act on)\"]\n\ndef planned(store, r):\n    \"\"\"Write the steps down first; check each needs only inputs we have; revise if one is missing.\"\"\"\n    plan = [\"lookup_ticket\"] if r[\"goal\"] == \"status\" else [\"preview_update(owner)\", \"send for review\"]\n    log = [f\"plan v1: {plan}\"]\n    if r[\"goal\"] == \"reassign\" and not r[\"ticket_id\"]:\n        plan = [\"find_tickets_by_customer\"] + plan\n        log.append(f\"missing input: ticket ID -> plan v2: {plan}\")\n    ticket_id = r[\"ticket_id\"]\n    for step in plan:\n        if step == \"find_tickets_by_customer\":\n            found = find_tickets_by_customer(store, r[\"customer\"])\n            ticket_id = found[\"ticket_ids\"][0] if found[\"ok\"] and len(found[\"ticket_ids\"]) == 1 else None\n            log.append(f\"find_tickets_by_customer({r['customer']}) -> {found.get('ticket_ids')}\")\n        elif step == \"lookup_ticket\":\n            log.append(f\"lookup_ticket({ticket_id}) -> {lookup_ticket(store, ticket_id)['ticket']['status']}\")\n        elif step.startswith(\"preview_update\"):\n            p = preview_update(store, ticket_id, \"owner\", r[\"owner\"])\n            log.append(f\"preview_update({ticket_id}): owner {p['before']['owner']} -> {p['after']['owner']}\")\n        else:\n            log.append(step)\n    return log\n\nif __name__ == \"__main__\":\n    store = TicketStore()\n    for r in REQUESTS:\n        print(f\"Request: {r['text']}\")\n        for name, route in [(\"direct\", direct), (\"planned\", planned)]:\n            steps = route(store, r)\n            print(f\"   {name} ({len(steps)} steps):\")\n            for s in steps:\n                print(f\"      {s}\")\n        print()"
      },
      {
        "type": "h3",
        "text": "Worked example: two requests, two routes each"
      },
      {
        "type": "code",
        "text": "$ python module-3/planning.py\nRequest: What's the status of T-104?\n   direct (1 steps):\n      lookup_ticket(T-104) -> open\n   planned (2 steps):\n      plan v1: ['lookup_ticket']\n      lookup_ticket(T-104) -> open\n\nRequest: Ana Lima's order is still late. Reassign her ticket to Mia Chen.\n   direct (1 steps):\n      preview_update(None) -> no ticket ID  (stuck: nothing to act on)\n   planned (5 steps):\n      plan v1: ['preview_update(owner)', 'send for review']\n      missing input: ticket ID -> plan v2: ['find_tickets_by_customer', 'preview_update(owner)', 'send for review']\n      find_tickets_by_customer(Ana Lima) -> ['T-104']\n      preview_update(T-104): owner Sam Ortiz -> Mia Chen\n      send for review"
      },
      {
        "type": "p",
        "text": "The status question: planning added a step and changed nothing. For a one-step request, a plan is pure overhead."
      },
      {
        "type": "p",
        "text": "The reassignment: the direct route got stuck, with no ticket ID to act on. The plan noticed the missing input, revised itself to find the ticket from the customer's name, previewed the change and sent it for review."
      },
      {
        "type": "p",
        "text": "Note the check len(ticket_ids) == 1. If Ana had two tickets, the plan would stop instead of picking one."
      }
    ],
    "lab": {
      "no": "3.2",
      "title": "Direct versus planned",
      "questions": [
        {
          "q": "When does a plan help, and when is it overhead?",
          "a": "It helps with several ordered steps, possible missing inputs, or costly mistakes; it's overhead when one known step does the job."
        },
        {
          "q": "What should a plan do when a step's input is missing?",
          "a": "Revise: add a step to find the input, or ask the user. Never guess."
        },
        {
          "q": "Why did the direct route get stuck on the reassignment?",
          "a": "It had no ticket ID, and nothing in it could find one."
        },
        {
          "q": "Why does the plan stop if the customer has more than one ticket?",
          "a": "Picking one of several tickets would be a guess; stopping makes the ambiguity visible."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Add find_tickets_by_customer to helpdesk/tools.py, create module-3/planning.py and run it."
        },
        {
          "type": "p",
          "text": "2. Change the customer to \"Mia Chen\" (not a customer). What does the plan do?"
        },
        {
          "type": "p",
          "text": "3. Write two sentences: for each request, was the planned route worth its extra steps?"
        },
        {
          "type": "callout",
          "text": "In your notes, record Direct steps, Planned steps, Worth it? Why? for each request."
        }
      ],
      "review": "You can explain each result and the extra steps the plan took.",
      "worksheet": [
        "Status of T-104",
        "Reassign Ana's ticket"
      ],
      "file": "agentic-ai-3-2.md"
    }
  },
  {
    "slug": "3-3",
    "title": "Rebuild your agent as a LangGraph workflow",
    "duration": "2:36",
    "blocks": [
      {
        "type": "h3",
        "text": "Three ideas in LangGraph"
      },
      {
        "type": "table",
        "head": [
          "Idea",
          "What it is",
          "Acme example"
        ],
        "rows": [
          [
            "State",
            "A dictionary that travels through the workflow; each step reads it and returns updates",
            "request, ticket_id, lookup, draft, path"
          ],
          [
            "Node",
            "One step: a plain Python function from state to updates",
            "parse, lookup, answer, ask_for_id"
          ],
          [
            "Edge",
            "What runs next. A conditional edge picks the next node from the state",
            "After lookup: found → answer; not found → ask for an ID"
          ]
        ]
      },
      {
        "type": "p",
        "text": "The same lookup you wrote in Module 1 now has every decision on show: which nodes ran, in what order, and why the graph went one way rather than the other."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "code",
        "text": "\"\"\"3.3: the 1.5 lookup as a small LangGraph workflow: state, nodes and a conditional edge.\"\"\"\nimport re\nfrom typing import TypedDict\n\nfrom langgraph.graph import END, START, StateGraph\n\nfrom helpdesk.drafts import draft_reply\nfrom helpdesk.store import TicketStore\nfrom helpdesk.tools import lookup_ticket\n\nSTORE = TicketStore()\n\nclass RequestState(TypedDict, total=False):\n    request: str        # what the customer asked\n    ticket_id: str      # extracted from the request\n    lookup: dict        # the tool result\n    draft: dict         # the reply draft\n    path: list[str]     # which nodes ran, in order\n\ndef parse(state: RequestState) -> RequestState:\n    match = re.search(r\"T-\\d+\", state[\"request\"])\n    return {\"ticket_id\": match.group(0) if match else \"\", \"path\": [\"parse\"]}\n\ndef lookup(state: RequestState) -> RequestState:\n    return {\"lookup\": lookup_ticket(STORE, state[\"ticket_id\"]), \"path\": state[\"path\"] + [\"lookup\"]}\n\ndef answer(state: RequestState) -> RequestState:\n    return {\"draft\": draft_reply(state[\"lookup\"], state[\"request\"]), \"path\": state[\"path\"] + [\"answer\"]}\ndef ask_for_id(state: RequestState) -> RequestState:\n    return {\"draft\": draft_reply(state[\"lookup\"], state[\"request\"]), \"path\": state[\"path\"] + [\"ask_for_id\"]}\n\ndef decide(state: RequestState) -> str:\n    \"\"\"The conditional edge: pick the next node from the tool result.\"\"\"\n    return \"answer\" if state[\"lookup\"][\"ok\"] else \"ask_for_id\"\n\nbuilder = StateGraph(RequestState)\nbuilder.add_node(\"parse\", parse)\nbuilder.add_node(\"lookup\", lookup)\nbuilder.add_node(\"answer\", answer)\nbuilder.add_node(\"ask_for_id\", ask_for_id)\nbuilder.add_edge(START, \"parse\")\nbuilder.add_edge(\"parse\", \"lookup\")\nbuilder.add_conditional_edges(\"lookup\", decide, [\"answer\", \"ask_for_id\"])\nbuilder.add_edge(\"answer\", END)\nbuilder.add_edge(\"ask_for_id\", END)\ngraph = builder.compile()"
      },
      {
        "type": "code",
        "text": "\"\"\"3.3: run the graph on the same requests as 1.5 and compare the drafts.\"\"\"\nimport json\nimport sys\nfrom pathlib import Path\n\nROOT = Path(__file__).resolve().parent.parent\nsys.path.insert(0, str(ROOT))\nfrom helpdesk.graph_lookup import graph\n\nearlier = {r[\"request\"]: r[\"draft\"][\"text\"] for r in json.loads((ROOT / \"runs\" / \"prototype_calls.json\").read_text())}\nfor request in [\"What's the status of T-104?\", \"What's the status of T-999?\"]:\n    state = graph.invoke({\"request\": request})\n    print(f\"{request}\\n   path:  {' -> '.join(state['path'])}\\n   draft: {state['draft']['text']}\")\n    print(f\"   same as the 1.5 prototype: {state['draft']['text'] == earlier[request]}\")\nprint(\"\\nGraph edges (conditional ones are chosen at run time):\")\nfor e in graph.get_graph().edges:\n    print(f\"   {e.source} -> {e.target}{'  (conditional)' if e.conditional else ''}\")"
      },
      {
        "type": "h3",
        "text": "Worked example: the same answers, now visible"
      },
      {
        "type": "code",
        "text": "$ python module-3/graph_demo.py\nWhat's the status of T-104?\n   path:  parse -> lookup -> answer\n   draft: Ticket T-104 ('Order delayed in transit') is open. Sam Ortiz is looking after it.\n   same as the 1.5 prototype: True\nWhat's the status of T-999?\n   path:  parse -> lookup -> ask_for_id\n   draft: I couldn't find that ticket. Please check the ID; it looks like T-104.\n   same as the 1.5 prototype: True\n\nGraph edges (conditional ones are chosen at run time):\n   __start__ -> parse\n   lookup -> answer  (conditional)\n   lookup -> ask_for_id  (conditional)\n   parse -> lookup\n   answer -> __end__\n   ask_for_id -> __end__"
      },
      {
        "type": "p",
        "text": "Both drafts are identical to the ones the 1.5 prototype saved: moving to a graph changed the structure, not the behaviour. That's the point of comparing. Every refactor should be checked against earlier results. The path in the state now shows exactly which way each request went."
      }
    ],
    "lab": {
      "no": "3.3",
      "title": "The lookup as a graph",
      "questions": [
        {
          "q": "Define state, node and edge in one line each.",
          "a": "State: the data that travels through the workflow. Node: one step, a function from state to updates. Edge: what runs next."
        },
        {
          "q": "What does the conditional edge after lookup decide?",
          "a": "Whether to answer (ticket found) or ask for an ID (not found)."
        },
        {
          "q": "Why compare the graph's outputs with 1.5's?",
          "a": "To prove the refactor changed structure, not behaviour."
        },
        {
          "q": "What does the path field add?",
          "a": "A record of exactly which nodes ran, in order."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create helpdesk/graph_lookup.py and module-3/graph_demo.py. Run the demo after the 1.5 prototype, which saves runs/prototype_calls.json."
        },
        {
          "type": "p",
          "text": "2. Add a request with no ticket ID at all. Which path does it take? Is the draft right?"
        },
        {
          "type": "p",
          "text": "3. Add a node log_request between parse and lookup. Confirm the outputs are still identical."
        },
        {
          "type": "callout",
          "text": "In your notes, record Path, Same as 1.5? for each request."
        }
      ],
      "review": "Both outputs match the 1.5 prototype.",
      "worksheet": [
        "T-104",
        "T-999",
        "(no ID)"
      ],
      "file": "agentic-ai-3-3.md"
    }
  },
  {
    "slug": "3-4",
    "title": "Pause an agent and resume it without repeating work",
    "duration": "2:40",
    "blocks": [
      {
        "type": "h3",
        "text": "Checkpoints save progress"
      },
      {
        "type": "p",
        "text": "A checkpointer saves the workflow's state after every step, under a thread ID. A workflow can then stop, for a person's decision, a crash or a restart, and carry on later from where it was. interrupt() pauses on purpose; resuming with Command(resume=…) continues."
      },
      {
        "type": "h3",
        "text": "The catch: a resumed node runs again"
      },
      {
        "type": "p",
        "text": "When LangGraph resumes a paused node, it doesn't jump to the line after interrupt(). It runs the whole node again from its start, and this time interrupt() returns the resume value. LangGraph's documentation warns about exactly this: anything the node did before the pause will be done again. If that was a write, you get two writes, unless the write is idempotent."
      },
      {
        "type": "p",
        "text": "Rule for this module: any write inside a node that can pause must use a request ID that stays the same across runs, or be moved after the pause."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "p",
        "text": "The node applies an update, then pauses to ask about a notification. The script runs it twice: once with a fixed request ID, once naively, with a new ID each time the node runs."
      },
      {
        "type": "code",
        "text": "\"\"\"3.4: pause after a local update, resume, and inspect the record. A resumed node runs again from its start.\"\"\"\nimport sys\nfrom pathlib import Path\nfrom typing import TypedDict\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom langgraph.checkpoint.memory import InMemorySaver\nfrom langgraph.graph import END, START, StateGraph\nfrom langgraph.types import Command, interrupt\n\nfrom helpdesk.store import TicketStore\nfrom helpdesk.writes import apply_update\n\nNOTE = \"Courier confirmed delivery for Thursday.\"\n\nclass State(TypedDict, total=False):\n    request_id: str\n    confirmed: str\n\ndef build(store: TicketStore, use_request_id: bool):\n    runs = []\n\n    def apply_and_pause(state: State) -> State:\n        runs.append(1)\n        rid = state[\"request_id\"] if use_request_id else f\"R-new-{len(runs)}\"  # naive: a new ID each run\n        result = apply_update(store, rid, \"T-104\", \"note\", NOTE)\n        print(f\"      apply_and_pause ran: request {rid}, duplicate = {result['duplicate']}\")\n        answer = interrupt(\"Update applied. Send the customer a notification?\")  # pause here\n        return {\"confirmed\": answer}\n\n    g = StateGraph(State)\n    g.add_node(\"apply_and_pause\", apply_and_pause)\n    g.add_edge(START, \"apply_and_pause\")\n    g.add_edge(\"apply_and_pause\", END)\n    return g.compile(checkpointer=InMemorySaver())  # saves progress at every step\n\nfor label, use_id in [(\"With a fixed request ID\", True), (\"Naive: a new ID every time the node runs\", False)]:\n    store = TicketStore()\n    graph = build(store, use_id)\n    config = {\"configurable\": {\"thread_id\": \"ticket-T-104\"}}  # the checkpoint is saved under this thread\n    print(label)\n    print(\"   1. run until the pause:\")\n    paused = graph.invoke({\"request_id\": \"R-20\"}, config)\n    print(f\"      paused with: {paused['__interrupt__'][0].value!r}\")\n    print(\"   2. resume:\")\n    graph.invoke(Command(resume=\"yes\"), config)\n    count = store.get(\"T-104\")[\"notes\"].count(NOTE)\n    print(f\"   result: the note appears {count} time(s); change log: {[e['request_id'] for e in store.change_log]}\\n\")"
      },
      {
        "type": "h3",
        "text": "Worked example: the node ran twice both times"
      },
      {
        "type": "code",
        "text": "$ python module-3/pause_resume.py\nWith a fixed request ID\n   1. run until the pause:\n      apply_and_pause ran: request R-20, duplicate = False\n      paused with: 'Update applied. Send the customer a notification?'\n   2. resume:\n      apply_and_pause ran: request R-20, duplicate = True\n   result: the note appears 1 time(s); change log: ['R-20']\n\nNaive: a new ID every time the node runs\n   1. run until the pause:\n      apply_and_pause ran: request R-new-1, duplicate = False\n      paused with: 'Update applied. Send the customer a notification?'\n   2. resume:\n      apply_and_pause ran: request R-new-2, duplicate = False\n   result: the note appears 2 time(s); change log: ['R-new-1', 'R-new-2']"
      },
      {
        "type": "p",
        "text": "Look at the \"apply_and_pause ran\" lines: the node really did run twice in both versions. With the fixed request ID, the second run was recognised as a duplicate, and the note appears once. With a new ID each run, the second run looked like a new request, and the note appears twice. This is why the course built idempotent writes in 2.2 before using checkpoints."
      }
    ],
    "lab": {
      "no": "3.4",
      "title": "Pause, resume, inspect",
      "questions": [
        {
          "q": "What does a checkpointer save, and under what?",
          "a": "The workflow's state after every step, saved under a thread ID."
        },
        {
          "q": "When a paused node resumes, where does it start?",
          "a": "At the start of the node; interrupt() then returns the resume value."
        },
        {
          "q": "Why did the naive version add the note twice?",
          "a": "Each run made a new request ID, so the second write didn't look like a duplicate."
        },
        {
          "q": "Name two ways to make a write inside a pausing node safe.",
          "a": "Use a request ID that stays the same across runs, or move the write after the pause."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create module-3/pause_resume.py and run it."
        },
        {
          "type": "p",
          "text": "2. Move the apply_update call to after the interrupt() line, in the naive version. Run again: how many notes now?"
        },
        {
          "type": "p",
          "text": "3. Resume the same thread a second time. What happens, and why?"
        },
        {
          "type": "callout",
          "text": "In your notes, record Times the node ran, Notes added for each version."
        }
      ],
      "review": "With the same request ID, the update takes effect only once, even though the node ran twice.",
      "worksheet": [
        "Fixed request ID",
        "Naive, write before pause",
        "Naive, write after pause"
      ],
      "file": "agentic-ai-3-4.md"
    }
  },
  {
    "slug": "3-5",
    "title": "Put a human in the loop before any change is made",
    "duration": "3:46",
    "blocks": [
      {
        "type": "h3",
        "text": "Show the change, ask for a decision"
      },
      {
        "type": "p",
        "text": "Before a change is applied, the workflow pauses and shows the reviewer exactly what will happen: the ticket, the field, the value before and after. The reviewer has three choices:"
      },
      {
        "type": "table",
        "head": [
          "Decision",
          "What happens"
        ],
        "rows": [
          [
            "Approve",
            "The change is applied once, with its request ID"
          ],
          [
            "Reject",
            "Nothing changes, and the decision is recorded"
          ],
          [
            "Edit",
            "The proposal changes, so it goes back for a fresh decision. An edit is not an approval"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "Tie the approval to the exact action"
      },
      {
        "type": "p",
        "text": "An approval means \"yes to this\": this ticket, this field, this value. If anything about the proposal changes, the old approval no longer applies. The code gives every proposal a fingerprint, a short hash of its ticket, field and value. The approval carries the fingerprint it was given for, and apply refuses to act unless it matches the current proposal."
      },
      {
        "type": "h3",
        "text": "Case study: the approval that was reused (illustrative)"
      },
      {
        "type": "p",
        "text": "This case is a composite written for training. Acme and its people are fictional."
      },
      {
        "type": "p",
        "text": "An early version of Acme's helpdesk agent stored approvals as a simple flag: approved = True on the ticket's workflow. A reviewer approved closing T-104. Before it ran, the customer replied, and the agent revised its proposal to reassigning the ticket to another team instead. The flag was still True, so the reassignment ran without anyone seeing it. Nobody had approved it. The fix: approvals tied to a fingerprint of the exact action, and refused when it doesn't match."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "code",
        "text": "\"\"\"3.5: a workflow that previews a change, asks a person, and applies only a current approval.\"\"\"\nimport hashlib\nimport json\nfrom typing import TypedDict\n\nfrom langgraph.checkpoint.memory import InMemorySaver\nfrom langgraph.graph import END, START, StateGraph\nfrom langgraph.types import interrupt\n\nfrom helpdesk.store import TicketStore\nfrom helpdesk.writes import apply_update, preview_update\n\ndef fingerprint(proposal: dict) -> str:\n    \"\"\"Ties an approval to one exact ticket, field and value. Change any of them, and it no longer matches.\"\"\"\n    return hashlib.sha256(json.dumps(proposal, sort_keys=True).encode()).hexdigest()[:10]\nclass State(TypedDict, total=False):\n    request_id: str\n    proposal: dict          # {\"ticket_id\", \"field\", \"value\"}\n    decision: dict          # what the reviewer said\n    outcome: str\n    decisions: list         # every decision, recorded\n\ndef build(store: TicketStore):\n    def review(state: State) -> State:\n        p = state[\"proposal\"]\n        preview = preview_update(store, p[\"ticket_id\"], p[\"field\"], p[\"value\"])\n        decision = interrupt({\"proposal\": p, \"fingerprint\": fingerprint(p),\n                              \"before\": preview[\"before\"][p[\"field\"] if p[\"field\"] != \"note\" else \"notes\"],\n                              \"after\": preview[\"after\"][p[\"field\"] if p[\"field\"] != \"note\" else \"notes\"]})\n        return {\"decision\": decision, \"decisions\": state.get(\"decisions\", []) + [decision]}\n\n    def route(state: State) -> str:\n        return {\"approve\": \"apply\", \"reject\": \"record_rejection\", \"edit\": \"use_edit\"}[state[\"decision\"][\"action\"]]\n\n    def use_edit(state: State) -> State:\n        # an edit changes the proposal, so it goes back for a fresh decision\n        return {\"proposal\": {**state[\"proposal\"], **state[\"decision\"][\"changes\"]}}\n\n    def apply(state: State) -> State:\n        if state[\"decision\"].get(\"fingerprint\") != fingerprint(state[\"proposal\"]):\n            return {\"outcome\": \"refused: the approval was for a different action\"}\n        p = state[\"proposal\"]\n        r = apply_update(store, state[\"request_id\"], p[\"ticket_id\"], p[\"field\"], p[\"value\"])\n        return {\"outcome\": \"applied\" if not r[\"duplicate\"] else \"already applied\"}\n\n    def record_rejection(state: State) -> State:\n        return {\"outcome\": \"rejected: no change made\"}\n\n    g = StateGraph(State)\n    for name, fn in [(\"review\", review), (\"use_edit\", use_edit), (\"apply\", apply), (\"record_rejection\", record_rejection)]:\n        g.add_node(name, fn)\n    g.add_edge(START, \"review\")\n    g.add_conditional_edges(\"review\", route, [\"apply\", \"record_rejection\", \"use_edit\"])\n    g.add_edge(\"use_edit\", \"review\")\n    g.add_edge(\"apply\", END)\n    g.add_edge(\"record_rejection\", END)\n    return g.compile(checkpointer=InMemorySaver())"
      },
      {
        "type": "code",
        "text": "\"\"\"3.5: play the reviewer. Approve, reject and edit three requests; then try to reuse an old approval.\"\"\"\nimport sys\nfrom pathlib import Path\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom langgraph.types import Command\n\nfrom helpdesk.approval import build, fingerprint\nfrom helpdesk.store import TicketStore\n\nstore = TicketStore()\ngraph = build(store)\ndef run(thread, request_id, proposal, decisions):\n    config = {\"configurable\": {\"thread_id\": thread}}\n    state = graph.invoke({\"request_id\": request_id, \"proposal\": proposal}, config)\n    for make_decision in decisions:\n        shown = state[\"__interrupt__\"][0].value\n        d = make_decision(shown)\n        print(f\"   reviewer sees {shown['proposal']} [{shown['fingerprint']}] -> {d['action']}\")\n        state = graph.invoke(Command(resume=d), config)\n    return state\n\ncases = [\n    (\"Close T-104\", \"R-31\", {\"ticket_id\": \"T-104\", \"field\": \"status\", \"value\": \"closed\"},\n     [lambda s: {\"action\": \"approve\", \"fingerprint\": s[\"fingerprint\"]}]),\n    (\"Reassign T-101\", \"R-32\", {\"ticket_id\": \"T-101\", \"field\": \"owner\", \"value\": \"Mia Chen\"},\n     [lambda s: {\"action\": \"reject\", \"reason\": \"Sam is already working on it\"}]),\n    (\"Change T-101 priority\", \"R-33\", {\"ticket_id\": \"T-101\", \"field\": \"priority\", \"value\": \"low\"},\n     [lambda s: {\"action\": \"edit\", \"changes\": {\"value\": \"high\"}},          # edited: not yet approved\n      lambda s: {\"action\": \"approve\", \"fingerprint\": s[\"fingerprint\"]}]),  # fresh approval of the edit\n]\nfor title, rid, proposal, decisions in cases:\n    print(title)\n    final = run(title, rid, proposal, decisions)\n    t = store.get(proposal[\"ticket_id\"])\n    print(f\"   outcome: {final['outcome']}; {proposal['field']} is now '{t[proposal['field']]}'\")\n    print(f\"   decisions recorded: {[d['action'] for d in final['decisions']]}\\n\")\n\nprint(f\"Change log: {[(e['request_id'], e['ticket_id'], e['field'], e['value']) for e in store.change_log]}\\n\")\n\nprint(\"Try this, on fresh data: approve closing T-104, then the proposed action changes to reassigning it\")\nstore2 = TicketStore()\ngraph2 = build(store2)\nclose = {\"ticket_id\": \"T-104\", \"field\": \"status\", \"value\": \"closed\"}\nreassign = {\"ticket_id\": \"T-104\", \"field\": \"owner\", \"value\": \"Mia Chen\"}\nold_approval = {\"action\": \"approve\", \"fingerprint\": fingerprint(close)}   # given for closing\nconfig = {\"configurable\": {\"thread_id\": \"reuse\"}}\ngraph2.invoke({\"request_id\": \"R-34\", \"proposal\": reassign}, config)\nfinal = graph2.invoke(Command(resume=old_approval), config)\nt = store2.get(\"T-104\")\nprint(f\"   outcome: {final['outcome']}; T-104 is still {t['status']}, owner {t['owner']}\")"
      },
      {
        "type": "h3",
        "text": "Worked example: approve, reject, edit, and an old approval"
      },
      {
        "type": "code",
        "text": "$ python module-3/approval_demo.py\nClose T-104\n   reviewer sees {'ticket_id': 'T-104', 'field': 'status', 'value': 'closed'} [b996190a85] -> approve\n   outcome: applied; status is now 'closed'\n   decisions recorded: ['approve']\n\nReassign T-101\n   reviewer sees {'ticket_id': 'T-101', 'field': 'owner', 'value': 'Mia Chen'} [61f15fe88e] -> reject\n   outcome: rejected: no change made; owner is now 'Sam Ortiz'\n   decisions recorded: ['reject']\n\nChange T-101 priority\n   reviewer sees {'ticket_id': 'T-101', 'field': 'priority', 'value': 'low'} [e0c19b8be6] -> edit\n   reviewer sees {'ticket_id': 'T-101', 'field': 'priority', 'value': 'high'} [7105d52c37] -> approve\n   outcome: applied; priority is now 'high'\n   decisions recorded: ['edit', 'approve']\n\nChange log: [('R-31', 'T-104', 'status', 'closed'), ('R-33', 'T-101', 'priority', 'high')]\n\nTry this, on fresh data: approve closing T-104, then the proposed action changes to reassigning it\n   outcome: refused: the approval was for a different action; T-104 is still open, owner Sam Ortiz"
      },
      {
        "type": "p",
        "text": "Approved: T-104 was closed, once, under R-31."
      },
      {
        "type": "p",
        "text": "Rejected: T-101's owner is unchanged, and the rejection is recorded."
      },
      {
        "type": "p",
        "text": "Edited: the reviewer changed \"low\" to \"high\". That created a new proposal with a new fingerprint, so the workflow asked again, and applied only after the fresh approval."
      },
      {
        "type": "p",
        "text": "Try this: an approval given for closing T-104 was refused for reassigning it. The fingerprints don't match, so T-104 stayed open, with its owner unchanged."
      }
    ],
    "lab": {
      "no": "3.5",
      "title": "Play the reviewer",
      "questions": [
        {
          "q": "Name the three decisions a reviewer can make, and what each does.",
          "a": "Approve (apply once), reject (no change, recorded), edit (new proposal, decided again)."
        },
        {
          "q": "Why does an edit need a fresh approval?",
          "a": "Because the reviewer is now looking at a different action from the one first shown."
        },
        {
          "q": "What does the fingerprint contain, and why?",
          "a": "A hash of the ticket, field and value, so the approval covers that exact action and nothing else."
        },
        {
          "q": "In the case study, what went wrong with approved = True?",
          "a": "The flag stayed true when the proposal changed, so an action nobody approved ran."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create helpdesk/approval.py and module-3/approval_demo.py. Run it."
        },
        {
          "type": "p",
          "text": "2. Change one decision at a time: reject the first request, approve the second. Check the tickets each time."
        },
        {
          "type": "p",
          "text": "3. Try to approve with no fingerprint at all. What happens?"
        },
        {
          "type": "p",
          "text": "4. Write down the record of every decision for one request."
        },
        {
          "type": "callout",
          "text": "In your notes, record Decision(s), Ticket before → after, Recorded? for each request."
        }
      ],
      "review": "Rejected or edited requests don't change the ticket without fresh approval. Only a current approval authorises a change.",
      "worksheet": [
        "Close T-104",
        "Reassign T-101",
        "T-101 priority"
      ],
      "file": "agentic-ai-3-5.md"
    }
  },
  {
    "slug": "summary",
    "title": "Key takeaways and quick reference",
    "duration": "2:04",
    "blocks": [
      {
        "type": "h",
        "text": "Module 3 self-check"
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
            "A workflow with a preview, a decision and a resume path",
            "Compare the record before and after each decision. Only a current approval can authorise that change",
            "Reusing an earlier approval after the proposed action changes"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "Three traps to avoid"
      },
      {
        "type": "p",
        "text": "An unsafe default route. Whatever the router doesn't recognise must go to a person."
      },
      {
        "type": "p",
        "text": "Writes before a pause. The node runs again on resume; without a stable request ID, the write repeats."
      },
      {
        "type": "p",
        "text": "Approvals as flags. Bind them to the exact action with a fingerprint."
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
            "Routing",
            "Classify first, then a predictable path per type",
            "ROUTES"
          ],
          [
            "Planning",
            "Steps written first; revised when an input is missing",
            "planned()"
          ],
          [
            "State, node, edge",
            "Data that travels; steps; what runs next",
            "StateGraph, add_conditional_edges"
          ],
          [
            "Checkpoint",
            "Progress saved per thread; resume later",
            "InMemorySaver, thread_id"
          ],
          [
            "Interrupt",
            "Pause for a person; the node reruns on resume",
            "interrupt(), Command(resume=…)"
          ],
          [
            "Approval",
            "Approve, reject or edit; bound to a fingerprint",
            "fingerprint(), apply()"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Key takeaways"
      },
      {
        "type": "p",
        "text": "1. Route requests by type, so routine work is predictable and changes are always reviewed."
      },
      {
        "type": "p",
        "text": "2. Plan when steps or inputs are uncertain; skip the plan when one step will do."
      },
      {
        "type": "p",
        "text": "3. Revise a plan when an input is missing. Never fill the gap with a guess."
      },
      {
        "type": "p",
        "text": "4. A graph makes every decision visible: state in, updates out, edges between."
      },
      {
        "type": "p",
        "text": "5. Check that a refactor gives the same results as before."
      },
      {
        "type": "p",
        "text": "6. A resumed node runs again from its start. Writes inside it must be idempotent."
      },
      {
        "type": "p",
        "text": "7. An approval covers one exact action. Edits and changes need a fresh one."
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
            "\"Planning always improves an agent.\"",
            "For the status question it only added a step. It helped when an input was missing."
          ],
          [
            "\"Resuming continues from the line after the pause.\"",
            "LangGraph reruns the whole node. Our node ran twice in both versions."
          ],
          [
            "\"An approval is a yes for the ticket.\"",
            "It's a yes for one exact action. Our old approval to close T-104 was refused for a reassignment."
          ],
          [
            "\"If the reviewer edits it, it's approved.\"",
            "An edit creates a new proposal, which needs a new decision."
          ],
          [
            "\"Moving code into a graph changes its behaviour.\"",
            "It shouldn't, and you can check: our graph's drafts matched 1.5 exactly."
          ]
        ]
      },
      {
        "type": "details",
        "title": "Sources and verification",
        "blocks": [
          {
            "type": "p",
            "text": "Tested with Python 3.13 and LangGraph 1.3. Acme and the case study in 3.5 are fictional."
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
                "Prompt chaining and routing as workflow patterns",
                "Anthropic, \"Building effective agents\", December 2024",
                "LangGraph documentation: workflows and agents"
              ],
              [
                "Planning first, then executing, reduces missed steps",
                "Wang et al., \"Plan-and-Solve Prompting\", ACL 2023 (arXiv 2305.04091)",
                "ACL Anthology proceedings"
              ],
              [
                "LangGraph state, nodes, edges and conditional edges",
                "LangGraph documentation: Graph API",
                "Tested with langgraph 1.3"
              ],
              [
                "Checkpointers save state per thread; interrupt() and Command(resume=…)",
                "LangGraph documentation: Persistence; Interrupts",
                "Tested with langgraph 1.3"
              ],
              [
                "A resumed node restarts from its beginning; code before interrupt() runs again",
                "LangGraph documentation: Interrupts (considerations for side effects)",
                "Demonstrated in 3.4"
              ]
            ]
          }
        ]
      }
    ]
  }
];
