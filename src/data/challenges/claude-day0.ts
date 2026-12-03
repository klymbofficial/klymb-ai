import type { CurriculumDay } from "@/types/curriculum";

/**
 * Day 0 of the Claude AI Engineer Bootcamp: set up once (Python, VS Code, the
 * starter kit), from the Student Handbook's "Start here" and "Day 0". It sits
 * apart from the 30 days in claude.json because it opens on enrolment, before
 * the course does, and has nothing to submit: `python check.py day0` is the check.
 */
export const CLAUDE_DAY0: CurriculumDay = {
  day: 0,
  week: 0,
  kind: "build",
  title: "Welcome & Setup",
  mission: "Install everything once, so every other day starts with code. About 20 minutes, and free: no payment needed.",
  points: 0,
  estimateMinutes: 20,
  tags: ["Setup", "python", "vs-code", "starter-kit"],
  objectives: [
    "Install Python 3.11+ and VS Code",
    "Set up the Klymb starter kit in a virtual environment",
    "Pass python check.py day0",
  ],
  concepts: [
    "What you'll build: over 10 days, 45 minutes a day, the Acme Helpdesk Bot, a support assistant for a fictional health-insurance company. It answers from company policies, reads documents, looks up claims, opens tickets with your approval, and runs in a web page.",
    "What you need: a laptop (Windows 10+ or macOS 13+) with internet, and basic Python: variables, functions, lists, dictionaries and if/for. No AI experience needed.",
    "Free practice mode: with no API key, your code uses Klymb's offline simulator. It works exactly like Claude, but its answers are pre-written for the course data. Every program prints a line starting [Practice mode.",
    "Live mode: add a Claude API key and the same code uses real Claude. We recommend switching before Day 8; Days 8–10 typically cost a few dollars of API credit.",
    "How each day works: Learn (8 min), Build it with me (12 min), Your task (20 min), Check (5 min) with python check.py dayN and 3 quiz questions.",
    "Three rules: run every command from the course folder (the one with check.py); activate .venv each time you open the project; your API key lives only in .env, never in code, screenshots or chat.",
  ],
  steps: [
    "Watch the <strong>welcome &amp; setup</strong> video above, then download the <strong>starter kit</strong> (<code>klymb-claude-starter.zip</code>) from the Downloads card.",
    "Install <strong>Python 3.11 or newer</strong> from python.org/downloads. <strong>Windows:</strong> on the first installer screen, tick <em>Add python.exe to PATH</em>, then click <em>Install Now</em>.",
    "Install <strong>VS Code</strong> from code.visualstudio.com, then open the Extensions icon (four small squares), search <em>Python</em> and install the one by Microsoft.",
    "Unzip the starter kit somewhere easy (for example <code>Documents</code>). In VS Code, <em>File &gt; Open Folder</em>, pick <code>klymb-claude-starter</code>, and click <em>Yes, I trust the authors</em>.",
    "Open a terminal (<em>Terminal &gt; New Terminal</em>) and run, one line at a time. Mac: <code>python3 -m venv .venv</code> · <code>source .venv/bin/activate</code> · <code>pip install -r requirements.txt</code>. Windows: <code>python -m venv .venv</code> · <code>.venv\\Scripts\\activate</code> · <code>pip install -r requirements.txt</code>.",
    "Check the terminal line now starts with <code>(.venv)</code>. The <code>pip install</code> line takes 1–3 minutes: wait for <code>Successfully installed</code>.",
    "Run <code>python check.py day0</code>. You're ready when every line says PASS, the last line says <code>day0: 6/6 checks passed</code>, and you see <strong>Mode: PRACTICE</strong>.",
    "<strong>Optional, before Day 8:</strong> switch to real Claude (Live mode) with an API key from the Claude Console. The full steps are in the guide below.",
  ],
  deliverable: "Run `python check.py day0` until it says `day0: 6/6 checks passed`. Nothing to submit today.",
  reviewerChecks: "Every line of `python check.py day0` says PASS.",
  resources: [
    { kind: "use", label: "python.org · downloads", url: "https://www.python.org/downloads/" },
    { kind: "use", label: "code.visualstudio.com", url: "https://code.visualstudio.com/" },
    { kind: "use", label: "Claude Console (API keys, for Live mode)", url: "https://platform.claude.com/" },
    { kind: "read", label: "Claude docs · Get started", url: "https://platform.claude.com/docs/en/get-started" },
  ],
  quiz: [],
  video: "/api/claude-video/day-00-setup.mp4",
  tool: { name: "Python + VS Code", description: "Python 3.11 or newer, and VS Code with the Python extension", url: "https://code.visualstudio.com/docs/python/python-tutorial" },
  brief: [
    "**Goal:** Install everything once, so every other day starts with code. About 20 minutes, and free.",
    "# Step 1: install Python and VS Code",
    "1. Go to python.org/downloads, download **Python 3.11 or newer** and run the installer. **Windows:** on the first installer screen, tick **Add python.exe to PATH** first, then click **Install Now**.\n2. Go to code.visualstudio.com, download **VS Code** and install it.\n3. Open VS Code. Click the **Extensions** icon in the left bar (four small squares), search for **Python** and install the one by **Microsoft**.",
    "# Step 2: set up the starter kit",
    "1. Download `klymb-claude-starter.zip` from the **Downloads** card on this page.\n2. Unzip it: right-click and choose **Extract All** (Windows), or double-click it (Mac). Keep the folder somewhere easy to find, for example in `Documents`.\n3. In VS Code, click **File > Open Folder**, pick the `klymb-claude-starter` folder and open it. If VS Code asks whether you trust the authors, click **Yes, I trust the authors**.\n4. Open a terminal: **Terminal > New Terminal**. It opens at the bottom of VS Code, already inside the course folder.\n5. Type these 3 lines, one at a time. Press Enter after each and wait for it to finish:",
    "```\n# Windows\npython -m venv .venv\n.venv\\Scripts\\activate\npip install -r requirements.txt\n\n# Mac\npython3 -m venv .venv\nsource .venv/bin/activate\npip install -r requirements.txt\n```",
    "6. Look at the start of the terminal line. It now shows `(.venv)`: your virtual environment is on. Once `.venv` is active, the command is `python` on both Windows and Mac.",
    "**Windows says \"running scripts is disabled\"?** Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, type `Y`, press Enter, then run `.venv\\Scripts\\activate` again.\n\n**The `pip install` line takes 1–3 minutes.** Wait until the last line starts with `Successfully installed`.",
    "# Step 3: run the check",
    "1. In the same terminal, run `python check.py day0`.\n2. You're ready when every line says PASS and the last line says `day0: 6/6 checks passed`. You'll also see **Mode: PRACTICE**: that's expected, you're using the free simulator.\n3. If a line says FAIL, read the hint under it (the line starting `->`). If it says a library is missing, run `pip install -r requirements.txt` again, then the check again.",
    "**Every time you come back to the course:** open the folder in VS Code, open a terminal and activate `.venv` again (`.venv\\Scripts\\activate` on Windows, `source .venv/bin/activate` on Mac).",
    "# Optional: switch to real Claude (Live mode)",
    "Do this any time. We recommend it before Day 8.\n\n1. Go to platform.claude.com and create an account. This is the Claude Console, for developers: separate from the Claude chat app.\n2. Open **Billing** and add credit. $10 is plenty for this course; Days 8–10 typically use a few dollars.\n3. Open **Limits** and set a monthly spend limit (for example $15), so a bug can never run up a big bill.\n4. Open **API keys**, click **Create key**, name it `klymb-course` and copy it. It starts with `sk-ant-`. You only see the full key once.\n5. Make your `.env` file: copy `.env.example`, rename the copy to `.env`, open it, paste your key straight after `ANTHROPIC_API_KEY=` (no spaces, no quotes) and save.\n6. Run `python check.py day0` again. It should now say **Mode: LIVE**.",
    "**Your key is a password.** Anyone who has it can spend your credit. Never paste it into code, screenshots or chat. To go back to practice mode, delete the key from `.env`.",
    "# Common problems",
    "- **`python` is not recognised (Windows):** reinstall Python and tick **Add python.exe to PATH**. Close and reopen VS Code.\n- **`python` not found (Mac):** before `.venv` is active, use `python3`. After activating, `python` works.\n- **`ModuleNotFoundError: No module named 'anthropic'` (or `common`):** your `.venv` isn't active, or you're not in the course folder.\n- **I added my key but still see [Practice mode:** the file must be named exactly `.env` (not `.env.txt`), be in the course folder, and have the key straight after `ANTHROPIC_API_KEY=`.\n- **401 or authentication_error:** the key in `.env` is wrong: check for spaces, quotes or a missing part.",
  ].join("\n\n"),
};

/** Day 0's downloads: served from private R2 by /api/claude-kit, to anyone who may open Day 0. */
export const CLAUDE_DAY0_DOWNLOADS = [
  { label: "Klymb starter kit", file: "klymb-claude-starter.zip", note: "Your task files, all the sample data and the check.py self-check · ZIP, 167 KB", primary: true },
  { label: "Acme Policy Handbook", file: "Acme_Policy_Handbook.pdf", note: "The 8 fictional policies your bot answers from (also inside the kit) · PDF, 9 KB", primary: false },
] as const;
