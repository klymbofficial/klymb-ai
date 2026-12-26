import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { CSSProperties } from "react";
import { ImageResponse } from "next/og";

/**
 * The card shown when the course link is shared on WhatsApp or LinkedIn: the
 * overview's first screen, with the lines AI made up already marked. Without
 * it the site's default card showed.
 */
export const alt = "AI for Project Managers, a free course on Klymb.ai. AI writes the plan. You find what it guessed.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const RED = "#83050b";
const ROSE = "#f0868b";
const INK = "#201e1d";

const LINES: [string, boolean][] = [["12 stores by May 1", false], ["Each store closes a day", true], ["Ravi trains the staff", false], ["IT: two stores a week", true]];

const sheet = (rotate: number, x: number, y: number): CSSProperties => ({
  position: "absolute", left: x, top: y, width: 392, height: 330, borderRadius: 10, background: "#fff", transform: `rotate(${rotate}deg)`, boxShadow: "0 14px 34px rgba(0,0,0,0.28)",
});

export default async function Image() {
  const [black, medium] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/fonts/Archivo-900.ttf")),
    readFile(join(process.cwd(), "src/assets/fonts/Archivo-500.ttf")),
  ]);
  return new ImageResponse(
    (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", background: RED, color: "#fff", fontFamily: "Archivo", fontWeight: 500 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 760, height: "100%", padding: "60px 0 60px 68px" }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 900, letterSpacing: -0.5 }}>AI for Project Managers</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 78, fontWeight: 900, lineHeight: 1.02, letterSpacing: -3.2, whiteSpace: "nowrap" }}>
            <span>AI writes</span>
            <span>the plan.</span>
            <span style={{ color: ROSE }}>You find what</span>
            <span style={{ color: ROSE }}>it guessed.</span>
          </div>
          <div style={{ display: "flex", fontSize: 28 }}>Free 30-day course on Klymb.ai</div>
        </div>
        <div style={{ ...sheet(7, 762, 158), background: "#e9e4e1" }} />
        <div style={{ ...sheet(3, 756, 150), background: "#f5f2f0" }} />
        <div style={{ ...sheet(-3, 750, 142), display: "flex", flexDirection: "column", padding: "26px 28px", color: INK }}>
          <div style={{ display: "flex", paddingBottom: 14, fontSize: 24, color: "#5b5653" }}>AI’s plan</div>
          {LINES.map(([text, guess]) => (
            <div key={text} style={{ display: "flex", alignItems: "center", height: 58, margin: "0 -10px", padding: "0 10px", borderTop: "2px solid #d9d4d1", background: guess ? "#f8dedf" : "#fff", color: guess ? "#a3080f" : INK, fontSize: 25, fontWeight: 900, letterSpacing: -0.6, whiteSpace: "nowrap" }}>{text}</div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo", data: black, weight: 900, style: "normal" }, { name: "Archivo", data: medium, weight: 500, style: "normal" }] },
  );
}
