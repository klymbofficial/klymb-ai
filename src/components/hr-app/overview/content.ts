/**
 * What the AI for HR overview shows beyond the course's own data: the tasks on
 * the desk, and how the twelve days are filed. Pure, so it can be tested
 * against the course.
 */

export type Owner = "ai" | "person";

export interface DeskTask {
  text: string;
  owner: Owner;
  /** What the rubber stamp says. */
  stamp: string;
  why: string;
}

/** The desk game. The rule is Day 1's; the tasks aren't the ones Day 1's practice uses, so nothing is given away. */
export const DESK: DeskTask[] = [
  { text: "Write a first draft of an interview invitation", owner: "ai", stamp: "AI drafts", why: "AI writes a first version. You edit it and decide whether it goes out." },
  { text: "Decide if a remote-work request fits the policy", owner: "person", stamp: "A person decides", why: "It affects a real person, and someone has to explain the answer." },
  { text: "Turn forty survey comments into the main themes", owner: "ai", stamp: "AI summarizes", why: "AI shortens the text. Take the names out first, then check it against the comments." },
  { text: "Choose who gets the job offer", owner: "person", stamp: "A person decides", why: "Choosing a person needs judgment, and someone who can stand behind the choice." },
  { text: "List new applications by the date they arrived", owner: "ai", stamp: "AI sorts", why: "It's a clear rule that repeats, and it's quick for you to check." },
];

export interface Folder {
  tab: string;
  title: string;
  about: string;
  /** Day numbers filed here, first and last. */
  from: number;
  to: number;
}

/** The twelve days, filed by the part of HR work they cover. */
export const FOLDERS: Folder[] = [
  { tab: "Start", title: "Learn the one rule", about: "AI can draft, sort or summarize. Humans approve policy. Every later day comes back to this.", from: 1, to: 1 },
  { tab: "Hire", title: "Fill a role fairly", about: "From the job requirements to a shortlist a person has checked for bias.", from: 2, to: 5 },
  { tab: "Support", title: "Look after the people you hired", about: "The first week, the performance conversation, and what employees tell you.", from: 6, to: 8 },
  { tab: "Protect", title: "Read the numbers, guard the data", about: "What a trend can tell you, which response is safer, and what never goes into a tool.", from: 9, to: 11 },
  { tab: "Finish", title: "Run one full case", about: "One hire from start to finish, using what the other days taught you.", from: 12, to: 12 },
];
