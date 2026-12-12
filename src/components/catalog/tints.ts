import type { Tint } from "@/data/course-cards";

/** The art ground, its ruled lines and the colour of the big letters. */
export const TINTS: Record<Tint, { bg: string; grid: string; ink: string }> = {
  clay: { bg: "#fbeae1", grid: "rgba(156,67,32,0.13)", ink: "#9c4320" },
  violet: { bg: "#ecebfb", grid: "rgba(74,58,166,0.13)", ink: "#4a3aa6" },
  green: { bg: "#e1f1e9", grid: "rgba(29,106,80,0.13)", ink: "#1d6a50" },
  blue: { bg: "#e1edfb", grid: "rgba(31,79,143,0.13)", ink: "#1f4f8f" },
  amber: { bg: "#fbf1da", grid: "rgba(134,88,10,0.13)", ink: "#86580a" },
  rose: { bg: "#fbe7e8", grid: "rgba(131,5,11,0.1)", ink: "#83050b" },
  slate: { bg: "#ecebea", grid: "rgba(32,30,29,0.08)", ink: "#6b6867" },
  sky: { bg: "#e0f0f8", grid: "rgba(18,99,138,0.13)", ink: "#12638a" },
  teal: { bg: "#ddf2ef", grid: "rgba(14,107,98,0.13)", ink: "#0e6b62" },
  plum: { bg: "#f2e6f3", grid: "rgba(110,38,112,0.12)", ink: "#6e2670" },
  olive: { bg: "#eef1dc", grid: "rgba(82,96,26,0.13)", ink: "#52601a" },
};
