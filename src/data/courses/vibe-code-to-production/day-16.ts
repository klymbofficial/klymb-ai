import type { CourseModule } from "../types";
import { h2, p, ul, ol, note, tip, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 16 of Vibe Code to Production. From the student handbook. */
export const day16: CourseModule = {
  slug: "day-16",
  number: 16,
  title: "AI that doesn't bankrupt you",
  summary: "Put a hard limit on AI spending and keep the chatbot working when the AI company is down.",
  minutes: 60,
  blocks: [
    clip("day-16", "Day 16 video: AI cost control", 6),

    h2("goal", "Goal"),
    p("Put a hard limit on AI spending and keep the chatbot working when the AI company is down. Check: `npm run check:day16`."),
    note("A user has a 200-message chat, then types \"Ok\". Is that message cheap or expensive?", "Think first"),

    h2("learn", "Learn"),
    ul(
      "**Tokens are the taxi meter.** A token is a small piece of text. You pay for what you send and for what the AI writes.",
      "**Log every call:** which user, how many tokens, what it cost. You can't control what you can't see.",
      "**Daily limits per plan,** like a mobile data pack. Count before you call the AI, in one step. (Remember the Day 10 race.)",
      "**Long chats are heavy.** The whole chat is sent again with every message. Send the last 10 messages and a short summary.",
      "**Timeout and fallback:** if the big model is silent for 15 seconds, ask a smaller one.",
      "**Streaming** shows words as they're written, so the bot feels faster.",
      "**Cache answers that are the same for everyone.** Never cache a personal answer.",
      "**Last lock:** set a monthly spending cap in your AI provider's dashboard.",
    ),

    h2("build", "Build it with me"),
    p("Open http://localhost:4000/console and watch the cost meter while you run these:"),
    shell("npm run attack:day16-flood\nnpm run attack:day16-long-chat\nnpm run attack:day16-outage"),

    h2("prompt", "Prompt for your AI"),
    prompt(`Add cost controls to every LLM call: log input and output tokens and cost per request with the user ID; enforce daily limits per plan (free 20 messages, pro 200); trim chat history to the last 10 messages plus a summary; set a 15-second timeout with a fallback to vibe-small; retry 429s with backoff; stream responses; cache answers to identical non-personal questions for 24 hours.

Include the review summary button.

Keep the total time for one answer under 20 seconds.

Put the prompt version in the cache key.

To match our app:
- Count each message in one atomic step before the AI call. Keep every AI request under 4,000 input tokens.
- An answer is personal only when it uses the customer's own data, such as their orders or address. A number in the question doesn't make it personal.`),

    h2("task", "Your task"),
    ol(
      "Run the prompt. Does each plan have a daily limit? (Yes.) Is there a timeout with a fallback model? (Yes.) Are personal answers kept out of the cache? (Yes.)",
      "Click **Summarise reviews with AI** on a product page. This is an AI call too, so the same limits must apply.",
      "Run the attacks again. Only 20 of the 100 messages should reach the AI.",
      "Run `npm run check:day15` again. Saving money must not make the bot dishonest.",
      "If you use a real AI provider, set its monthly cap today.",
    ),

    h2("check", "Check"),
    p("Run `npm run check:day16`. Your target is **4 of 4**."),
    note("\"I log tokens and cost per user, set daily limits, send only recent messages, cache shared answers, fall back to a smaller model and keep a monthly cap at the provider.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check, the cost of the flood before and after, and three lines on which limit you would set first in your own app."),
    tip("**Module 5 complete.** Once you pass today's quiz, the Module 5 assessment opens: 8 questions, pass mark 7."),
    p("**Bonus:** work out the daily cost for 10,000 free users, before and after your fix."),
    p("**Share it:** \"100 messages from one free user: before, all of them cost money. After, only 20 got through.\""),

    h2("quiz", "Day 16 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 16; Day 17 then opens the next day."),
    passQuiz(
      4,
      {
        q: "Why is \"Ok\" expensive at the end of a long chat?",
        options: ["The whole chat is sent again", "Short words cost more", "\"Ok\" is a special command", "It isn't expensive"],
        answer: 0,
        why: "Every message resends the history. Send the last 10 messages and a summary.",
      },
      {
        q: "\"Where is my order?\" Should you cache the answer?",
        options: ["No. It's personal", "Yes, for 24 hours", "Yes, for everyone", "Only for free users"],
        answer: 0,
        why: "A cached personal answer would show one customer's order to another.",
      },
      {
        q: "You changed the prompt, but the bot gives old answers. Why?",
        options: [
          "They come from the cache. Put the prompt version in the cache key",
          "The AI is ignoring you",
          "The server didn't restart",
          "Prompts take a week to update",
        ],
        answer: 0,
        why: "A new prompt version gives a new cache key, so old answers aren't reused.",
      },
      {
        q: "Where do you count a free user's 20 daily messages?",
        options: [
          "On the server, in one atomic step, before the AI call",
          "In the browser",
          "After the AI answers",
          "Once a day, at midnight",
        ],
        answer: 0,
        why: "Count after the call, or in two steps, and a flood slips through: the Day 10 race again.",
      },
      {
        q: "The big model hasn't answered for 15 seconds. What happens?",
        options: ["Fall back to a smaller model", "Wait another minute", "Show a crash page", "Retry the big model forever"],
        answer: 0,
        why: "Timeout and fallback keep the chatbot working when the AI company is slow or down.",
      },
      {
        q: "What's the last lock on AI spending?",
        options: [
          "A monthly spending cap in the provider's dashboard",
          "A note in the system prompt",
          "Asking users to be careful",
          "Turning the bot off at night",
        ],
        answer: 0,
        why: "If every limit in your code fails, the provider still stops at the cap.",
      },
    ),
  ],
};
