/**
 * Vibe Code to Production as a product: its slug, its price and where it
 * lives. Pure, so the server routes and the browser share it.
 */

/** The course's slug in the registry, in course.enrollments.course and in course.payments.track. */
export const VIBE_COURSE = "vibe-code-to-production";
export const VIBE_NAME = "Vibe Code to Production";
/** The course app, and its overview for anyone without a seat. */
export const VIBE_PATH = "/learn/vibe-code-to-production";
/** The only public clip. Keep its original R2 key and poster. */
export const VIBE_INTRO = {
  file: "day-00-a.mp4",
  poster: `/videos/${VIBE_COURSE}/day-00-a-poster.jpg`,
  title: "Introduction and basic words",
};

/** One fee, in rupees. The server turns it into paise for the order; the browser never sends an amount. */
export const VIBE_PRICE = 499;
export const VIBE_PRICE_PAISE = VIBE_PRICE * 100;
/** Shown struck through beside the price. */
export const VIBE_LIST_PRICE = 2999;
