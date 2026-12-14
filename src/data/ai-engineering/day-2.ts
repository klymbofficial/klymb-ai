/**
 * Day 2 of "AI Engineering for Beginners": calling an AI model from Python
 * (user, 13 Dec: Python, Google Gemini's free API key, run it and paste the
 * output). Its own video plays in Hinglish or English (user, 14 Dec).
 *
 * The checker reads files only, it never runs code. So the script is checked
 * for its shape (the library, a role, the call, the key from the
 * environment, a print), and output.md proves it ran: two runs' output,
 * pasted in. Neither file may hold an API key.
 *
 * `course` is written out, not imported from ./course, which imports this
 * file: tests/ai-eng-day2-rules.test.ts checks the two agree.
 */
import type { AiEngDay } from "@/data/ai-engineering/course";

const SCRIPT_TEMPLATE = `"""Day 2: call an AI model from Python.

Run it:  python day-02/call_llm.py
Needs:   pip install google-genai
         your key in GEMINI_API_KEY (never in this file)
"""
import os

from google import genai
from google.genai import types

# The client reads your key from the GEMINI_API_KEY environment variable.
client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])

# 1. The role: who the model should be, like Day 1's role prompt.
ROLE = "You are a friendly support lead. Answer in under 80 words, in plain English."

# 2. The prompt: what you want. Change it to a task from your own work.
PROMPT = "A customer says our app logged them out three times today. Write a short reply."

response = client.models.generate_content(
    model="gemini-flash-latest",
    contents=PROMPT,
    config=types.GenerateContentConfig(system_instruction=ROLE),
)

print("Prompt:", PROMPT)
print()
print("Answer:", response.text)
`;

const OUTPUT_TEMPLATE = `# Day 2: Calling an AI model from code

## Run 1

Role and prompt I used: (one line)

### Output

(Paste everything your script printed.)

## Run 2

Role and prompt I used: (change the ROLE or the PROMPT, run it again, and write the new one here)

### Output

(Paste everything your script printed.)

## What I learned

(Two or three sentences. How is calling a model from code different from a chat app? What changed in run 2?)
`;

/** A Gemini key (AIza…) or an OpenAI-style key (sk-…) anywhere in the file. Flags "": ^ is the file's start only. */
const NO_KEY = { label: "No API key in the file", pattern: "^(?![\\s\\S]*(?:AIza[0-9A-Za-z_\\-]{30}|sk-[A-Za-z0-9_\\-]{20}))", flags: "" };

export const DAY_2: AiEngDay = {
  day: 2,
  title: "Calling an AI model from code",
  minutes: 30,
  video: { src: "/api/video/ai-eng-day-2.mp4", lang: "Hinglish", other: [{ lang: "English", src: "/api/video/ai-eng-day-2-en.mp4" }] },
  keyIdeas: [
    "An API lets your code talk to the model, no chat window.",
    "Your key is a password. Keep it out of your files.",
    "The role goes in system_instruction, the task in contents.",
    "Same prompt, same model: code makes it repeatable.",
  ],
  tryTitle: "Run your first AI script",
  trySub: "On your computer, with Python 3.9 or newer.",
  tryIt: [
    {
      name: "Get a free key",
      hint: "From Google AI Studio. No card needed.",
      example:
        "1. Open aistudio.google.com/apikey\n2. Sign in with Google\n3. Click Create API key and copy it\n\nThen, in your terminal:\n\nMac or Linux:\nexport GEMINI_API_KEY=\"paste-your-key\"\n\nWindows (PowerShell):\n$env:GEMINI_API_KEY=\"paste-your-key\"",
    },
    {
      name: "Install and run",
      hint: "One package, one command.",
      example: "pip install google-genai\npython day-02/call_llm.py",
    },
    {
      name: "Change the role",
      hint: "Edit ROLE or PROMPT, run it again, compare.",
      example: "ROLE = \"You are a strict editor. Reply in three bullet points.\"\nPROMPT = \"Review this sentence: our app is very fast and very good.\"",
    },
  ],
  quickSteps: [
    "Add day-02/call_llm.py and day-02/output.md to your repository.",
    "Paste what your script printed into output.md.",
    "Commit. We check it in seconds.",
  ],
  intro:
    "Yesterday you wrote prompts in a chat app. Today your own Python script sends a prompt to a model and prints the answer. You need Python 3.9 or newer and a free Google account for the key.",
  sections: [
    {
      heading: "What an API is",
      body: [
        "A chat app is a window on a model. An API is a door for programs: your code sends text over the internet and gets the model's answer back.",
        "That is how AI gets into real products. A support tool drafts replies, a report tool writes summaries, a form sorts tickets. Each one is a few lines of code calling a model.",
      ],
    },
    {
      heading: "Your key is a password",
      body: [
        "The API knows who is calling from your API key. Anyone with your key can use it as you.",
        "So the key never goes in your code or on GitHub. Put it in an environment variable, GEMINI_API_KEY, and let the script read it from there with os.environ.",
        "If a key ever lands in a file you pushed, delete that key in AI Studio and make a new one. Deleting the line is not enough: old commits keep it.",
      ],
    },
    {
      heading: "Reading the script",
      body: [
        "genai.Client is your connection. It reads the key from the environment.",
        "ROLE is the system instruction: who the model should be and the rules it follows, like Day 1's role prompt. PROMPT is the task.",
        "generate_content sends both to a model. gemini-flash-latest is a fast model on the free tier.",
        "response.text is the answer. print shows it in your terminal.",
      ],
    },
    {
      heading: "Why code, not chat",
      body: [
        "In a chat app you type each prompt by hand. In code you can run the same prompt on a hundred tickets, change one word and compare, or plug the answer into another tool.",
        "The answer can still vary a little between runs. Later days show how to get steady, structured answers.",
      ],
    },
    {
      heading: "When it doesn't work",
      body: [
        "KeyError: 'GEMINI_API_KEY': the key isn't set in this terminal. Run the export line again, in the same window you run the script from.",
        "No module named 'google': run pip install google-genai. If you have several Pythons, try python -m pip install google-genai.",
        "An error with 429 or quota: you made many calls quickly. Wait a minute and run it again.",
        "An error with 404 and the model name: copy the model line from the starter file exactly.",
      ],
    },
  ],
  task: {
    summary:
      "Run a Python script that sends a role and a prompt to Gemini and prints the answer. Run it twice with different wording, then push the script and its output to day-02/ in your repository.",
    steps: [
      "Check Python: open a terminal and run python --version (or python3 --version). If it's missing or older than 3.9, install it from python.org.",
      "Get a free key at aistudio.google.com/apikey and set it in your terminal: export GEMINI_API_KEY=\"your-key\" on Mac or Linux, $env:GEMINI_API_KEY=\"your-key\" in Windows PowerShell.",
      "Make a folder called day-02 on your computer and save the starter script inside it as call_llm.py.",
      "In the terminal, from the folder that holds day-02, run pip install google-genai, then python day-02/call_llm.py. You should see Prompt: and Answer: lines.",
      "Change ROLE or PROMPT, ideally to a task from your own work, and run it again.",
      "On GitHub, open your Day 1 repository. Click Add file, then Create new file, name it day-02/call_llm.py, paste your script and commit.",
      "Do the same for day-02/output.md: paste the output starter, replace every bracketed line with your two runs and what you learned, and commit.",
      "Command-line option, if you use git: put day-02 in your cloned repository, then git add day-02, git commit -m \"Day 2\", git push.",
      "Never paste your key into either file. If you did, delete the key in AI Studio and make a new one.",
      "Come back here and run the check. If something is missing, the check says what.",
    ],
    templates: [
      { path: "day-02/call_llm.py", text: SCRIPT_TEMPLATE },
      { path: "day-02/output.md", text: OUTPUT_TEMPLATE },
    ],
  },
  rules: {
    course: "ai-engineering-beginners",
    day: 2,
    files: [
      {
        path: "day-02/call_llm.py",
        description: "Your script",
        minChars: 300,
        contains: [
          { label: "Uses Google's genai library", pattern: "^[ \\t]*(?:from[ \\t]+google[ \\t]+import[ \\t]+genai|from[ \\t]+google\\.genai\\b|import[ \\t]+google\\.genai\\b|import[ \\t]+google\\.generativeai\\b)" },
          { label: "Gives the model a role (system_instruction)", pattern: "\\bsystem_instruction[ \\t]*=" },
          { label: "Sends the prompt (generate_content)", pattern: "\\.generate_content[ \\t]*\\(" },
          { label: "Reads the key from the environment", pattern: "\\bos\\.(?:environ|getenv)\\b|\\bgenai\\.Client\\([ \\t]*\\)" },
          { label: "Prints the answer", pattern: "\\bprint[ \\t]*\\([^\\n]*\\.text\\b" },
          NO_KEY,
        ],
      },
      {
        path: "day-02/output.md",
        description: "Your output",
        minChars: 250,
        contains: [
          /* As on Day 1: real text under the heading, so an unfilled "(Paste…)" line fails. */
          {
            label: "Two runs, output pasted in",
            pattern: "^#{2,4}[ \\t]*(?:\\*\\*|__)?(?:output|answer)\\b[^\\n]*\\n(?:[ \\t]*\\n)*[ \\t]*[^\\s(#<\\[]",
            minCount: 2,
          },
          {
            label: "What I learned, in your own words",
            pattern: "^#{2,4}[^\\n]*(?:what[ \\t]+i[ \\t]+learn|learnings|reflection|takeaways?)[^\\n]*\\n(?:[ \\t]*\\n)*[ \\t]*[^\\s(#<\\[]",
          },
          NO_KEY,
        ],
      },
    ],
  },
};
