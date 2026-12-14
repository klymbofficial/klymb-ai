import type { OrgIconName } from "@/components/company/OrgIcons";

/**
 * The company admin's workspace tour (user, 14 Dec 2026): eight steps, shown
 * once on their first visit and replayed from the account menu. Each step
 * points at an element marked `data-tour="<target>"`; a step with no target,
 * or whose target isn't on screen (the sidebar on a phone), shows as a
 * centred card instead. A step with a `page` opens that workspace page first.
 */
export interface TourStep {
  id: string;
  title: string;
  body: string;
  /** The `data-tour` value of the element to point at; null for a centred card. */
  target: string | null;
  /** The page (under /org/<slug>/) the target lives on; null when it's on every page (the sidebar). */
  page: string | null;
  /** Shown on a centred card when the target can't be pointed at. */
  icon?: OrgIconName;
}

export const TOUR_STEPS: readonly TourStep[] = [
  { id: "welcome", title: "Welcome to your workspace", body: "A quick look at where things are. It takes a minute.", target: null, page: null },
  { id: "assessments", title: "Assessments", body: "Create tests for hiring or for your own people, and see the results.", target: "nav-assessments", page: null, icon: "assessments" },
  { id: "upskill", title: "Upskill", body: "Assign Klymb courses and follow each person's progress.", target: "nav-learning", page: null, icon: "learning" },
  { id: "assign", title: "Assign course", body: "Pick people or a whole team. They get an email to start.", target: "assign-course", page: "learning", icon: "learning" },
  { id: "team", title: "Team", body: "Everyone in your company. Group them into teams and pick a lead for each.", target: "nav-teams", page: null, icon: "teams" },
  { id: "create-team", title: "Create team", body: "Group people, for example by department.", target: "create-team", page: "teams", icon: "teams" },
  { id: "add-members", title: "Add members", body: "Add one person or upload a CSV. Each person uses a seat.", target: "add-members", page: "teams", icon: "plus" },
  { id: "done", title: "You're all set", body: "Start by adding your people. Replay this tour any time from your account menu.", target: null, page: null },
];

/** The sidebar link's `data-tour` value, from its icon: "nav-learning", "nav-teams". */
export const navTourId = (icon: string) => `nav-${icon}`;

/**
 * The tour runs only where the sidebar shows (Tailwind's lg, 1024px and up): it's off on phones
 * and small tablets (user, 14 Dec 2026), and opening there doesn't count as seen.
 */
export const TOUR_MEDIA = "(min-width: 1024px)";

/** The window event the account menu's "Take the tour" sends. */
export const TOUR_EVENT = "klymb-org-tour";

/** Keyboard: Escape skips, the arrow keys move. Null for any other key. */
export function tourKey(key: string): "skip" | "next" | "back" | null {
  if (key === "Escape") return "skip";
  if (key === "ArrowRight") return "next";
  if (key === "ArrowLeft") return "back";
  return null;
}

export interface Box { top: number; left: number; width: number; height: number }

/**
 * Is the target fully on screen, below the sticky bar (`inset`) and clear of the edges? A target
 * taller than the space counts once its top is in view.
 */
export function inView(r: { top: number; bottom: number; left: number; right: number }, view: { width: number; height: number }, inset: number): boolean {
  if (r.top < inset || r.left < 0 || r.right > view.width) return false;
  return r.bottom <= view.height || r.bottom - r.top > view.height - inset;
}

/**
 * Where the card goes beside a target: to its right (the sidebar), else below,
 * else above, else left, always kept `gap` inside the viewport. Pure, so it is
 * tested directly.
 */
export function placeCard(target: Box, card: { width: number; height: number }, view: { width: number; height: number }, gap = 12): { top: number; left: number; side: "right" | "bottom" | "top" | "left" } {
  const clampX = (x: number) => Math.min(Math.max(x, gap), Math.max(gap, view.width - card.width - gap));
  const clampY = (y: number) => Math.min(Math.max(y, gap), Math.max(gap, view.height - card.height - gap));
  const right = target.left + target.width + gap;
  if (right + card.width + gap <= view.width) return { side: "right", left: right, top: clampY(target.top + target.height / 2 - card.height / 2) };
  const below = target.top + target.height + gap;
  if (below + card.height + gap <= view.height) return { side: "bottom", top: below, left: clampX(target.left + target.width / 2 - card.width / 2) };
  const above = target.top - gap - card.height;
  if (above >= gap) return { side: "top", top: above, left: clampX(target.left + target.width / 2 - card.width / 2) };
  const left = target.left - gap - card.width;
  if (left >= gap) return { side: "left", left, top: clampY(target.top + target.height / 2 - card.height / 2) };
  // Nothing fits beside it (a tall target on a phone): dock to the half of the screen the target isn't in,
  // so at least its middle stays uncovered.
  const centre = (view.width - card.width) / 2;
  if (target.top + target.height / 2 < view.height / 2) return { side: "bottom", top: clampY(view.height - card.height - gap), left: clampX(centre) };
  return { side: "top", top: gap, left: clampX(centre) };
}
