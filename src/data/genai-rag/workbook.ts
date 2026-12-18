// Module 1 learner workbook. Each self-check is paired with its answer from page 24.
export const checks = {
  "1.1": [
    {
      q: "Roughly how many tokens is a 600-word English email, using Google's rule of thumb?",
      a: "About 750 to 1,000 tokens (100 tokens is roughly 60–80 words).",
    },
    {
      q: "Why might the same message cost more in Hindi than in English?",
      a: "Many non-Latin scripts are split into far more tokens for the same meaning, and you pay per token.",
    },
    {
      q: "You are extracting invoice totals. Low or high temperature? Why?",
      a: "Low (0 to 0.3). You want the most likely, repeatable answer, not variety.",
    },
    {
      q: "A model states a wrong delivery date with total confidence. Explain, in one sentence, how that happens.",
      a: "The model writes the most likely continuation of the text; nothing in that process checks whether it is true.",
    },
  ],
  "1.2": [
    {
      q: "Where should your API key live, and how does your script get it?",
      a: "In an environment variable, set from a .env file that is listed in .gitignore. python-dotenv loads it, and the library reads GEMINI_API_KEY.",
    },
    {
      q: "You pushed a key to GitHub, then deleted the commit an hour later. Are you safe? What do you do?",
      a: "No. Revoke the key in AI Studio and create a new one. It stays in Git history and may already have been copied.",
    },
    {
      q: "What is the system instruction for, and how is it different from a user message?",
      a: "It sets standing rules for the whole conversation (role, tone, format). A user message is one request within it.",
    },
    {
      q: "Your chat app sends the full history on every turn. What happens to the cost of each call as the chat gets longer?",
      a: "It rises with every turn, because the whole history is sent, and billed, each time.",
    },
  ],
  "1.3": [
    {
      q: "When would you add few-shot examples instead of more instructions?",
      a: "When you need an exact format, or the model's judgement differs from yours in a way that's hard to explain in words.",
    },
    {
      q: "Give two reasons to wrap the data in delimiters.",
      a: "They show the model exactly where the data starts and stops, and they help stop text in the data being read as instructions.",
    },
    {
      q: "You changed three things in a prompt and the answer improved. What's the problem?",
      a: "You don't know which change caused the improvement, so you can't learn from it or keep only what helps.",
    },
    {
      q: "Why did version 4 above change the priority from P1 to P2?",
      a: "The examples taught Brightline's rule that P1 is only for safety or payment problems; a damaged item with a deadline is P2.",
    },
  ],
  "1.4": [
    {
      q: "Your schema guarantees dates is a list of strings. Why can a date still be wrong?",
      a: "The schema checks shape, not truth. \"2026-03-17\" is valid even if the email meant 16 March.",
    },
    {
      q: "What does the retry add to the prompt, and why does that help?",
      a: "The validation error. It tells the model exactly what to fix, so the next try is more likely to pass.",
    },
    {
      q: "Email E05 has no dates or amounts. What should the output be, and what would a bad output look like?",
      a: "Empty lists for dates and amounts, and Sarah O'Connor in names. A bad output would invent a date or amount.",
    },
    {
      q: "Why use temperature 0 for extraction?",
      a: "You want the single most likely reading every time, so results are consistent and repeatable.",
    },
  ],
  "1.5": [
    {
      q: "Why is a hallucination most likely when you ask about your company's own documents?",
      a: "The model never saw those documents in training, so it fills the gap with what such an answer usually looks like.",
    },
    {
      q: "What is the difference between direct and indirect prompt injection?",
      a: "Direct: the user types the attack. Indirect: the attack is hidden in content the system reads, such as a document or web page.",
    },
    {
      q: "In the Air Canada case, what argument did the airline make about the chatbot, and what did the tribunal decide?",
      a: "It argued the chatbot was responsible for its own actions. The tribunal ruled the airline was responsible for all information on its website, chatbot included.",
    },
    {
      q: "Why should confidential data never go into a free AI tool?",
      a: "Free tools may use what you send to improve their products, and people may review it. Confidential data could leave your control.",
    },
  ],
};

export const callModel = String.raw`"""Day 2: send one question to Gemini and print the answer and its cost in tokens."""
import os
import sys

from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()  # copies the values in .env into the environment
if not os.environ.get("GEMINI_API_KEY"):
    sys.exit("GEMINI_API_KEY is not set. Add it to your .env file (see 'Before Day 1').")
client = genai.Client()  # reads GEMINI_API_KEY from the environment by itself
MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
SYSTEM = "You answer questions for Brightline's support team. Be accurate and brief: at most three sentences."

def ask(question: str, temperature: float = 0.2) -> str:
    response = client.models.generate_content(
        model=MODEL,
        contents=question,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM,
            temperature=temperature,
        ),
    )
    usage = response.usage_metadata
    print(f"[tokens] input={usage.prompt_token_count} "
          f"output={usage.candidates_token_count} "
          f"thinking={usage.thoughts_token_count or 0}")
    return response.text

if __name__ == "__main__":
    question = " ".join(sys.argv[1:]) or "What is a context window? One sentence."
    print(ask(question))`;

export const schema = String.raw`from datetime import date
from pydantic import BaseModel, Field, field_validator

class Amount(BaseModel):
    value: float = Field(description="The number only, e.g. 1250000 or 89.5")
    currency: str = Field(description="ISO 4217 code such as GBP, USD, EUR, INR or JPY")

class EmailFacts(BaseModel):
    names: list[str] = Field(description="Full names of people, as written. Not companies.")
    dates: list[str] = Field(description="Every date in the body, as YYYY-MM-DD")
    amounts: list[Amount] = Field(description="Every sum of money in the body")
    @field_validator("dates")
    @classmethod
    def dates_are_iso(cls, values: list[str]) -> list[str]:
        for value in values:
            date.fromisoformat(value)  # raises an error for "15/04/2026" or "next Monday"
        return values`;

export const extraction = String.raw`import json
import os
from pathlib import Path
from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import ValidationError

load_dotenv()
client = genai.Client()
MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
HERE = Path(__file__).parent

PROMPT = """Extract facts from the email between the <email> tags.
Rules:
- names: every person named, including whoever signs the email. Not companies.
- dates: every date in the email body (not the Sent line), as YYYY-MM-DD.
  Use the Sent date to work out words like "tomorrow" or "next Monday".
- amounts: money only, as a number plus an ISO currency code.
- If something is not in the email, return an empty list. Never guess.
<email>
{email}
</email>"""

def extract(text: str, max_tries: int = 3) -> tuple[EmailFacts, int]:
    prompt = PROMPT.format(email=text)
    for attempt in range(1, max_tries + 1):
        response = client.models.generate_content(
            model=MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0,
                response_mime_type="application/json",
                response_schema=EmailFacts,
            ),
        )
        try:
            return EmailFacts.model_validate_json(response.text), attempt
        except ValidationError as err:
            problem = err.errors()[0]["msg"]
            print(f"  attempt {attempt} invalid: {problem}")
            prompt += f"\n\nYour last answer was invalid ({problem}). Return corrected JSON only."
    raise RuntimeError(f"No valid answer after {max_tries} tries")

if __name__ == "__main__":
    results = []
    for path in sorted((HERE / "emails").glob("*.txt")):
        facts, tries = extract(path.read_text(encoding="utf-8"))
        print(f"{path.stem}: ok after {tries} try/tries")
        results.append({"email": path.stem, "tries": tries, **facts.model_dump()})
    (HERE / "results.json").write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote {len(results)} results")`;

export const policy = String.raw`BRIGHTLINE RETURNS POLICY · Version 3.2 · Effective 1 January 2026 · Owner: Customer Care
1. Most items can be returned within 30 days of delivery. Brightline Plus members get 45 days.
2. Opened software, gift cards and personalised items cannot be returned.
3. Opened drones can be returned, with a 15% restocking fee.
4. Faulty items can be returned for a full refund within 12 months of delivery.
5. Refunds go back to the original payment method within 7 working days of the return arriving.
6. Return postage is free for faulty items and for Plus members; otherwise it costs £4.95.
7. Brightline price-matches only Volta Electronics and HomeHub, within 14 days of purchase.
8. Exchanges are allowed once per order.
9. Items bought in the January sale must be returned by 28 February 2026.
10. Returns are accepted at Brightline Collect points or by courier; not in partner stores.`;

export const emails = [
  "E01 · Sent: 2026-03-02 · From: Priya Nair\nHi, I ordered the Aero 5 headphones on 24 February 2026 for £149.99 and the band arrived cracked. Please refund me to the original card. Thanks, Priya Nair",
  "E02 · Sent: 2026-03-03 · From: Tom Becker\nHello Brightline, can your courier collect the faulty router tomorrow? Daniel Ortiz from our front desk will hand it over. Regards, Tom Becker",
  "E03 · Sent: 2026-03-05 · From: Mei Chen, Accounts, Northgate Components\nInvoice NC-2291 for $2,450.00 is due on 31 March 2026. A late fee of $75 applies after that date. Kind regards, Mei Chen",
  "E04 · Sent: 2026-03-06 · From: Arjun Mehta, Bengaluru office\nConfirming the bulk order of 40 laptops for our new office. The total is ₹12,50,000, and we need delivery by 15/04/2026. Arjun Mehta",
  "E05 · Sent: 2026-03-09 · From: Sarah O'Connor\nQuick question before I order anything: do you price-match other shops? Sarah O'Connor",
  "E06 · Sent: 2026-03-10 · From: Lukas Weber\nI was charged twice for one order: €89.50 on 7 March 2026 and again €89.50 on 8 March 2026. Please refund the duplicate. Lukas Weber",
  "E07 · Sent: 2026-03-11 · From: James Carter, Brightline US office, Austin, Texas\nTeam, the vendor review has moved to 04/03/2026 (US date format). Budget for the session stays at $1,200. – James Carter",
  "E08 · Sent: 2026-03-12 · From: Aisha Bello\nMy colleague Kemi Adeyemi placed the order, but it was paid on my card. Please refund two hundred pounds to me, not to her. Aisha Bello",
  "E09 · Sent: 2026-03-13 · From: Hiroshi Tanaka\nThe smart speaker I paid ¥18,000 for was promised for next Monday. Can you confirm it's still on track? Hiroshi Tanaka",
  "E10 · Sent: 2026-03-16 · From: Laura Smith, Brightline Customer Care\nDear Omar Haddad, your refund of $39.99 was issued on 13 March 2026. Please allow 5–10 working days for it to reach your account. Best wishes, Laura Smith",
];

export const policyQuestions = [
  "How many days do I have to return headphones?",
  "Can I return an opened copy of a video game?",
  "Is there a fee to return an opened drone?",
  "How long do I have to return a faulty laptop?",
  "How quickly will my refund arrive?",
  "Do I pay for return postage?",
  "Will you match Amazon's price?",
  "Can I exchange an item twice?",
  "When is the deadline for January sale returns?",
  "Can I return an item at a partner store?",
];
