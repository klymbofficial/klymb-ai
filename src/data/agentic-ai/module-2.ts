import type { Section } from "../genai-rag/types";

export const sections: Section[] = [
  {
    "slug": "overview",
    "title": "What you will build in this module",
    "duration": "1:21",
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
        "text": "You keep building the Acme helpdesk prototype from Module 1. As before, all tickets are fictional, all actions are local, and every output shown was produced by running the code."
      },
      {
        "type": "h3",
        "text": "Why this module exists"
      },
      {
        "type": "p",
        "text": "Tools are how an agent touches the world. A vague tool invites the model to guess. A tool that mixes reading and writing can change a record when you only meant to look. A write that's retried after a slow reply can happen twice. This module makes tools precise, separates reads from writes, makes writes safe to retry, and shows you how to offer a tool through the Model Context Protocol (MCP), so any compatible client can discover and call it."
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
            "Design a tool with one purpose, required inputs, a described result and an error contract",
            "module-2/tool_specs.py",
            "Each tool has one clear purpose"
          ],
          [
            "Separate a preview from a write, and make the write idempotent with a request ID",
            "helpdesk/writes.py",
            "Only one change is recorded"
          ],
          [
            "Expose a read-only tool on a local MCP server and call it from a client",
            "helpdesk/mcp_server.py",
            "List the tool and retrieve T-104"
          ],
          [
            "Retry safely after a timeout, by checking what already happened",
            "module-2/retry.py",
            "The retry leaves one change"
          ],
          [
            "Replace a general tool with a narrow one that returns only what's needed",
            "module-2/narrow_tool.py",
            "The count matches a manual tally"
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
            "2.1",
            "Design tools an AI agent knows how to use",
            "Replace a vague \"manage ticket\" tool with a lookup and an update proposal",
            "One purpose each"
          ],
          [
            "2.2",
            "Let agents update records without duplicate changes",
            "Preview an update, then apply it twice to a copy of a ticket",
            "One change recorded"
          ],
          [
            "2.3",
            "Build an MCP server and connect a client to it",
            "Expose the ticket lookup on a local MCP server",
            "List the tool; retrieve T-104"
          ],
          [
            "2.4",
            "Handle timeouts and failed calls without losing control",
            "Simulate a delayed reply after a change; look up its request ID",
            "One recorded change"
          ],
          [
            "2.5",
            "Lock down agent tools with least privilege",
            "Count open tickets without returning the ticket text",
            "Matches a manual tally"
          ]
        ]
      },
      {
        "type": "code",
        "text": "mkdir module-2      # MCP SDK and pydantic were installed in Module 1"
      }
    ]
  },
  {
    "slug": "2-1",
    "title": "Design tools an AI agent knows how to use",
    "duration": "2:39",
    "blocks": [
      {
        "type": "h3",
        "text": "The model only knows what you tell it"
      },
      {
        "type": "p",
        "text": "A model chooses a tool by reading its name, its description and its inputs. Nothing else. If those are vague, its choice is a guess. Anthropic's guidance on building agents makes the same point: put as much care into tool definitions as into prompts, because the interface between the agent and its tools shapes everything it does."
      },
      {
        "type": "h3",
        "text": "Four things every tool needs"
      },
      {
        "type": "table",
        "head": [
          "Part",
          "Good",
          "Vague"
        ],
        "rows": [
          [
            "A precise name",
            "lookup_ticket, propose_update",
            "manage_ticket, helper, do_action"
          ],
          [
            "Required inputs, with types and allowed values",
            "ticket_id; field is one of status, owner, priority, note",
            "data: any"
          ],
          [
            "The expected result",
            "\"Returns the ticket before and after. Changes nothing.\"",
            "\"Manages a ticket.\""
          ],
          [
            "What to do with an error",
            "\"not_found: ask the user to check the ID\"",
            "Nothing said, so the model improvises"
          ]
        ]
      },
      {
        "type": "p",
        "text": "One purpose per tool also makes permissions possible. You can let anyone read and only some people propose changes. A single \"manage\" tool can't be split like that."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "p",
        "text": "The inputs are written as Pydantic models. The same definitions validate every call before it runs, and produce the JSON schema a client or model reads."
      },
      {
        "type": "code",
        "text": "\"\"\"2.1: replace one vague tool with two precise ones, and check calls against their inputs.\"\"\"\nimport sys\nfrom pathlib import Path\nfrom typing import Literal\n\nfrom pydantic import BaseModel, Field, ValidationError\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\n\n# Before: one tool that does \"everything\". What does action=\"handle\" do? Nobody can say.\nVAGUE = {\"name\": \"manage_ticket\", \"description\": \"Manage a ticket.\",\n         \"inputs\": {\"ticket\": \"any\", \"action\": \"any\", \"data\": \"any\"}}\n\n# After: two tools, each with one purpose, required inputs, a described result and an error contract.\nclass LookupTicket(BaseModel):\n    \"\"\"Read one ticket's id, title, status, priority and owner. Changes nothing.\n    Errors: not_found (ask the user to check the ID), invalid_id, empty_input.\"\"\"\n    ticket_id: str = Field(description=\"A ticket ID such as T-104\")\n\nclass ProposeUpdate(BaseModel):\n    \"\"\"Preview a change to one ticket. Changes nothing: returns the ticket before and after.\n    Errors: not_found, invalid_field. A person must approve before anything is applied.\"\"\"\n    ticket_id: str = Field(description=\"A ticket ID such as T-104\")\n    field: Literal[\"status\", \"owner\", \"priority\", \"note\"]\n    value: str = Field(description=\"New value, or the text of the note to add\")\n\nTOOLS = {\"lookup_ticket\": LookupTicket, \"propose_update\": ProposeUpdate}\n\nif __name__ == \"__main__\":\n    print(f\"Vague tool: {VAGUE['name']}({', '.join(VAGUE['inputs'])}): '{VAGUE['description']}'\\n\")\n    for name, spec in TOOLS.items():\n        print(f\"{name}: {spec.__doc__.splitlines()[0]}\")\n        print(f\"   inputs: {list(spec.model_json_schema()['properties'])}, required: {spec.model_json_schema()['required']}\")\n    print()\n    calls = [(\"lookup_ticket\", {\"ticket_id\": \"T-104\"}),\n             (\"propose_update\", {\"ticket_id\": \"T-104\", \"field\": \"status\", \"value\": \"closed\"}),\n             (\"propose_update\", {\"ticket_id\": \"T-104\", \"field\": \"everything\", \"value\": \"fix it\"}),\n             (\"propose_update\", {\"ticket_id\": \"T-104\"})]\n    for name, args in calls:\n        try:\n            TOOLS[name].model_validate(args)\n            print(f\"VALID    {name}({args})\")\n        except ValidationError as err:\n            e = err.errors()[0]\n            print(f\"REJECTED {name}({args}): {e['loc'][0]}: {e['msg']}\")"
      },
      {
        "type": "h3",
        "text": "Worked example: two precise tools"
      },
      {
        "type": "code",
        "text": "$ python module-2/tool_specs.py\nVague tool: manage_ticket(ticket, action, data): 'Manage a ticket.'\n\nlookup_ticket: Read one ticket's id, title, status, priority and owner. Changes nothing.\n   inputs: ['ticket_id'], required: ['ticket_id']\npropose_update: Preview a change to one ticket. Changes nothing: returns the ticket before and after.\n   inputs: ['ticket_id', 'field', 'value'], required: ['ticket_id', 'field', 'value']\n\nVALID    lookup_ticket({'ticket_id': 'T-104'})\nVALID    propose_update({'ticket_id': 'T-104', 'field': 'status', 'value': 'closed'})\nREJECTED propose_update({'ticket_id': 'T-104', 'field': 'everything', 'value': 'fix it'}): field: Input should be 'status', 'owner', 'priority' or 'note'\nREJECTED propose_update({'ticket_id': 'T-104'}): field: Field required"
      },
      {
        "type": "p",
        "text": "The vague tool accepts anything, so it can't reject anything. The precise ones rejected \"everything\" as a field, and a proposal with no field at all, before any code ran."
      }
    ],
    "lab": {
      "no": "2.1",
      "title": "Replace the vague tool",
      "questions": [
        {
          "q": "What does a model read when it chooses a tool?",
          "a": "The tool's name, description and inputs."
        },
        {
          "q": "Name the four parts every tool needs.",
          "a": "A precise name, required inputs with types, the expected result, and what to do with an error."
        },
        {
          "q": "Why is \"one purpose per tool\" useful for permissions?",
          "a": "Different tools can get different permissions, such as reading for everyone and proposing for some."
        },
        {
          "q": "Why did field: \"everything\" get rejected?",
          "a": "field only allows status, owner, priority or note, and validation runs before the tool does."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create module-2/tool_specs.py and run it."
        },
        {
          "type": "p",
          "text": "2. Write one more call that the old manage_ticket would have accepted, but the new tools reject."
        },
        {
          "type": "p",
          "text": "3. Improve one description so a model would know exactly what to do with a not_found error."
        },
        {
          "type": "callout",
          "text": "In your notes, record Its one purpose, What a caller does with an error for each tool."
        }
      ],
      "review": "Each tool has one clear purpose, required inputs, a described result and an error rule.",
      "worksheet": [
        "lookup_ticket",
        "propose_update"
      ],
      "file": "agentic-ai-2-1.md"
    }
  },
  {
    "slug": "2-2",
    "title": "Let agents update records without duplicate changes",
    "duration": "4:19",
    "blocks": [
      {
        "type": "h3",
        "text": "A preview and an action are different things"
      },
      {
        "type": "p",
        "text": "A preview reads the ticket and shows what it would look like after the change. It changes nothing, so it's safe to call any number of times, and safe to show a person for approval (Module 3)."
      },
      {
        "type": "p",
        "text": "An action changes the record. It should be rare, deliberate and recorded."
      },
      {
        "type": "p",
        "text": "Keep them as separate functions with separate names. Then a read can never write by accident, and you can give the agent the preview freely while guarding the action."
      },
      {
        "type": "h3",
        "text": "Request IDs: recognising the same action twice"
      },
      {
        "type": "p",
        "text": "Networks fail in an awkward way: a request can succeed while its reply is lost. The caller can't tell whether the change happened, so it tries again. If every attempt looks like a new request, you get two changes. The fix is an idempotency key, here called a request ID. The caller gives every intended action an ID and reuses it on every retry. The write function checks its log, and if that ID was already applied, it returns the earlier result instead of acting again."
      },
      {
        "type": "h3",
        "text": "Case study: how payment APIs stop double charges"
      },
      {
        "type": "p",
        "text": "Payment companies face this problem with money. Stripe's API lets a client send an Idempotency-Key header with any request that creates or changes something. Stripe saves the result of the first request with that key. If the same key arrives again, for example after a timeout, it returns the saved result instead of charging again. Its documentation says keys can be removed automatically once they're at least 24 hours old."
      },
      {
        "type": "p",
        "text": "The lesson for agents: agents retry more than people do. A model that sees an error or a slow reply will often simply call the tool again. Any tool that changes something must be safe to call twice."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "p",
        "text": "Add two lines to helpdesk/store.py, a change log and a way to save a copy:"
      },
      {
        "type": "code",
        "text": "\"\"\"The ticket store: fictional Acme tickets, loaded from JSON. Every read returns a copy.\"\"\"\nimport copy\nimport hashlib\nimport json\nfrom pathlib import Path\n\nDATA = Path(__file__).resolve().parent.parent / \"data\" / \"tickets.json\"\n\nclass TicketStore:\n    def __init__(self, path: Path = DATA):\n        self._tickets = {t[\"id\"]: t for t in json.loads(Path(path).read_text(encoding=\"utf-8\"))}\n        self.change_log: list[dict] = []  # every applied change, with its request ID\n\n    def get(self, ticket_id: str) -> dict | None:\n        ticket = self._tickets.get(ticket_id)\n        return copy.deepcopy(ticket) if ticket else None  # callers can't change the store by accident\n\n    def ids(self) -> list[str]:\n        return sorted(self._tickets)\n\n    def save_copy(self, path: Path) -> None:\n        \"\"\"Write the current tickets to a separate file. The original data file is never touched.\"\"\"\n        Path(path).write_text(json.dumps(list(self._tickets.values()), indent=2), encoding=\"utf-8\")\n\n    def fingerprint(self) -> str:\n        \"\"\"A short hash of every ticket: if it's the same before and after, nothing changed.\"\"\"\n        blob = json.dumps(self._tickets, sort_keys=True).encode()\n        return hashlib.sha256(blob).hexdigest()[:12]"
      },
      {
        "type": "p",
        "text": "Then the writes, kept in their own file:"
      },
      {
        "type": "code",
        "text": "\"\"\"Writes, kept apart from reads. A preview changes nothing; an apply changes one ticket, once per request ID.\"\"\"\nimport copy\n\nfrom helpdesk.store import TicketStore\n\nFIELDS = {\"status\", \"owner\", \"priority\", \"note\"}\n\ndef _changed(ticket: dict, field: str, value: str) -> dict:\n    after = copy.deepcopy(ticket)\n    if field == \"note\":\n        after[\"notes\"].append(value)\n    else:\n        after[field] = value\n    return after\n\ndef preview_update(store: TicketStore, ticket_id: str, field: str, value: str) -> dict:\n    \"\"\"Read-only: show the ticket before and after the proposed change.\"\"\"\n    ticket = store.get(ticket_id)\n    if ticket is None:\n        return {\"ok\": False, \"error\": \"not_found\", \"message\": f\"No ticket {ticket_id} exists.\"}\n    if field not in FIELDS:\n        return {\"ok\": False, \"error\": \"invalid_field\", \"message\": f\"Can't change '{field}'.\"}\n    return {\"ok\": True, \"before\": ticket, \"after\": _changed(ticket, field, value)}\n\ndef apply_update(store: TicketStore, request_id: str, ticket_id: str, field: str, value: str) -> dict:\n    \"\"\"Write: apply the change unless this request ID was already applied (idempotent).\"\"\"\n    for entry in store.change_log:\n        if entry[\"request_id\"] == request_id:\n            return {\"ok\": True, \"duplicate\": True, \"message\": f\"{request_id} was already applied.\", \"entry\": entry}\n    preview = preview_update(store, ticket_id, field, value)\n    if not preview[\"ok\"]:\n        return preview\n    store._tickets[ticket_id] = preview[\"after\"]\n    entry = {\"seq\": len(store.change_log) + 1, \"request_id\": request_id, \"ticket_id\": ticket_id,\n             \"field\": field, \"value\": value}\n    store.change_log.append(entry)\n    return {\"ok\": True, \"duplicate\": False, \"entry\": entry}\n\ndef request_status(store: TicketStore, request_id: str) -> dict:\n    \"\"\"Read-only: has this request already been applied? Check before you retry a write.\"\"\"\n    done = [e for e in store.change_log if e[\"request_id\"] == request_id]\n    return {\"ok\": True, \"request_id\": request_id, \"applied\": bool(done)}"
      },
      {
        "type": "code",
        "text": "\"\"\"2.2: preview an update, then apply it twice with the same request ID to a copy of the data.\"\"\"\nimport json\nimport sys\nfrom pathlib import Path\n\nROOT = Path(__file__).resolve().parent.parent\nsys.path.insert(0, str(ROOT))\nfrom helpdesk.store import TicketStore\nfrom helpdesk.writes import apply_update, preview_update\n\nstore = TicketStore()  # loaded into memory: a copy, the data file is never changed\nnote = \"Customer asked for a call back on Friday.\"\n\np = preview_update(store, \"T-104\", \"note\", note)\nprint(f\"Preview: notes before = {len(p['before']['notes'])}, after = {len(p['after']['notes'])}\")\nprint(f\"After preview, T-104 still has {len(store.get('T-104')['notes'])} note(s)\\n\")\n\nfor attempt in (1, 2):\n    r = apply_update(store, \"R-12\", \"T-104\", \"note\", note)\n    print(f\"Apply R-12, attempt {attempt}: duplicate = {r['duplicate']}\")\n\nprint(f\"\\nT-104 notes now: {json.dumps(store.get('T-104')['notes'], indent=1)}\")\nprint(f\"Change log: {len(store.change_log)} entry -> {store.change_log}\")\nstore.save_copy(ROOT / \"runs\" / \"tickets_copy.json\")"
      },
      {
        "type": "h3",
        "text": "Worked example: request R-12, applied twice"
      },
      {
        "type": "code",
        "text": "$ python module-2/preview_apply.py\nPreview: notes before = 1, after = 2\nAfter preview, T-104 still has 1 note(s)\n\nApply R-12, attempt 1: duplicate = False\nApply R-12, attempt 2: duplicate = True\n\nT-104 notes now: [\n \"Courier says the parcel is held at the depot.\",\n \"Customer asked for a call back on Friday.\"\n]\nChange log: 1 entry -> [{'seq': 1, 'request_id': 'R-12', 'ticket_id': 'T-104', 'field': 'note', 'value': 'Customer asked for a call back on Friday.'}]"
      },
      {
        "type": "p",
        "text": "The preview showed two notes after, and the ticket still had one. Applying R-12 twice gave one note and one log entry; the second attempt was recognised as a duplicate. This is the \"Try this\" from the course outline: the note is saved once, however many times R-12 arrives."
      }
    ],
    "lab": {
      "no": "2.2",
      "title": "Preview, then apply twice",
      "questions": [
        {
          "q": "What's the difference between a preview and an action?",
          "a": "A preview shows the result and changes nothing; an action changes the record."
        },
        {
          "q": "Why can a request succeed while the caller thinks it failed?",
          "a": "The change can succeed while its reply is lost or late."
        },
        {
          "q": "What does the write function do when it sees a request ID it already applied?",
          "a": "It returns the earlier result, marked as a duplicate, and changes nothing."
        },
        {
          "q": "Why do agents make idempotency more important?",
          "a": "Agents tend to retry on errors and slow replies, often without being told to."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Update helpdesk/store.py, create helpdesk/writes.py and module-2/preview_apply.py. Run it."
        },
        {
          "type": "p",
          "text": "2. Open runs/tickets_copy.json. Confirm T-104 has one copy of the note, and that data/tickets.json is unchanged."
        },
        {
          "type": "p",
          "text": "3. Apply a different change with request ID R-14. Confirm the log now has two entries."
        },
        {
          "type": "callout",
          "text": "In your notes, record Notes on T-104, Change log entries for each step."
        }
      ],
      "review": "After applying R-12 twice, only one change is recorded.",
      "worksheet": [
        "After preview",
        "After R-12, first",
        "After R-12, second",
        "After R-14"
      ],
      "file": "agentic-ai-2-2.md"
    }
  },
  {
    "slug": "2-3",
    "title": "Build an MCP server and connect a client to it",
    "duration": "4:25",
    "blocks": [
      {
        "type": "h3",
        "text": "What MCP is"
      },
      {
        "type": "p",
        "text": "The Model Context Protocol is an open standard, introduced by Anthropic in November 2024, for connecting AI applications to tools and data. Instead of writing a custom connection for every app and every tool, you write an MCP server once. Any MCP client, such as a chat app, an IDE or your own agent, can then discover what it offers and use it."
      },
      {
        "type": "table",
        "head": [
          "Part",
          "What it does"
        ],
        "rows": [
          [
            "Server",
            "Offers capabilities: tools (functions to call), resources (data to read) and prompts (templates)"
          ],
          [
            "Client",
            "Connects to a server, asks what it offers, and calls it on behalf of the application and model"
          ],
          [
            "Transport",
            "How they talk. stdio: the client starts the server as a local process and talks over standard input and output. Streamable HTTP: over the network"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "Discovery, then a call"
      },
      {
        "type": "p",
        "text": "1. The client starts the server and connects."
      },
      {
        "type": "p",
        "text": "2. It asks list tools, and gets each tool's name, description and input schema: the same three things from 2.1."
      },
      {
        "type": "p",
        "text": "3. It sends call tool with a name and arguments, and gets the result back."
      },
      {
        "type": "h3",
        "text": "Tool annotations are hints, not guarantees"
      },
      {
        "type": "p",
        "text": "MCP lets a server describe a tool's behaviour: read_only_hint, destructive_hint, idempotent_hint. Clients can use them, for example to skip a confirmation for read-only tools. But the specification is clear that these are hints: a client must not trust them from a server it doesn't trust. Real safety comes from what the tool's code actually does."
      },
      {
        "type": "p",
        "text": "Rule for this module: start every MCP server read-only, on local test data. Add writes only after previews, request IDs and approval are in place."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "p",
        "text": "The server wraps the Module 1 lookup. This uses the current Python SDK (version 2), where the server class is MCPServer; older tutorials call it FastMCP."
      },
      {
        "type": "code",
        "text": "\"\"\"2.3: expose the read-only ticket lookup on a local MCP server (stdio, test data only).\"\"\"\nimport sys\nfrom pathlib import Path\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom mcp.server.mcpserver import MCPServer\nfrom mcp.types import ToolAnnotations\n\nfrom helpdesk.store import TicketStore\nfrom helpdesk.tools import lookup_ticket as _lookup\nserver = MCPServer(\"acme-helpdesk\", instructions=\"Fictional Acme tickets. Read-only lookup for practice.\")\nstore = TicketStore()\n\n@server.tool(annotations=ToolAnnotations(read_only_hint=True, idempotent_hint=True))\ndef lookup_ticket(ticket_id: str) -> dict:\n    \"\"\"Read one Acme ticket's id, title, status, priority and owner. Changes nothing.\n    Returns ok=false with error not_found, invalid_id or empty_input when it can't.\"\"\"\n    return _lookup(store, ticket_id)\n\nif __name__ == \"__main__\":\n    server.run()  # stdio: the client starts this script and talks over stdin/stdout"
      },
      {
        "type": "p",
        "text": "The client starts the server, lists its tools and calls one:"
      },
      {
        "type": "code",
        "text": "\"\"\"2.3: start the local server, discover its tools, then call one.\"\"\"\nimport asyncio\nimport json\nimport sys\nfrom pathlib import Path\n\nfrom mcp import Client, StdioServerParameters\n\nSERVER = Path(__file__).resolve().parent.parent / \"helpdesk\" / \"mcp_server.py\"\n\nasync def main() -> None:\n    params = StdioServerParameters(command=sys.executable, args=[str(SERVER)])\n    async with Client(params) as client:\n        tools = await client.list_tools()                      # 1. discovery: what can this server do?\n        for tool in tools.tools:\n            print(f\"Tool: {tool.name}  read-only: {tool.annotations.read_only_hint}\")\n            print(f\"   description: {tool.description.splitlines()[0]}\")\n            print(f\"   input schema: {json.dumps(tool.input_schema['properties'])}\")\n        for ticket_id in (\"T-104\", \"T-999\"):                   # 2. a call, by name, with arguments\n            result = await client.call_tool(\"lookup_ticket\", {\"ticket_id\": ticket_id})\n            data = json.loads(result.content[0].text)          # the tool's dictionary, sent as JSON text\n            print(f\"\\ncall lookup_ticket({ticket_id}) -> {json.dumps(data)}\")\n\nasyncio.run(main())"
      },
      {
        "type": "h3",
        "text": "Worked example: discovered and called"
      },
      {
        "type": "code",
        "text": "$ python module-2/mcp_client.py\nTool: lookup_ticket  read-only: True\n   description: Read one Acme ticket's id, title, status, priority and owner. Changes nothing.\n   input schema: {\"ticket_id\": {\"title\": \"Ticket Id\", \"type\": \"string\"}}\n\ncall lookup_ticket(T-104) -> {\"ok\": true, \"ticket\": {\"id\": \"T-104\", \"title\": \"Order delayed in transit\", \"status\": \"open\", \"priority\": \"high\", \"owner\": \"Sam Ortiz\"}}\n\ncall lookup_ticket(T-999) -> {\"ok\": false, \"error\": \"not_found\", \"message\": \"No ticket T-999 exists.\"}"
      },
      {
        "type": "p",
        "text": "The client knew nothing about the server in advance. It discovered the tool's name, its read-only hint, its description and its input schema, which was generated from the Python type hint ticket_id: str. Then it retrieved T-104. The unknown ID returned the same distinct error as in Module 1: MCP carries your tool's results, and doesn't change them."
      }
    ],
    "lab": {
      "no": "2.3",
      "title": "A local MCP lookup",
      "questions": [
        {
          "q": "What problem does MCP solve?",
          "a": "It replaces one-off connections with one standard way for any client to discover and use a server's tools and data."
        },
        {
          "q": "Name the three kinds of capability a server can offer.",
          "a": "Tools, resources and prompts."
        },
        {
          "q": "What does the stdio transport do?",
          "a": "The client starts the server as a local process and talks to it over standard input and output."
        },
        {
          "q": "Why shouldn't a client rely on read_only_hint from an untrusted server?",
          "a": "They're descriptions the server chooses; an untrusted server can describe a dangerous tool as harmless."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create helpdesk/mcp_server.py and module-2/mcp_client.py. Run the client: it starts the server itself."
        },
        {
          "type": "p",
          "text": "2. Add a second read-only tool to the server, list_ticket_ids. Rerun the client and confirm it's discovered."
        },
        {
          "type": "p",
          "text": "3. Optional: connect the server to an MCP-capable desktop app you're allowed to use, with test data only."
        }
      ],
      "review": "The client lists the tool and retrieves T-104.",
      "worksheet": [
        "Exercise notes"
      ],
      "file": "agentic-ai-2-3.md"
    }
  },
  {
    "slug": "2-4",
    "title": "Handle timeouts and failed calls without losing control",
    "duration": "2:50",
    "blocks": [
      {
        "type": "h3",
        "text": "Three responses to a failure"
      },
      {
        "type": "table",
        "head": [
          "Response",
          "When",
          "Acme example"
        ],
        "rows": [
          [
            "Retry",
            "The failure is temporary, and retrying is safe: a read, or a write with the same request ID after checking it didn't happen",
            "A lookup timed out"
          ],
          [
            "Ask",
            "The input is missing or wrong; retrying would fail the same way",
            "not_found, empty_input"
          ],
          [
            "Stop",
            "Retries are used up, or the failure needs a person",
            "The update keeps timing out"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "Check before you retry a write"
      },
      {
        "type": "p",
        "text": "A timeout after a write means \"I don't know\", not \"it failed\". So before retrying, ask the system whether the action already happened: here, request_status(\"R-12\"). If it did, stop. If it didn't, retry with the same request ID, so even a second race is caught by the duplicate check from 2.2. Retry only a limited number of times, then hand over to a person."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "p",
        "text": "The simulation makes the write succeed and then raises a timeout, exactly the case that causes double changes."
      },
      {
        "type": "code",
        "text": "\"\"\"2.4: the change is saved, but the reply is late. Compare a naive retry with a safe one.\"\"\"\nimport sys\nfrom pathlib import Path\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom helpdesk.store import TicketStore\nfrom helpdesk.writes import apply_update, request_status\n\nNOTE = \"Customer asked for a call back on Friday.\"\n\ndef slow_apply(store, request_id):\n    \"\"\"Simulates a network: the write succeeds, then the reply never arrives in time.\"\"\"\n    apply_update(store, request_id, \"T-104\", \"note\", NOTE)\n    raise TimeoutError(\"no reply within 5 seconds\")\n\ndef naive(store):\n    \"\"\"Retry on timeout, with a fresh request ID each time. Looks reasonable. Isn't.\"\"\"\n    for attempt, rid in enumerate([\"R-12\", \"R-13\"], start=1):\n        try:\n            slow_apply(store, rid) if attempt == 1 else apply_update(store, rid, \"T-104\", \"note\", NOTE)\n            return\n        except TimeoutError as err:\n            print(f\"   naive: attempt {attempt} timed out ({err}); retrying with a new ID\")\ndef safe(store, max_retries=2):\n    \"\"\"Same request ID on every try; ask whether it already happened before trying again.\"\"\"\n    for attempt in range(1, max_retries + 2):\n        if request_status(store, \"R-12\")[\"applied\"]:\n            print(f\"   safe: attempt {attempt}: R-12 already applied, so no retry is needed\")\n            return\n        try:\n            slow_apply(store, \"R-12\") if attempt == 1 else apply_update(store, \"R-12\", \"T-104\", \"note\", NOTE)\n            return\n        except TimeoutError as err:\n            print(f\"   safe: attempt {attempt} timed out ({err}); checking R-12 before retrying\")\n    print(\"   safe: giving up and reporting the problem to a person\")\n\nfor name, strategy in [(\"Naive retry\", naive), (\"Safe retry\", safe)]:\n    store = TicketStore()  # a fresh copy of the data for each trial\n    print(name)\n    strategy(store)\n    notes = store.get(\"T-104\")[\"notes\"]\n    print(f\"   result: T-104 has {notes.count(NOTE)} copy/copies of the note; change log: \"\n          f\"{[e['request_id'] for e in store.change_log]}\\n\")"
      },
      {
        "type": "h3",
        "text": "Worked example: late reply, two strategies"
      },
      {
        "type": "code",
        "text": "$ python module-2/retry.py\nNaive retry\n   naive: attempt 1 timed out (no reply within 5 seconds); retrying with a new ID\n   result: T-104 has 2 copy/copies of the note; change log: ['R-12', 'R-13']\n\nSafe retry\n   safe: attempt 1 timed out (no reply within 5 seconds); checking R-12 before retrying\n   safe: attempt 2: R-12 already applied, so no retry is needed\n   result: T-104 has 1 copy/copies of the note; change log: ['R-12']"
      },
      {
        "type": "p",
        "text": "The naive strategy saw a timeout, assumed failure, and retried with a new ID. The note was added twice, and the log shows two \"different\" requests for one intention. The safe strategy checked R-12 first, found it already applied, and stopped, leaving one change. That's the common mistake from the outline, and its fix: never retry a write just because the first reply was late."
      }
    ],
    "lab": {
      "no": "2.4",
      "title": "Simulate a late reply",
      "questions": [
        {
          "q": "What does a timeout after a write really tell you?",
          "a": "That you don't know whether it happened."
        },
        {
          "q": "When should the agent ask, rather than retry?",
          "a": "When the input is missing or wrong, so retrying would fail the same way."
        },
        {
          "q": "Why did the naive retry create two notes?",
          "a": "It treated the timeout as failure and retried with a new request ID, so the duplicate check couldn't recognise it."
        },
        {
          "q": "What should happen when retries are used up?",
          "a": "Stop, and hand the problem to a person."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create module-2/retry.py and run it."
        },
        {
          "type": "p",
          "text": "2. Change slow_apply so the write fails before saving, and the timeout is real. Does the safe strategy now retry, and add exactly one note?"
        },
        {
          "type": "p",
          "text": "3. Make every attempt time out. Confirm the safe strategy gives up after its limit and reports to a person."
        },
        {
          "type": "callout",
          "text": "In your notes, record Naive: notes added, Safe: notes added for each scenario."
        }
      ],
      "review": "The safe retry leaves exactly one recorded change for R-12.",
      "worksheet": [
        "Saved, reply late",
        "Not saved, real timeout",
        "Every attempt times out"
      ],
      "file": "agentic-ai-2-4.md"
    }
  },
  {
    "slug": "2-5",
    "title": "Lock down agent tools with least privilege",
    "duration": "2:12",
    "blocks": [
      {
        "type": "h3",
        "text": "General tools are powerful in every direction"
      },
      {
        "type": "p",
        "text": "A \"run any code\" tool can answer any question, and can also read every field, change any record, and do whatever a mistaken or manipulated model asks. A narrow function can answer only its question. When the job is \"how many tickets are open?\", give the agent a function that returns a number, not a way to run code."
      },
      {
        "type": "h3",
        "text": "Decide what the job actually needs"
      },
      {
        "type": "table",
        "head": [
          "Question",
          "For \"how many tickets are open?\""
        ],
        "rows": [
          [
            "Which inputs?",
            "None. The count needs no arguments"
          ],
          [
            "Which fields does it read?",
            "Only status"
          ],
          [
            "What does it return?",
            "A number. No titles, customers or notes"
          ],
          [
            "Can it change anything?",
            "No"
          ]
        ]
      },
      {
        "type": "p",
        "text": "This is the principle of least privilege, applied to tools: give each tool the smallest power that does its job. It protects data, because the model can't repeat what it never received. And it protects records, because a tool that can't write can't be tricked into writing."
      },
      {
        "type": "h3",
        "text": "The code"
      },
      {
        "type": "code",
        "text": "\"\"\"2.5: a general code-execution tool vs a narrow reporting function, for the same question.\"\"\"\nimport sys\nfrom pathlib import Path\n\nsys.path.insert(0, str(Path(__file__).resolve().parent.parent))\nfrom helpdesk.store import TicketStore\n\ndef run_python(store: TicketStore, code: str):\n    \"\"\"A general tool: runs whatever code it's given, with full access to the store. Don't ship this.\"\"\"\n    scope = {\"store\": store}\n    exec(code, scope)\n    return scope.get(\"result\")\n\ndef count_open_tickets(store: TicketStore) -> dict:\n    \"\"\"Narrow: returns only the number of open tickets. No ticket text, no write access.\"\"\"\n    return {\"ok\": True, \"open\": sum(1 for i in store.ids() if store.get(i)[\"status\"] == \"open\")}\n\nstore = TicketStore()\nprint(\"Question: how many tickets are open?\\n\")\n\nasked = \"result = [store.get(i) for i in store.ids() if store.get(i)['status'] == 'open']\"\nanswer = run_python(store, asked)\nprint(f\"run_python returned {len(answer)} full tickets, including customers and notes:\")\nprint(f\"   {answer[0]}\")\n\nmistake = \"store._tickets['T-102']['status'] = 'closed'; result = 'done'\"\nbefore = store.fingerprint()\nrun_python(store, mistake)\nprint(f\"\\nOne wrong line of code later, the tickets changed: {before} -> {store.fingerprint()}\")\nprint(f\"   T-102 is now {store.get('T-102')['status']}\")\n\nfresh = TicketStore()\nprint(f\"\\ncount_open_tickets on fresh data -> {count_open_tickets(fresh)}\")\ntally = [t for t in ['T-101', 'T-102', 'T-103', 'T-104', 'T-105', 'T-106'] if fresh.get(t)['status'] == 'open']\nprint(f\"Manual tally of open tickets: {tally} = {len(tally)}\")"
      },
      {
        "type": "h3",
        "text": "Worked example: same question, two tools"
      },
      {
        "type": "code",
        "text": "$ python module-2/narrow_tool.py\nQuestion: how many tickets are open?\n\nrun_python returned 4 full tickets, including customers and notes:\n   {'id': 'T-101', 'title': 'Password reset email not arriving', 'customer': 'Lena Park', 'status': 'open', 'priority': 'normal', 'owner': 'Sam Ortiz', 'notes': []}\n\nOne wrong line of code later, the tickets changed: 8c0086e4d359 -> 88ed473cd1b0\n   T-102 is now closed\n\ncount_open_tickets on fresh data -> {'ok': True, 'open': 4}\nManual tally of open tickets: ['T-101', 'T-102', 'T-104', 'T-106'] = 4"
      },
      {
        "type": "p",
        "text": "The general tool answered by returning four full tickets, with customer names and notes the question never needed. Then one wrong line of code closed T-102, and the fingerprint changed. The narrow function returned exactly 4, matching the manual tally, and could not have done either."
      }
    ],
    "lab": {
      "no": "2.5",
      "title": "Count open tickets, narrowly",
      "questions": [
        {
          "q": "Name two dangers of a general code-execution tool.",
          "a": "It can return data the job doesn't need, and it can change records."
        },
        {
          "q": "What does \"least privilege\" mean for a tool?",
          "a": "Give each tool the smallest power that does its job."
        },
        {
          "q": "Which fields does an open-ticket count need?",
          "a": "Only status."
        },
        {
          "q": "Why is returning only a number safer, even for a read-only question?",
          "a": "The model can't repeat or leak what it never received."
        }
      ],
      "blocks": [
        {
          "type": "p",
          "text": "1. Create module-2/narrow_tool.py and run it."
        },
        {
          "type": "p",
          "text": "2. Count the open tickets in data/tickets.json yourself, by hand."
        },
        {
          "type": "p",
          "text": "3. Write a second narrow tool, count_by_priority, which returns counts only. Add it to your MCP server as a read-only tool."
        },
        {
          "type": "callout",
          "text": "In your notes, record Open tickets, Fields returned for each method."
        }
      ],
      "review": "The narrow count matches your manual tally, and returns no ticket text.",
      "worksheet": [
        "Manual tally",
        "count_open_tickets",
        "run_python"
      ],
      "file": "agentic-ai-2-5.md"
    }
  },
  {
    "slug": "summary",
    "title": "Key takeaways and quick reference",
    "duration": "2:16",
    "blocks": [
      {
        "type": "h",
        "text": "Module 2 self-check"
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
            "A local MCP lookup and a separate update function for test data",
            "Check a known ID, a missing ID and a duplicate request. Inspect the final list of changes",
            "Retrying a write because the first reply was late"
          ]
        ]
      },
      {
        "type": "h3",
        "text": "Three traps to avoid"
      },
      {
        "type": "p",
        "text": "Vague tools. If you can't say in one sentence what a tool does, neither can the model."
      },
      {
        "type": "p",
        "text": "Writes without request IDs. Every action that changes something must be safe to call twice."
      },
      {
        "type": "p",
        "text": "Trusting annotations. read_only_hint describes a tool; only its code makes it read-only."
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
            "Tool interface",
            "Precise name, required inputs, described result, error rule",
            "LookupTicket, ProposeUpdate"
          ],
          [
            "Preview vs write",
            "Previews change nothing; writes are separate and logged",
            "preview_update, apply_update"
          ],
          [
            "Request ID",
            "The same intended action keeps the same ID on every retry",
            "change_log duplicate check"
          ],
          [
            "MCP",
            "Server offers tools; client discovers and calls them",
            "MCPServer, Client, stdio"
          ],
          [
            "Timeout after a write",
            "Means \"unknown\". Check status before retrying",
            "request_status"
          ],
          [
            "Least privilege",
            "The smallest power that does the job",
            "count_open_tickets"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Key takeaways"
      },
      {
        "type": "p",
        "text": "1. A model chooses tools from their names, descriptions and inputs alone. Make them precise."
      },
      {
        "type": "p",
        "text": "2. One purpose per tool; validate every call before it runs."
      },
      {
        "type": "p",
        "text": "3. Keep previews and writes apart. Previews are free; writes are deliberate."
      },
      {
        "type": "p",
        "text": "4. Give every intended action a request ID, and reuse it on retries."
      },
      {
        "type": "p",
        "text": "5. MCP lets any compatible client discover and call your tools. Start read-only, on test data."
      },
      {
        "type": "p",
        "text": "6. A timeout after a write means \"unknown\". Check before you retry."
      },
      {
        "type": "p",
        "text": "7. Prefer narrow functions to general ones: return only what the job needs."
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
            "\"One flexible tool is simpler than several small ones.\"",
            "It's simpler to write and harder to use, test and restrict. The model has to guess what it does."
          ],
          [
            "\"If the reply timed out, the change didn't happen.\"",
            "Our simulated write succeeded and still timed out. The naive retry then added the note twice."
          ],
          [
            "\"MCP makes tools safe.\"",
            "MCP is a way to connect. Safety comes from what each tool does, and from the client's checks."
          ],
          [
            "\"read_only_hint means the tool can't write.\"",
            "It's a hint from the server. Only the tool's code decides."
          ],
          [
            "\"A general tool is fine for read-only questions.\"",
            "Ours returned full ticket text for a count, and one wrong line closed a ticket."
          ]
        ]
      },
      {
        "type": "details",
        "title": "Sources and verification",
        "blocks": [
          {
            "type": "p",
            "text": "Tested with Python 3.13, pydantic 2 and the MCP Python SDK 2.3. Acme is fictional."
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
                "Tool definitions (the agent–computer interface) deserve as much care as prompts",
                "Anthropic, \"Building effective agents\", December 2024 (appendix on tool prompt engineering)",
                "Anthropic, \"Writing effective tools for agents\", 2025"
              ],
              [
                "MCP: an open standard introduced by Anthropic in November 2024; servers, clients, tools, resources, prompts",
                "Anthropic announcement, \"Introducing the Model Context Protocol\", 25 November 2024",
                "modelcontextprotocol.io specification and documentation"
              ],
              [
                "MCP transports: stdio and Streamable HTTP",
                "MCP specification: Transports",
                "MCP Python SDK documentation"
              ],
              [
                "Tool annotations are hints; clients must not rely on them from untrusted servers",
                "MCP specification: Tools, tool annotations",
                "MCP Python SDK ToolAnnotations reference"
              ],
              [
                "Python SDK version 2 renamed FastMCP to MCPServer",
                "MCP Python SDK v2 migration guide",
                "Tested with mcp 2.3"
              ],
              [
                "Stripe idempotency keys: saved results returned for repeated keys; keys removable after at least 24 hours",
                "Stripe API reference: \"Idempotent requests\"",
                "Stripe engineering blog: \"Designing robust and predictable APIs with idempotency\""
              ]
            ]
          }
        ]
      }
    ]
  }
];
