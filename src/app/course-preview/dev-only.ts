import { notFound } from "next/navigation";

/**
 * The Gen AI and Agentic AI previews are for local work only: a 404 anywhere
 * else. Every page calls this before it reads a lesson. The layout's own check
 * is not enough: Next.js still renders the page under it and sends its text
 * with the 404.
 */
export function devOnly() {
  if (process.env.NODE_ENV !== "development") notFound();
}
