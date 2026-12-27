import type { CourseModule } from "../types";
import {
  h2,
  p,
  ul,
  ol,
  note,
  tip,
  warn,
  example,
  table,
  visual,
  passQuiz,
  takeaways,
  exercise,
  video,
} from "../blocks";

/**
 * Day 2 of AI for HR Practitioners, written from the approved lesson script
 * (the video's narration), so the page and the video say the same thing.
 * Leo, Oakline Home and the parcel company are fictional; no company, policy,
 * source or figure here is real. The counts assume unrelated rules, as the
 * video says.
 */
export const day02: CourseModule = {
  slug: "five-fair-rules-one-high-wall",
  number: 2,
  title: "Five fair rules, one high wall",
  summary:
    "Test each must-have with one question, and count the walls before a tool screens anyone.",
  minutes: 30,
  blocks: [
    video({
      title: "Day 2 video: Five fair rules, one high wall",
      file: "day-02.mp4",
      minutes: 16,
      captions: "/videos/ai-for-hr/day-02.vtt",
      poster: "/videos/ai-for-hr/day-02-poster.jpg",
      credit:
        "Narrated by an AI voice. The video holds at each question so you can decide before the answer.",
    }),

    h2("focused-list", "Leo's focused list"),
    p(
      "Leo, an HR generalist (fictional), is hiring an assistant for his own HR team, and 240 people apply. He writes five must-haves, each one fair: a degree in HR or business, two years of office work, experience with the company's HR system, strong spreadsheet skills, and able to start within two weeks. The AI tool says yes to 40.",
    ),
    p(
      "That is still a lot, so he adds a sixth line: has worked at a company with more than 500 staff. Now the yes pile is 20 strong résumés. It looks like focus. It is a wall. From the inside, a wall that is too high looks exactly like a strong list: the people it stopped never call. They apply somewhere else.",
    ),

    h2("count-the-wall", "Count the wall"),
    p(
      "Say each of the first five rules fits 9 in every 10 people who could do the job well, and the rules are unrelated. Out of 100 such people:",
    ),
    table(
      ["After rule", "People left"],
      [
        ["1", "90"],
        ["2", "81"],
        ["3", "73"],
        ["4", "66"],
        ["5", "about 59"],
      ],
    ),
    tip(
      "Each rule costs one person in ten. **Together they cost four in ten.** We judge rules one at a time, and one at a time they look harmless. But the tool uses all of them, on everyone, and each rule takes its share of whoever is still standing.",
      "Five fair rules, one high wall",
    ),

    h2("people-bend", "People bend. Tools don't."),
    p(
      "Five friends choosing a restaurant each make one fair request. Most places pass any one of them, but only one or two pass all five. What saves the evening is that friends bend: \"fine, I'll have the salad.\"",
    ),
    p(
      "People reading résumés bend too. Someone with no degree but six years of office work and great references keeps your attention, because you weigh the gap against the strength. Almost every good candidate misses something. A screening tool can't weigh like that. It checks each line, and missing one is enough to be out, however strong the rest is. Five lines means five chances to be out.",
    ),
    warn(
      "Leo's sixth line worked: the pile went from 40 to 20. But it knows nothing about doing the job. If about half of the capable people have worked somewhere that big, the sixth rule cuts them in half too: **59 becomes about 30.** The pile got smaller. It didn't get better.",
      "The trap: one more line to shrink the pile",
    ),

    h2("two-steps", "Two steps before the tool sees anything"),
    p(
      "**Step one: one question per line.** Ask of every line: **can the job start without it?** Not \"would it be nice?\", but \"can a new hire do the job well in the first weeks without it?\" If yes, it isn't a must. It is a nice to have.",
    ),
    p("**Step two: answer with facts about the job**, not a feeling. Here are Leo's six lines:"),
    table(
      ["Line", "Fact about the job", "Result"],
      [
        ["Degree", "Two of Leo's three best assistants don't have one", "Nice to have"],
        ["Two years of office work", "From the first morning, the hire runs the HR inbox and keeps staff records", "**Must**"],
        ["The HR system", "Every new starter gets three days of training on it", "Nice to have"],
        ["Spreadsheets", "The weekly reports start in week one", "**Must**"],
        ["Start within two weeks", "Leo can wait a month for the right person", "Nice to have"],
        ["Over 500 staff", "No job reason at all", "Goes"],
      ],
    ),
    note(
      "Nice-to-haves change jobs. Many screening tools let you mark a line as **preferred** instead of required: a preferred line moves a person up the list and never throws anyone out. If your tool can't do that, leave the line out of the filter and read for it yourself. If your approved tool takes plain-word instructions, say it the same way: \"These two lines are required. These three are preferred. Never turn anyone down for missing a preferred line.\"",
      "What happens to the nice-to-haves",
    ),
    p(
      "Two rules at 9 in 10 keep about **81 in every 100** capable people. Six rules kept about 30. Same job, same people, and more than twice as many good people get through.",
    ),

    h2("pile-too-big", "Pile too big? Rank it, then test it with the job"),
    p("With only two walls, the yes pile is about 120: far too many to interview. Don't add a line. Leo:"),
    ol(
      "Lets the tool **rank** people, with the nice-to-haves on top.",
      "Sends the top 30 a **short task** from the real job, done from home in twenty minutes: clean up a messy staff spreadsheet, then answer one tricky email from an employee.",
      "Keeps it **fair**: everyone gets the same task, the same time limit and the same scoring sheet, and he writes the sheet before any answers come back.",
    ),
    example(
      "Eleven of the thirty do the task well. Four of them would never have reached Leo under the old rules, and he hires one of those four. Then he writes down each must, the reason it's there, and the date. If anyone ever asks why a person was turned down, there's an answer, and it's about the job.",
      "How it ends for Leo",
    ),
    p(
      "The same wall shows up whenever a tool checks a list of conditions: a promotion shortlist that needs five boxes ticked, a training program open only to people who meet four rules, a chat tool asked to find staff who meet every condition at once. The question works everywhere: **can this start without it?**",
    ),

    h2("your-turn", "Your turn: the support team"),
    p(
      "A parcel delivery company (fictional) is hiring for customer support with five must-haves: a degree, support experience, its help desk app, weekend work and fluent English. Each fits 80 in 100 capable people. New hires learn the app in week one and answer customers alone from day three. Every shift pattern includes weekends, all customers write in English, and half the current team has no degree. Work it out, then open the answer.",
    ),
    exercise({
      title: "Count the walls",
      brief:
        "Test the five lines with the one question, using the facts given, then count how many capable people each version keeps.",
      tasks: [
        "Ask of each line: can the job start without it?",
        "Back each must you keep with a fact about the job.",
        "Count: how many of 100 capable people get through five rules, and how many get through the ones you kept?",
        "The tool still says yes to 400, and the manager wants the degree back to shrink the pile. What do you do?",
      ],
      model: [
        "**Keep three:** support experience, weekend work and fluent English. The degree and the app are nice to have.",
        "Support experience: they answer customers alone from day three. Weekends: every shift pattern includes them. English: all customers write in it. Half the team has no degree, and the app is taught in week one.",
        "Five rules at 80 in 100 leave about 33 of every 100 capable people; three leave about 51. If you kept the app because it felt safer, that's the trap: it's taught in a week.",
        "Not the degree: it would turn away one in five of the good people still in the pile. Rank the 400, send the top 50 a short written task (answer two real customer emails), and send it to the next 50 if needed.",
      ],
    }),

    h2("practice", "Practice: find the walls"),
    visual(
      "Oakline Home's six lines",
      "Oakline Home, a fictional furniture retailer, is hiring a junior HR administrator. From day one the new hire books interviews for 12 stores and answers the HR phone line. Training on the applicant tracking system takes two days. Three of the four current HR admins have no degree. Half of the store managers write only in Spanish. The team can wait six weeks for the right person. Put each line where it belongs, then check.",
      {
        kind: "classify",
        buckets: [
          { id: "must", label: "Must-have" },
          { id: "nice", label: "Nice to have" },
          { id: "drop", label: "Drop it" },
        ],
        items: [
          {
            text: "A degree in HR or business",
            bucket: "nice",
            why: "Three of the four current admins have no degree, so the job clearly starts without one. Mark it preferred: it can rank people up, but it never turns anyone down.",
          },
          {
            text: "Experience booking interviews or appointments",
            bucket: "must",
            why: "The new hire books interviews for 12 stores from day one. There is no time to learn it on the job.",
          },
          {
            text: "Experience with our applicant tracking system",
            bucket: "nice",
            why: "It is taught in two days. It is the line that feels safe, but it isn't a wall.",
          },
          {
            text: "Able to start within one week",
            bucket: "nice",
            why: "The team can wait six weeks for the right person, so a quick start is a plus, not a must.",
          },
          {
            text: "Reads and writes Spanish well",
            bucket: "must",
            why: "Half of the store managers write only in Spanish, and the new hire deals with them from day one. Language rules are covered by hiring law in many places, so tie the rule to the job and check what's allowed where you hire.",
          },
          {
            text: "Has worked at a retailer with more than 1,000 staff",
            bucket: "drop",
            why: "No fact about the job needs it. It only shrinks the pile, and it throws out good people from smaller firms.",
          },
        ],
      },
      "Two true musts, three nice-to-haves that rank people up, and one line that only built the wall higher.",
    ),

    h2("where-it-stops", "Where it stops"),
    ul(
      "**Some walls are right**, however many people they stop. If the law says the job needs a license, like a nurse's license or a truck driver's license, it stays a must.",
      "**The counting has a limit.** It assumes the rules are unrelated. Real rules often go together (people with support experience often know a help desk app already), so the real loss can be smaller. Treat the numbers as a warning light, not an exact count.",
      "**Check the law.** Degree and language rules are covered by hiring law in many places. Check what's allowed where you hire.",
    ),

    h2("quiz", "Day 2 quiz"),
    p(
      "Six questions. Answer at least **four** correctly to complete Day 2; Day 3 then opens the next day it's out.",
    ),
    passQuiz(
      4,
      {
        q: "Which question does Leo ask about every must-have line before the tool sees it?",
        options: [
          "Can the job start without it?",
          "Would it be nice if the new hire had this?",
          "Do most of the people who apply have it?",
          "Will the AI tool accept this rule?",
        ],
        answer: 0,
        why: "If a new hire can do the job well in the first weeks without it, it isn't a must. It becomes a nice to have, and he answers with facts about the job, not a feeling.",
      },
      {
        q: "A tool checks four unrelated must-haves. Each one fits 9 in 10 of the people who could do the job well. Out of 100 such people, about how many get through all four?",
        options: ["About 66", "About 90", "About 80", "About 36"],
        answer: 0,
        why: "Each rule keeps 9 in 10 of whoever is still standing: 90, then 81, then 73, then about 66. Four rules that each look harmless turn away about a third of the good people.",
      },
      {
        q: "A hiring manager reads a résumé with no degree but six years of strong office work and keeps going. Why does a screening tool with a degree rule behave differently?",
        options: [
          "The tool checks each line, and missing any one is enough to be out, however strong the rest is.",
          "The tool weighs strengths too, but it gives the degree more weight.",
          "The tool can't read work history, only qualifications.",
          "The tool is set to be stricter than people on purpose.",
        ],
        answer: 0,
        why: "People weigh one gap against a lot of strength. A must-have rule can't do that: it is a wall, and every extra line is one more chance to be out.",
      },
      {
        q: "New starters get three days of training on the company's HR system. In the ad, \"Experience with our HR system\" is a must-have. What should happen to that line?",
        options: [
          "Make it a nice to have: mark it preferred, so it ranks people up and never turns anyone down.",
          "Keep it as a must, because experienced people are a safer choice.",
          "Delete it and ignore it completely.",
          "Ask the AI tool which way to set it.",
        ],
        answer: 0,
        why: "The job can start without it, because it is taught in three days. A preferred line still helps: it moves people up the list. If your tool can't mark lines as preferred, leave it out of the filter and read for it yourself.",
      },
      {
        q: "With only the true musts left, the yes pile is 400 people, far too many to interview. What is the best next step?",
        options: [
          "Let the tool rank the pile with the nice-to-haves on top, then give the top group a short task from the real job.",
          "Put the degree back as a must, just to shrink the pile.",
          "Pick 50 people at random.",
          "Raise the experience rule from two years to five.",
        ],
        answer: 0,
        why: "Adding a wall to shrink the pile is the trap: it throws out good people who missed one line. Rank first, then test with a piece of the job. Give everyone the same task, time limit and scoring sheet, written before any answers come back.",
      },
      {
        q: "Which line should stay a must-have, even if it turns away a lot of people?",
        options: [
          "A professional license that the law requires for the job",
          "A line that cuts the pile to a size the team can read",
          "A line the hiring manager has always used",
          "A line that most applicants already meet",
        ],
        answer: 0,
        why: "Some walls are right however many people they stop, like a license the law requires. The count is a warning light, not a reason to drop a real requirement.",
      },
    ),

    h2("this-week", "Your action this week"),
    p(
      "Pick one list of conditions from your own work: a job ad, a promotion shortlist, or who can join a training program. Run the two steps, then count the walls: name the list and what it's for, ask of each line whether it can start without it, write the fact behind each must-have, and count the musts that are left. If the pile would be too big, decide how you'll rank it or test it.",
    ),
    ul(
      "Every must-have has a fact about the job behind it, not a feeling.",
      "Nice-to-haves rank people and never turn anyone down.",
      "No line is there just to shrink the pile.",
      "You checked which rules are covered by law or policy where you hire.",
    ),
    takeaways(
      "Five fair rules can still make one high wall: each rule takes its share, and the shares stack up.",
      "Ask of every line: can the job start without it? If yes, make it a nice to have, and mark it preferred.",
      "Back every must-have with a fact about the job, and write the reason down.",
      "If the pile is too big, don't build the wall higher. Rank it, or test it with a piece of the real job.",
    ),
  ],
};
