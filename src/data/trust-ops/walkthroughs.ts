import type { WalkStep } from "@/components/company/learn/trust-ops/Walkthrough";

/**
 * The learner walkthroughs of AI Content Integrity & Trust Operations (user,
 * 17 Dec: walkthroughs at the start of the course and in Lab 1.6). Each step
 * points at an element marked `data-walk="<target>"`; a step whose target
 * isn't on the page is left out, and one with no target is a centred card.
 * Short, plain words: one idea a step.
 */

export const WALK = {
  home: "trust-ops.home",
  module: "trust-ops.module",
  lesson: "trust-ops.lesson",
  labMission: "trust-ops.lab16.mission",
  labInspect: "trust-ops.lab16.inspect",
  labSample: "trust-ops.lab16.sample",
  labHunt: "trust-ops.lab16.hunt",
  labReveal: "trust-ops.lab16.reveal",
} as const;

export const HOME_WALK: WalkStep[] = [
  { target: null, title: "Welcome to the course", body: "Eight modules on spotting and handling AI-made content, then a final assessment and your certificate. Here's how it works, in under a minute." },
  { target: "home-next", title: "Your next step, always here", body: "This shows the one thing to do next. Press it to carry on exactly where you left off." },
  { target: "home-progress", title: "Your progress", body: "How much is done, and roughly how much time is left." },
  { target: "home-modules", title: "Eight modules, in order", body: "Each module opens once the one before it is complete. You complete a module by passing its short check. Labs are optional practice." },
  { target: "home-final", title: "Final and certificate", body: "After all eight modules comes the final assessment: 70% passes and you have 3 tries. Passing gives you your certificate." },
  { target: "how-this-works", title: "Need this again?", body: "Press How this works on any course page to replay its walkthrough." },
];

export const MODULE_WALK: WalkStep[] = [
  { target: "course-nav", title: "Course contents", body: "Every module in order: its video, its lessons, then its required test and optional labs. A tick means done, a lock means not open yet." },
  { target: "module-video", title: "1. Watch the video", body: "Start here. It ticks itself once you've watched most of it." },
  { target: "module-next", title: "2. Then the lessons", body: "Next takes you to the first lesson, and every lesson ends with Next to the one after. After the lessons comes the module's test: pass it to open the next module." },
];

export const LESSON_WALK: WalkStep[] = [
  { target: "lesson-progress", title: "Where you are", body: "Which lesson this is, how long it takes to read, and how much reading is left in this module. The red line at the very top fills as you scroll." },
  { target: "lesson-kc", title: "Check yourself", body: "Answer each question in your head, then press Show answer. Nothing here is scored." },
  { target: "lesson-activity", title: "Put it into practice", body: "Some lessons lead to a lab or a required test. Labs are optional; required tests finish the module." },
  { target: "lesson-next", title: "Keep going", body: "Next takes you to the next lesson; after the last one, to the module's test. Stop any time: the course home brings you back to the last lesson you opened." },
];

export const LAB_MISSION_WALK: WalkStep[] = [
  { target: null, title: "Welcome to Lab 1.6", body: "You'll make six fakes yourself, see where each one breaks, then spot nine you've never seen. About 30 minutes. It's practice: it isn't needed to finish the module." },
  { target: "lab-steps", title: "Four steps", body: "Mission, Pick and inspect, Blind hunt, Reveal. Each gets a tick when done. Your work stays in this browser, so you can stop and come back." },
  { target: "lab-agree", title: "Agree to the ground rules", body: "Tick the box to open step 2." },
];

export const LAB_INSPECT_WALK: WalkStep[] = [
  { target: "lab-samples", title: "Six samples, one per method", body: "Work through S1 to S6. A green tick means that sample is logged." },
  { target: "lab-inputs", title: "Choose an input", body: "Pick what the fake should be made from." },
  { target: "lab-generate", title: "Generate", body: "Makes the sample from your input. You can generate again with a different one." },
  { target: "lab-viewer", title: "Look closely", body: "Zoom to 200% or 400% and drag to move around. On video, step frame by frame or slow it to 0.25×." },
  { target: "lab-log", title: "Log what you see", body: "Typing a clue is optional. Choose a category and how sure you are; What do these mean? explains each choice." },
  { target: "lab-save", title: "Save and check yourself", body: "Saving tells you straight away whether the category was right, and why." },
  { target: "lab-sample-nav", title: "Move between samples", body: "When all six are logged, the button here opens the blind hunt." },
];

/** The part of LAB_INSPECT_WALK that needs a generated sample: shown the first time one appears. */
export const LAB_SAMPLE_WALK: WalkStep[] = LAB_INSPECT_WALK.filter((s) => s.target && ["lab-viewer", "lab-log", "lab-save"].includes(s.target));

export const LAB_HUNT_WALK: WalkStep[] = [
  { target: null, title: "The blind hunt", body: "Nine items you haven't seen, with no labels. Two may not be AI at all. Eyes and ears only." },
  { target: "hunt-item", title: "One item at a time", body: "Inspect it, then choose the method, the category and how sure you are. The clue is optional." },
  { target: "hunt-bar", title: "Progress and submit", body: "An item counts as answered once it has a method and a category. An item is right when both are right, and 6 of 9 passes." },
];

export const LAB_REVEAL_WALK: WalkStep[] = [
  { target: "reveal-score", title: "Your score", body: "Green squares are the items you got fully right." },
  { target: "reveal-key", title: "The answer key", body: "For every item: your answer, the right one, the clues to look for and the common mistake." },
  { target: "reveal-debrief", title: "Debrief and case log", body: "Three quick questions to think about, and your case log to copy." },
  { target: "reveal-actions", title: "What next", body: "Try again with new samples, or carry on with the course." },
];
