import type { LibraryCourse } from "@/data/course-cards";

/**
 * What a library card's button says to someone who doesn't have the course yet.
 * It promises only what the course's page can do: nobody can join a roadmap
 * course yet, its page only takes a reminder (RoadmapRemind), so its card says
 * "Remind me" (user, 24 Dec; it said "Enroll now" from 12 Dec).
 */
export const cardButton = (c: Pick<LibraryCourse, "open" | "href" | "run">) =>
  !c.open ? "How to ask about this"
    : c.run ? "Remind me"
    : c.href !== null ? "Enroll" : "Coming soon";
