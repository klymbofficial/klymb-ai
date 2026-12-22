import type { Section } from "../genai-rag/types";

export const sections: Section[] = [
  {
    "slug": "overview",
    "title": "What you will build in this module",
    "duration": "1:14",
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
        "text": "You keep building the Acme helpdesk prototype. All tickets, customers and help articles are fictional, all actions are local, and every output shown was produced by running the code."
      },
      {
        "type": "h3",
        "text": "Why this module exists"
      },
      {
        "type": "p",
        "text": "An agent decides from what it can see. Give it too much and it's slow, costly and distracted. Give it too little and it asks again for what the customer already said. Mix one customer's preferences into another's and you have a privacy problem. Answer a policy question from memory and you may be wrong with confidence. This module covers what to keep in context, what to remember across sessions, what to look up with evidence, and when splitting the work between several agents actually helps. You test that last one on the same cases, instead of assuming it."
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
            "Separate instructions, recent messages and retrieved facts; keep what changes the next decision",
            "module-4/context.py",
            "Ticket ID and open issue survive"
          ],
          [
            "Store preferences per user, separately from work in progress, and delete them",
            "helpdesk/memory.py",
            "The other user never sees it"
          ],
          [
            "Answer policy questions with a supporting passage, or state the gap",
            "module-4/evidence.py",
            "Support or a clear gap for each claim"
          ],
          [
            "Hand work to specialists with a clear task and only the fields they need",
            "helpdesk/specialists.py",
            "Each handoff has a clear task"
          ],
          [
            "Compare one agent with several on the same cases",
            "module-4/compare_designs.py",
            "A choice supported by a trace"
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
            "4.1",
            "Context engineering: keep the facts that change decisions",
            "Shorten a conversation; compare the two proposed actions",
            "Ticket ID and issue survive"
          ],
          [
            "4.2",
            "Give your agent long-term memory, private to each user",
            "Save a preference for one user, switch users, remove it",
            "Other user never sees it"
          ],
          [
            "4.3",
            "Answer policy questions with evidence, not guesses",
            "Two help articles; a covered question and a missing topic",
            "Support or a clear gap"
          ],
          [
            "4.4",
            "Design a multi-agent team: triage and specialists",
            "Sketch handoffs for access and billing; route one of each",
            "Each has a clear task"
          ],
          [
            "4.5",
            "One agent or many? Test both on the same requests",
            "Walk three requests through both designs",
            "Choice backed by a trace"
          ]
        ]
      }
    ]
  },
  {
    "slug": "4-1",
    "title": "Context engineering: keep the facts that change decisions",
    "duration": "2:39",
    "blocks": [
      {
        "type": "h3",
        "text": "Three kinds of context"
      },
      {
        "type": "table",
        "head": [
          "Kind",
          "What it is",
          "Acme example"
        ],
        "rows": [
          [
            "Instructions",
            "Fixed rules for every turn",
            "\"You are Acme's helpdesk assistant. Propose one next action.\""
          ],
          [
            "Recent messages",
            "The last few turns, for flow and tone",
            "\"Can you chase the courier for me today?\""
          ],
          [
            "Retrieved or pinned facts",
            "Facts that could change the next decision, wherever they appeared",
            "ticket T-104; parcel stuck at the depot since Monday"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "Shorten, but keep what decides"
      },
      {
        "type": "p",
        "text": "Long conversations cost tokens on every call, and models use long inputs less well, especially information buried in the middle (Liu et al., \"Lost in the Middle\", 2023). So you shorten. The danger is cutting the one fact the next step depends on. A rule that keeps \"the last N messages\" is simple, and it drops anything said early, such as the ticket ID the customer gave in their first message."
      },
      {
        "type": "p",
        "text": "Rule for this module: before you drop a message, ask \"could this change the next decision?\" If yes, pin it as a fact."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "code",
        "text": "\"\"\"4.1: shorten a conversation two ways and compare the action each version leads to.\"\"\"\nimport re\n\nINSTRUCTIONS = \"You are Acme's helpdesk assistant. Propose one next action.\"\nCONVERSATION = [\n    (\"customer\", \"Hi, it's Ana Lima. My order is on ticket T-104.\"),\n    (\"agent\", \"Thanks Ana, I can see T-104. What's the problem?\"),\n    (\"customer\", \"The parcel has been stuck at the depot since Monday.\"),\n    (\"agent\", \"Sorry about that. Let me check with the courier.\"),\n    (\"customer\", \"I also wanted to ask about your loyalty scheme.\"),\n    (\"agent\", \"Of course, it gives points on every order.\"),\n    (\"customer\", \"Do points expire?\"),\n    (\"agent\", \"Points last 12 months.\"),\n    (\"customer\", \"Great. Can you chase the courier for me today?\"),\n]\n\ndef last_n(messages, n=3):\n    \"\"\"Naive: keep only the most recent messages.\"\"\"\n    return messages[-n:]\n\ndef pinned_facts(messages):\n    \"\"\"Keep facts that could change the next decision, wherever they appeared.\"\"\"\n    text = \" \".join(m for _, m in messages)\n    facts = {}\n    if (m := re.search(r\"T-\\d{3}\", text)):\n        facts[\"ticket_id\"] = m.group(0)\n    if \"stuck at the depot\" in text:\n        facts[\"open_issue\"] = \"parcel stuck at the depot since Monday\"\n    return facts\n\ndef propose_action(facts, recent):\n    \"\"\"Scripted decision rule standing in for a model: what would it do with this context?\"\"\"\n    wants_chase = any(\"chase the courier\" in m for _, m in recent)\n    if wants_chase and facts.get(\"ticket_id\") and facts.get(\"open_issue\"):\n        return f\"add_note({facts['ticket_id']}, 'Chase courier: {facts['open_issue']}')\"\n    if wants_chase:\n        return \"ask_user('Which ticket is this about, and what is the problem?')\"\n    return \"reply()\"\n\ndef show(name, facts, recent):\n    tokens = len((INSTRUCTIONS + str(facts) + \" \".join(m for _, m in recent)).split())\n    print(f\"{name}: about {tokens} words of context\")\n    print(f\"   facts kept: {facts or 'none'}\")\n    print(f\"   proposed action: {propose_action(facts, recent)}\\n\")\n\nshow(\"Full conversation\", pinned_facts(CONVERSATION), CONVERSATION)\nshow(\"Last 3 messages only\", pinned_facts(last_n(CONVERSATION)), last_n(CONVERSATION))\nshow(\"Pinned facts + last 3 messages\", pinned_facts(CONVERSATION), last_n(CONVERSATION))"
      },
      {
        "type": "h3",
        "text": "Worked example: three versions of the same conversation"
      },
      {
        "type": "code",
        "text": "$ python module-4/context.py\nFull conversation: about 88 words of context\n   facts kept: {'ticket_id': 'T-104', 'open_issue': 'parcel stuck at the depot since Monday'}\n   proposed action: add_note(T-104, 'Chase courier: parcel stuck at the depot since Monday')\n\nLast 3 messages only: about 24 words of context\n   facts kept: none\n   proposed action: ask_user('Which ticket is this about, and what is the problem?')\n\nPinned facts + last 3 messages: about 33 words of context\n   facts kept: {'ticket_id': 'T-104', 'open_issue': 'parcel stuck at the depot since Monday'}\n   proposed action: add_note(T-104, 'Chase courier: parcel stuck at the depot since Monday')"
      },
      {
        "type": "p",
        "text": "Keeping the last three messages cut the context to about a quarter, and lost both facts that mattered. The agent then had to ask Ana which ticket, and what the problem was, which she'd already said. Pinning those two facts kept the right action with just over a third of the words. The talk about loyalty points could go; it changed nothing about chasing the courier."
      }
    ],
    "lab": {
      "no": "4.1",
      "title": "Shorten a conversation",
      "questions": [
        {
          "q": "Name the three kinds of context.",
          "a": "Instructions, recent messages, and retrieved or pinned facts."
        },
        {
          "q": "Why is \"keep the last N messages\" risky?",
          "a": "It drops whatever was said early, which is often the ticket ID or the main problem."
        },
        {
          "q": "What question decides whether a fact is pinned?",
          "a": "\"Could this change the next decision?\""
        },
        {
          "q": "In the example, why could the loyalty-scheme messages be dropped?",
          "a": "They had no bearing on chasing the courier."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create module-4/context.py and run it."
        },
        {
          "type": "p",
          "text": "2. Add a message early on: \"Please use my work email, ana@acme-example.com\". Is it a pinned fact for this decision? Why, or why not?"
        },
        {
          "type": "p",
          "text": "3. Try keeping the last 5 messages instead of 3. Does the naive version recover?"
        },
        {
          "type": "callout",
          "text": "In your notes, record Words, Facts kept, Proposed action for each version."
        }
      ],
      "review": "The ticket ID and the open issue survive the shortening, and the proposed action matches the full conversation.",
      "worksheet": [
        "Full",
        "Last 3",
        "Pinned + last 3"
      ],
      "file": "agentic-ai-4-1.md"
    }
  },
  {
    "slug": "4-2",
    "title": "Give your agent long-term memory, private to each user",
    "duration": "2:38",
    "blocks": [
      {
        "type": "h3",
        "text": "Work in progress versus a preference"
      },
      {
        "type": "table",
        "head": [
          "Kind",
          "Lifetime",
          "Where it lives"
        ],
        "rows": [
          [
            "Work in progress",
            "One conversation: \"waiting for the courier on T-104\"",
            "The workflow's state and checkpoints (3.4)"
          ],
          [
            "A preference",
            "Reused across conversations: \"contact me by email, not phone\"",
            "A long-term store, keyed by user"
          ]
        ]
      },
      {
        "type": "p",
        "text": "LangGraph's documentation draws the same line: short-term memory is scoped to a thread; long-term memory lives in a store, organised by namespaces. Mixing them is a common bug. Either yesterday's half-finished task leaks into today, or a real preference is lost when the conversation ends."
      },
      {
        "type": "h3",
        "text": "Keep each user's memory separate"
      },
      {
        "type": "p",
        "text": "Every user gets their own namespace, here (\"users\", user_id, \"preferences\"). A lookup for one user can only search that user's namespace, so another user's preference can't appear, even by accident. And when a user asks you to forget something, delete it."
      },
      {
        "type": "p",
        "text": "A real gotcha, found while testing: LangGraph's store rejects namespace labels that contain a full stop. A user ID like ana.lima raised InvalidNamespaceError, so this course uses IDs like ana-lima."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "code",
        "text": "\"\"\"4.2: long-term memory for user preferences, kept separate per user (LangGraph store).\"\"\"\nfrom langgraph.store.memory import InMemoryStore\n\nstore = InMemoryStore()  # in production: a persistent store, such as LangGraph's Postgres store\n\ndef ns(user_id: str) -> tuple:\n    return (\"users\", user_id, \"preferences\")  # one namespace per user; labels may not contain \".\"\n\ndef remember(user_id: str, key: str, value: str) -> None:\n    store.put(ns(user_id), key, {\"value\": value})\n\ndef recall(user_id: str) -> dict:\n    return {item.key: item.value[\"value\"] for item in store.search(ns(user_id))}\n\ndef forget(user_id: str, key: str) -> None:\n    store.delete(ns(user_id), key)"
      },
      {
        "type": "code",
        "text": "\"\"\"4.2: save a preference for one user, switch users, then remove it.\"\"\"\nimport sys\nfrom pathlib import Path\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom helpdesk.memory import forget, recall, remember\n\n# Work in progress belongs to one conversation and is NOT saved as a preference:\nsession_state = {\"ticket_id\": \"T-104\", \"step\": \"waiting for courier\"}\n\nremember(\"ana-lima\", \"contact_channel\", \"email, not phone\")\nprint(f\"Session 1, Ana:   preferences = {recall('ana-lima')}\")\nprint(f\"                  work in progress (not saved): {session_state}\")\nprint(f\"Session 2, Ravi:  preferences = {recall('ravi-shah')}\")\nprint(f\"Session 3, Ana:   preferences = {recall('ana-lima')}\")\nforget(\"ana-lima\", \"contact_channel\")\nprint(f\"After Ana asks us to forget it: {recall('ana-lima')}\")"
      },
      {
        "type": "h3",
        "text": "Worked example: save, switch, remove"
      },
      {
        "type": "code",
        "text": "$ python module-4/memory_demo.py\nSession 1, Ana:   preferences = {'contact_channel': 'email, not phone'}\n                  work in progress (not saved): {'ticket_id': 'T-104', 'step': 'waiting for courier'}\nSession 2, Ravi:  preferences = {}\nSession 3, Ana:   preferences = {'contact_channel': 'email, not phone'}\nAfter Ana asks us to forget it: {}"
      },
      {
        "type": "p",
        "text": "Ana's preference was there in her first and third sessions, and never in Ravi's. The work in progress was deliberately not saved as a preference. After Ana asked, the preference was deleted, and her next lookup came back empty."
      }
    ],
    "lab": {
      "no": "4.2",
      "title": "A preference, two users",
      "questions": [
        {
          "q": "What's the difference between work in progress and a preference?",
          "a": "Work in progress belongs to one conversation; a preference is reused across conversations."
        },
        {
          "q": "How does the namespace keep users apart?",
          "a": "Each user's items are stored and searched only under that user's own namespace."
        },
        {
          "q": "What should happen when a user asks you to forget something?",
          "a": "Delete it from the store."
        },
        {
          "q": "Why can't the user ID be ana.lima in this store?",
          "a": "LangGraph's store doesn't allow full stops in namespace labels."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create helpdesk/memory.py and module-4/memory_demo.py. Run it."
        },
        {
          "type": "p",
          "text": "2. Save a second preference for Ravi. Confirm Ana still sees only her own."
        },
        {
          "type": "p",
          "text": "3. Write one sentence: which facts from a helpdesk conversation should never be saved as preferences?"
        },
        {
          "type": "callout",
          "text": "In your notes, record Ana sees, Ravi sees for each step."
        }
      ],
      "review": "The other user never sees the preference, and it's gone after removal.",
      "worksheet": [
        "After saving Ana's",
        "After saving Ravi's",
        "After deleting Ana's"
      ],
      "file": "agentic-ai-4-2.md"
    }
  },
  {
    "slug": "4-3",
    "title": "Answer policy questions with evidence, not guesses",
    "duration": "2:35",
    "blocks": [
      {
        "type": "h3",
        "text": "Policy answers need a source"
      },
      {
        "type": "p",
        "text": "\"Can I collect my parcel from the depot?\" has a right answer, and it's in Acme's help notes, not in a model's memory. So the agent searches the notes first, includes the passage that answers the question, and says so plainly when the notes don't cover it. This is retrieval-augmented generation in its simplest form: the answer is only as good as the passage behind it."
      },
      {
        "type": "h3",
        "text": "Two outcomes, both honest"
      },
      {
        "type": "p",
        "text": "Supported: the answer quotes or closely follows a passage, and names its source."
      },
      {
        "type": "p",
        "text": "Gap: no passage is close enough, so the answer says \"our help notes don't cover this\" and passes it on. That's not a failure; inventing a policy would be."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "p",
        "text": "Save two short articles in data/articles/:"
      },
      {
        "type": "code",
        "text": "# Delivery delays\nIf a parcel is held at a courier depot for more than 3 working days, Acme contacts the courier and\noffers the customer a choice: wait for redelivery, or a full refund once the parcel is returned.\nCustomers can't collect parcels from courier depots themselves.\n\n# Password resets\nReset emails expire after 30 minutes. If no email arrives, check the spam folder, then request a new\none. After 5 failed attempts in an hour, the account is locked for 15 minutes for security."
      },
      {
        "type": "code",
        "text": "\"\"\"4.3: answer policy questions with the supporting passage, or say clearly that the notes don't cover it.\"\"\"\nimport re\nfrom pathlib import Path\n\nARTICLES = Path(__file__).resolve().parent.parent / \"data\" / \"articles\"\nSTOP = {\"the\", \"a\", \"an\", \"is\", \"my\", \"i\", \"can\", \"do\", \"to\", \"for\", \"of\", \"it\", \"if\", \"and\", \"or\", \"what\", \"how\", \"you\"}\n\ndef sentences():\n    for path in sorted(ARTICLES.glob(\"*.md\")):\n        text = \" \".join(l for l in path.read_text().splitlines() if not l.startswith(\"#\"))\n        for s in re.split(r\"(?<=[.!?])\\s+\", text):\n            yield path.stem, s.strip()\n\ndef stem(word: str) -> str:\n    \"\"\"Crude, but enough here: 'parcels' -> 'parcel', 'expires' -> 'expire', 'depots' -> 'depot'.\"\"\"\n    return word[:-1] if len(word) > 3 and word.endswith(\"s\") and not word.endswith(\"ss\") else word\n\ndef words(text):\n    return {stem(w) for w in re.findall(r\"[a-z0-9]+\", text.lower()) if w not in STOP}\ndef answer(question: str, min_overlap: int = 2) -> dict:\n    \"\"\"Pick the passage sharing the most words with the question. Too little overlap: say so.\"\"\"\n    scored = sorted(((len(words(question) & words(s)), src, s) for src, s in sentences()), reverse=True)\n    overlap, src, passage = scored[0]\n    if overlap < min_overlap:\n        return {\"supported\": False, \"answer\": \"Our help notes don't cover this. I'll pass it to the team.\"}\n    return {\"supported\": True, \"answer\": passage, \"source\": src, \"matched\": sorted(words(question) & words(passage))}\n\nfor q in [\"Can I collect my parcel from the courier depot?\",\n          \"How long until a password reset email expires?\",\n          \"Do you offer a student discount?\"]:\n    r = answer(q)\n    print(f\"Q: {q}\")\n    print(f\"   {'SUPPORTED' if r['supported'] else 'GAP'}: {r['answer']}\")\n    if r[\"supported\"]:\n        print(f\"   evidence: {r['source']}.md (matched words: {r['matched']})\")"
      },
      {
        "type": "h3",
        "text": "Worked example: what the first version got wrong"
      },
      {
        "type": "p",
        "text": "The first version, without the stem function, matched exact words only:"
      },
      {
        "type": "code",
        "text": "$ python module-4/evidence.py   # first version, no stemming\nQ: Can I collect my parcel from the courier depot?\n   SUPPORTED: If a parcel is held at a courier depot for more than 3 working days, Acme contacts the courier and offers the customer a choice: wait for redelivery, or a full refund once the parcel is returned.\n   evidence: delivery-delays.md (matched words: ['courier', 'depot', 'parcel'])\nQ: How long until a password reset email expires?\n   GAP: Our help notes don't cover this. I'll pass it to the team.\nQ: Do you offer a student discount?\n   GAP: Our help notes don't cover this. I'll pass it to the team."
      },
      {
        "type": "p",
        "text": "It picked the wrong passage for the depot question, because \"parcels\" and \"depots\" didn't match \"parcel\" and \"depot\". And it reported a gap for the password question, which the notes do answer, because \"emails\" and \"expire\" didn't match \"email\" and \"expires\". Adding simple plural stemming fixed both:"
      },
      {
        "type": "code",
        "text": "$ python module-4/evidence.py\nQ: Can I collect my parcel from the courier depot?\n   SUPPORTED: Customers can't collect parcels from courier depots themselves.\n   evidence: delivery-delays.md (matched words: ['collect', 'courier', 'depot', 'from', 'parcel'])\nQ: How long until a password reset email expires?\n   SUPPORTED: Reset emails expire after 30 minutes.\n   evidence: password-resets.md (matched words: ['email', 'expire', 'reset'])\nQ: Do you offer a student discount?\n   GAP: Our help notes don't cover this. I'll pass it to the team."
      },
      {
        "type": "p",
        "text": "Now every answer either quotes the passage that supports it, with its source, or states the gap. The student-discount question correctly finds nothing. The lesson: test your search on questions whose answers you know, including at least one it should not answer."
      }
    ],
    "lab": {
      "no": "4.3",
      "title": "Two articles, two questions",
      "questions": [
        {
          "q": "Why search the help notes instead of answering from the model's memory?",
          "a": "Policies are facts in Acme's notes; memory may be wrong or out of date."
        },
        {
          "q": "What are the two honest outcomes?",
          "a": "Supported (with its passage and source), or a clearly stated gap."
        },
        {
          "q": "Why did the first version pick the wrong passage?",
          "a": "Exact matching missed plurals such as \"parcels\" and \"depots\", so a less relevant passage scored higher."
        },
        {
          "q": "Why test with a question the notes don't answer?",
          "a": "To check the search can say \"not covered\" rather than force a weak match."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Write the two articles and module-4/evidence.py. Run it."
        },
        {
          "type": "p",
          "text": "2. Remove the stem call and run again. Record what changes."
        },
        {
          "type": "p",
          "text": "3. Write a third article of your own, and one question it answers and one it doesn't."
        }
      ],
      "review": "Each claim has a supporting passage, or the answer states a clear gap.",
      "worksheet": [
        "Exercise notes"
      ],
      "file": "agentic-ai-4-3.md"
    }
  },
  {
    "slug": "4-4",
    "title": "Design a multi-agent team: triage and specialists",
    "duration": "2:11",
    "blocks": [
      {
        "type": "h3",
        "text": "Triage and specialists"
      },
      {
        "type": "p",
        "text": "In a multi-agent design, a triage role reads the request and hands each part to a specialist, each with its own instructions and tools. Here, access handles logins and accounts, and billing handles invoices and charges. Each specialist can be simpler, and its permissions narrower, than one agent that does everything."
      },
      {
        "type": "h3",
        "text": "What a good handoff carries"
      },
      {
        "type": "table",
        "head": [
          "Part",
          "Why"
        ],
        "rows": [
          [
            "A clear task",
            "\"Explain the invoice total and correct the VAT number\", not \"help with billing\". The specialist doesn't see the conversation"
          ],
          [
            "The fields it needs",
            "Billing needs the customer, ticket, invoice ID and question. Defined once, in NEEDS"
          ],
          [
            "Nothing more",
            "Every extra field is something the specialist can misuse, leak or be confused by"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "Try this: does billing need the new delivery address?"
      },
      {
        "type": "p",
        "text": "Ravi's billing question mentions a new delivery address. To explain the invoice total, billing doesn't need it, so it isn't passed on. But the address isn't simply dropped. It's a separate request, a change to his details, so it gets its own route and review (3.1, 3.5)."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "code",
        "text": "\"\"\"4.4: a triage role and two specialists. Each handoff carries a clear task and only the fields needed.\"\"\"\n\nNEEDS = {  # what each specialist needs to finish its part, and nothing more\n    \"access\": [\"customer\", \"ticket_id\", \"symptom\"],\n    \"billing\": [\"customer\", \"ticket_id\", \"invoice_id\", \"question\"],\n}\n\ndef triage(request: dict, calls: list) -> list[dict]:\n    \"\"\"Scripted triage: one handoff per issue it recognises in the request.\"\"\"\n    calls.append(\"triage\")\n    handoffs = []\n    for issue in request[\"issues\"]:\n        role = issue[\"kind\"]\n        fields = {k: v for k, v in {**request, **issue}.items() if k in NEEDS[role]}\n        handoffs.append({\"to\": role, \"task\": issue[\"task\"], **fields})\n    return handoffs\n\ndef specialist(handoff: dict, calls: list) -> str:\n    calls.append(f\"{handoff['to']} specialist\")\n    missing = [f for f in NEEDS[handoff[\"to\"]] if f not in handoff]\n    if missing:\n        return f\"{handoff['to']}: can't finish, missing {missing}\"\n    return f\"{handoff['to']}: done ({handoff['task']})\""
      },
      {
        "type": "code",
        "text": "\"\"\"4.4: route one access and one billing request; check what each handoff carries.\"\"\"\nimport json\nimport sys\nfrom pathlib import Path\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom helpdesk.specialists import specialist, triage\n\nrequests = [\n    {\"customer\": \"Ines Costa\", \"ticket_id\": \"T-106\",\n     \"issues\": [{\"kind\": \"access\", \"task\": \"Restore login after password change\", \"symptom\": \"login fails\"}]},\n    {\"customer\": \"Ravi Shah\", \"ticket_id\": \"T-102\", \"new_delivery_address\": \"12 Mill Lane, Leeds\",\n     \"issues\": [{\"kind\": \"billing\", \"task\": \"Explain the invoice total and correct the VAT number\",\n                 \"invoice_id\": \"INV-5531\", \"question\": \"Why is the VAT number wrong?\"}]},\n]\nfor r in requests:\n    calls = []\n    for h in triage(r, calls):\n        print(f\"Handoff: {json.dumps(h)}\")\n        print(f\"   {specialist(h, calls)}   calls: {calls}\")\n    if \"new_delivery_address\" in r:\n        print(\"   new_delivery_address was NOT passed to billing: it isn't needed to explain an invoice\\n\"\n              \"   (and an address change is a separate request, routed for review)\")\n    print()"
      },
      {
        "type": "h3",
        "text": "Worked example: one access and one billing handoff"
      },
      {
        "type": "code",
        "text": "$ python module-4/handoff.py\nHandoff: {\"to\": \"access\", \"task\": \"Restore login after password change\", \"customer\": \"Ines Costa\", \"ticket_id\": \"T-106\", \"symptom\": \"login fails\"}\n   access: done (Restore login after password change)   calls: ['triage', 'access specialist']\n\nHandoff: {\"to\": \"billing\", \"task\": \"Explain the invoice total and correct the VAT number\", \"customer\": \"Ravi Shah\", \"ticket_id\": \"T-102\", \"invoice_id\": \"INV-5531\", \"question\": \"Why is the VAT number wrong?\"}\n   billing: done (Explain the invoice total and correct the VAT number)   calls: ['triage', 'billing specialist']\n   new_delivery_address was NOT passed to billing: it isn't needed to explain an invoice\n   (and an address change is a separate request, routed for review)"
      }
    ],
    "lab": {
      "no": "4.4",
      "title": "Sketch two handoffs",
      "questions": [
        {
          "q": "What does triage do, and what does a specialist do?",
          "a": "Triage reads the request and hands each part on; a specialist completes one kind of task with its own tools."
        },
        {
          "q": "Name the three things a good handoff carries.",
          "a": "A clear task, the fields it needs, and nothing more."
        },
        {
          "q": "Why isn't the delivery address passed to billing?",
          "a": "It isn't needed to explain an invoice total."
        },
        {
          "q": "What should happen to the address instead?",
          "a": "Treat it as a separate change request, with its own route and review."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create helpdesk/specialists.py and module-4/handoff.py. Run it."
        },
        {
          "type": "p",
          "text": "2. Remove invoice_id from Ravi's request. What does the billing specialist say?"
        },
        {
          "type": "p",
          "text": "3. Add a third specialist, \"delivery\", with its own NEEDS. Route Ana's T-104 request to it."
        },
        {
          "type": "callout",
          "text": "In your notes, record Task, Fields passed (and one deliberately left out) for each to."
        }
      ],
      "review": "Each handoff includes a clear task and only the fields that specialist needs.",
      "worksheet": [
        "access",
        "billing",
        "delivery"
      ],
      "file": "agentic-ai-4-4.md"
    }
  },
  {
    "slug": "4-5",
    "title": "One agent or many? Test both on the same requests",
    "duration": "3:17",
    "blocks": [
      {
        "type": "h3",
        "text": "Same cases, three measures"
      },
      {
        "type": "p",
        "text": "Never choose a design from a diagram. Run both on the same requests and compare:"
      },
      {
        "type": "p",
        "text": "Final outcome: did every part of the request get done?"
      },
      {
        "type": "p",
        "text": "Number of calls: each call costs time and money."
      },
      {
        "type": "p",
        "text": "Information lost in handoffs: what did a specialist need but not get, or what was never handed off at all?"
      },
      {
        "type": "h3",
        "text": "Case study: two well-known views"
      },
      {
        "type": "p",
        "text": "In June 2025 Anthropic described its multi-agent research system, in which a lead agent plans and sends parallel subagents to search different angles. On its internal research evaluation, the multi-agent system outperformed a single agent by 90.2%. Anthropic also reported the cost: agents used about 4 times more tokens than chat, and multi-agent systems about 15 times more. It said the design suits broad tasks that split into independent parts, and suits less well tasks where agents must share context or depend on each other."
      },
      {
        "type": "p",
        "text": "The same month, Cognition, maker of the Devin coding agent, published \"Don't Build Multi-Agents\". It argued that agents working on parts of one task make conflicting decisions unless they share full context, and that every action carries implicit decisions a separate agent can't see."
      },
      {
        "type": "p",
        "text": "Both are right about their own cases. Splitting helps when parts are truly independent; it hurts when they share context. Your helpdesk requests are mostly small and connected, which is why you test before you split."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "p",
        "text": "The comparison counts calls honestly. A specialist starts with fresh context, so it reads the ticket again, and triage has to merge the specialists' replies into one. It also tests a common quiet failure: a triage that reads only the first issue in a message."
      },
      {
        "type": "code",
        "text": "\"\"\"4.5: three requests through one agent and through triage + specialists. Compare outcome, calls and loss.\"\"\"\nimport sys\nfrom pathlib import Path\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom helpdesk.specialists import NEEDS\n\nREQUESTS = [\n    {\"name\": \"Status of T-104\", \"customer\": \"Ana Lima\", \"ticket_id\": \"T-104\",\n     \"issues\": [{\"kind\": \"status\", \"task\": \"Report the status\"}]},\n    {\"name\": \"Wrong VAT on invoice\", \"customer\": \"Ravi Shah\", \"ticket_id\": \"T-102\",\n     \"issues\": [{\"kind\": \"billing\", \"task\": \"Correct the VAT number\", \"invoice_id\": \"INV-5531\",\n                 \"question\": \"Why is the VAT number wrong?\"}]},\n    {\"name\": \"Locked out AND charged twice\", \"customer\": \"Joe Wells\", \"ticket_id\": \"T-105\",\n     \"issues\": [{\"kind\": \"access\", \"task\": \"Unlock the account\", \"symptom\": \"account locked\"},\n                {\"kind\": \"billing\", \"task\": \"Refund the duplicate charge\", \"invoice_id\": \"INV-5602\",\n                 \"question\": \"Why was I charged twice?\"}]},\n]\ndef single_agent(r):\n    \"\"\"One agent, all tools, one shared context: look up once, act per issue, reply once.\"\"\"\n    trace = [f\"agent: lookup_ticket({r['ticket_id']})\"]\n    trace += [f\"agent: {i['kind']} -> {i['task']}\" for i in r[\"issues\"]]\n    trace.append(\"agent: write one reply\")\n    return trace, len(r[\"issues\"]), []\n\ndef multi_agent(r, triage_splits_issues):\n    \"\"\"Triage hands off; each specialist starts fresh, so it re-reads the ticket; a final step merges replies.\"\"\"\n    trace = [\"triage: classify request\"]\n    issues = r[\"issues\"] if triage_splits_issues else r[\"issues\"][:1]\n    lost = [i[\"task\"] for i in r[\"issues\"] if i not in issues]\n    if len(issues) == 1 and issues[0][\"kind\"] == \"status\":       # simple route: no specialist at all\n        return trace + [f\"triage: lookup_ticket({r['ticket_id']})\", \"triage: write reply\"], 1, lost\n    for i in issues:\n        handoff = {k: v for k, v in {**r, **i}.items() if k in NEEDS[i[\"kind\"]]}\n        trace.append(f\"handoff -> {i['kind']}: task='{i['task']}', fields={sorted(handoff)}\")\n        trace.append(f\"{i['kind']}: lookup_ticket({r['ticket_id']})   (fresh context: reads it again)\")\n        trace.append(f\"{i['kind']}: {i['task']}\")\n    trace.append(\"triage: merge specialist replies into one\")\n    return trace, len(issues), lost\n\ndesigns = [(\"one agent\", single_agent),\n           (\"triage + specialists, first issue only\", lambda r: multi_agent(r, False)),\n           (\"triage + specialists, splits issues\", lambda r: multi_agent(r, True))]\nprint(\"| Request | Design | Calls | Issues finished | Lost in handoff |\")\nprint(\"|---|---|---|---|---|\")\nfor r in REQUESTS:\n    for name, run in designs:\n        trace, done, lost = run(r)\n        print(f\"| {r['name']} | {name} | {len(trace) - sum(t.startswith('handoff') for t in trace)} \"\n              f\"| {done} of {len(r['issues'])} | {', '.join(lost) or 'none'} |\")\n\nprint(\"\\nTrace for 'Locked out AND charged twice':\")\nfor name, run in designs:\n    print(f\"  {name}:\")\n    for step in run(REQUESTS[2])[0]:\n        print(f\"     {step}\")"
      },
      {
        "type": "h3",
        "text": "Worked example: three requests, three designs"
      },
      {
        "type": "table",
        "head": [
          "Request",
          "Design",
          "Calls",
          "Issues finished",
          "Lost in handoff"
        ],
        "rows": [
          [
            "Status of T-104",
            "one agent",
            "3",
            "1 of 1",
            "none"
          ],
          [
            "Status of T-104",
            "triage + specialists, first issue only",
            "3",
            "1 of 1",
            "none"
          ],
          [
            "Status of T-104",
            "triage + specialists, splits issues",
            "3",
            "1 of 1",
            "none"
          ],
          [
            "Wrong VAT on invoice",
            "one agent",
            "3",
            "1 of 1",
            "none"
          ],
          [
            "Wrong VAT on invoice",
            "triage + specialists, first issue only",
            "4",
            "1 of 1",
            "none"
          ],
          [
            "Wrong VAT on invoice",
            "triage + specialists, splits issues",
            "4",
            "1 of 1",
            "none"
          ],
          [
            "Locked out AND charged twice",
            "one agent",
            "4",
            "2 of 2",
            "none"
          ],
          [
            "Locked out AND charged twice",
            "triage + specialists, first issue only",
            "4",
            "1 of 2",
            "Refund the duplicate charge"
          ],
          [
            "Locked out AND charged twice",
            "triage + specialists, splits issues",
            "6",
            "2 of 2",
            "none"
          ]
        ]
      },
      {
        "type": "code",
        "text": "Trace for 'Locked out AND charged twice':\n  one agent:\n     agent: lookup_ticket(T-105)\n     agent: access -> Unlock the account\n     agent: billing -> Refund the duplicate charge\n     agent: write one reply\n  triage + specialists, first issue only:\n     triage: classify request\n     handoff -> access: task='Unlock the account', fields=['customer', 'symptom', 'ticket_id']\n     access: lookup_ticket(T-105)   (fresh context: reads it again)\n     access: Unlock the account\n     triage: merge specialist replies into one\n  triage + specialists, splits issues:\n     triage: classify request\n     handoff -> access: task='Unlock the account', fields=['customer', 'symptom', 'ticket_id']\n     access: lookup_ticket(T-105)   (fresh context: reads it again)\n     access: Unlock the account\n     handoff -> billing: task='Refund the duplicate charge', fields=['customer', 'invoice_id', 'question', 'ticket_id']\n     billing: lookup_ticket(T-105)   (fresh context: reads it again)\n     billing: Refund the duplicate charge\n     triage: merge specialist replies into one"
      },
      {
        "type": "p",
        "text": "Simple requests: one agent finished each with 3 calls. Specialists added nothing, and cost an extra call for billing."
      },
      {
        "type": "p",
        "text": "The two-issue request: a triage that read only the first issue quietly lost the refund. The customer would get their account back and still be charged twice, and nothing would show as an error."
      },
      {
        "type": "p",
        "text": "A triage that splits issues finished both, but in 6 calls instead of 4, because each specialist re-read the ticket."
      },
      {
        "type": "p",
        "text": "Choice for Acme now: one agent, supported by the trace above. Revisit specialists if tools or permissions grow so much that one agent can't handle them well, and test the handoff when you do."
      }
    ],
    "lab": {
      "no": "4.5",
      "title": "Three requests, both designs",
      "questions": [
        {
          "q": "Name the three measures for comparing designs.",
          "a": "Final outcome, number of calls, and information lost in handoffs."
        },
        {
          "q": "Why did the specialists need more calls?",
          "a": "Each started with fresh context and re-read the ticket, and triage had to merge their replies."
        },
        {
          "q": "What was lost with the first-issue-only triage, and why is that failure dangerous?",
          "a": "The duplicate-charge refund. It fails silently: the reply looks complete and no error appears."
        },
        {
          "q": "From the case study, when does splitting work across agents help?",
          "a": "When the task splits into independent parts that don't need shared context."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create module-4/compare_designs.py and run it."
        },
        {
          "type": "p",
          "text": "2. Add a fourth request with three issues. Record calls and losses for each design."
        },
        {
          "type": "p",
          "text": "3. Write your choice for Acme in two sentences, and paste the one trace that supports it."
        }
      ],
      "review": "Your choice is supported by one trace.",
      "worksheet": [
        "Exercise notes"
      ],
      "file": "agentic-ai-4-5.md"
    }
  },
  {
    "slug": "summary",
    "title": "Key takeaways and quick reference",
    "duration": "1:58",
    "blocks": [
      {
        "type": "h",
        "text": "Module 4 self-check"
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
            "A small memory store, a lookup example and a design comparison",
            "Show one fact being removed, one supported answer and one case where the simpler route is enough",
            "Assuming extra agents improve the result without testing the handoff"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "Three traps to avoid"
      },
      {
        "type": "p",
        "text": "Shortening by age alone. The ticket ID from the first message is often the fact that matters most."
      },
      {
        "type": "p",
        "text": "One memory for everyone. Preferences live in a namespace per user, and can be deleted."
      },
      {
        "type": "p",
        "text": "Splitting before testing. Handoffs cost calls and can lose whole issues without an error."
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
            "Context",
            "Instructions + recent messages + pinned facts",
            "pinned_facts, last_n"
          ],
          [
            "Short vs long-term memory",
            "Work in progress per thread; preferences per user",
            "checkpoints; InMemoryStore"
          ],
          [
            "Namespaces",
            "One per user; no full stops in labels",
            "(\"users\", user_id, \"preferences\")"
          ],
          [
            "Evidence",
            "Quote the passage and its source, or state the gap",
            "answer()"
          ],
          [
            "Handoff",
            "A clear task and only the needed fields",
            "NEEDS, triage()"
          ],
          [
            "Design comparison",
            "Outcome, calls and losses on the same cases",
            "compare_designs.py"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Key takeaways"
      },
      {
        "type": "p",
        "text": "1. Keep what could change the next decision; drop what can't."
      },
      {
        "type": "p",
        "text": "2. Separate work in progress (per thread) from preferences (per user)."
      },
      {
        "type": "p",
        "text": "3. Give every user their own memory namespace, and delete on request."
      },
      {
        "type": "p",
        "text": "4. Answer policy questions from a passage, or say plainly that the notes don't cover it."
      },
      {
        "type": "p",
        "text": "5. Test search on questions you know the answers to, including one it shouldn't answer."
      },
      {
        "type": "p",
        "text": "6. A handoff needs a clear task and only the fields the specialist needs."
      },
      {
        "type": "p",
        "text": "7. Compare designs on the same cases. More agents mean more calls, and new ways to lose work."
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
            "\"More context is always better.\"",
            "Our pinned version used just over a third of the words and made the same decision as the full conversation."
          ],
          [
            "\"The most recent messages are the important ones.\"",
            "The ticket ID was in the first message. Keeping the last three lost it."
          ],
          [
            "\"Memory means remembering everything.\"",
            "Remember preferences, per user. Work in progress belongs to its own conversation."
          ],
          [
            "\"A search either works or it doesn't.\"",
            "Ours worked for two of three questions until we added stemming. Test it on known answers."
          ],
          [
            "\"Specialists are always better than one generalist.\"",
            "On Acme's requests they cost more calls, and one triage design silently lost a refund."
          ]
        ]
      },
      {
        "type": "details",
        "title": "Sources and verification",
        "blocks": [
          {
            "type": "p",
            "text": "Tested with Python 3.13 and LangGraph 1.3. Acme, its tickets and articles are fictional."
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
                "Models use information in the middle of long inputs less well",
                "Liu et al., \"Lost in the Middle\", TACL 2024 (arXiv 2307.03172)",
                "Stanford NLP group publication page"
              ],
              [
                "Short-term memory per thread; long-term memory in a store with namespaces",
                "LangGraph documentation: Memory overview",
                "Tested with langgraph 1.3 ( InMemoryStore)"
              ],
              [
                "Namespace labels can't contain full stops",
                "Observed in testing: InvalidNamespaceError from langgraph 1.3",
                "LangGraph store source code ( _validate_namespace_labels)"
              ],
              [
                "Anthropic multi-agent research system: +90.2% over a single agent on an internal evaluation; about 4× (agents) and 15× (multi-agent) the tokens of chat",
                "Anthropic engineering blog, \"How we built our multi-agent research system\", June 2025",
                "Simon Willison's blog; InfoQ coverage, June 2025"
              ],
              [
                "Cognition: share full context; actions carry implicit decisions",
                "Cognition (Walden Yan), \"Don't Build Multi-Agents\", June 2025",
                "Coverage and discussion in engineering press, June 2025"
              ],
              [
                "Routing to specialised handlers as a pattern",
                "Anthropic, \"Building effective agents\", December 2024",
                "LangGraph documentation: multi-agent systems"
              ]
            ]
          }
        ]
      }
    ]
  }
];
