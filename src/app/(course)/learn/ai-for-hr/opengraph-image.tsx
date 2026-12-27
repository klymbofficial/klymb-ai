import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { CSSProperties } from "react";
import { ImageResponse } from "next/og";

/**
 * The card shown when the course link is shared on WhatsApp or LinkedIn: the
 * overview's first screen, with a task on the desk already stamped. Without
 * it the site's default card showed.
 */
export const alt = "AI for HR Practitioners, a free course on Klymb.ai. Give AI the paperwork. Keep the people decisions.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const RED = "#83050b";
const ROSE = "#f0868b";
const INK = "#201e1d";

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
          <div style={{ display: "flex", fontSize: 34, fontWeight: 900, letterSpacing: -0.5 }}>AI for HR Practitioners</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 78, fontWeight: 900, lineHeight: 1.02, letterSpacing: -3.2, whiteSpace: "nowrap" }}>
            <span>Give AI the</span>
            <span>paperwork.</span>
            <span style={{ color: ROSE }}>Keep the people</span>
            <span style={{ color: ROSE }}>decisions.</span>
          </div>
          <div style={{ display: "flex", fontSize: 28 }}>Free 12-day course on Klymb.ai</div>
        </div>
        <div style={{ ...sheet(7, 762, 158), background: "#e9e4e1" }} />
        <div style={{ ...sheet(3, 756, 150), background: "#f5f2f0" }} />
        <div style={{ ...sheet(-3, 750, 142), display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "38px 32px 34px", color: INK }}>
          <div style={{ display: "flex", fontSize: 42, fontWeight: 900, lineHeight: 1.05, letterSpacing: -1.5 }}>Choose who gets the job offer</div>
          <div style={{ display: "flex", alignSelf: "flex-end", transform: "rotate(-6deg)", border: "5px solid #a3080f", borderRadius: 8, padding: "11px 15px 10px", color: "#a3080f", fontSize: 26, fontWeight: 900, lineHeight: 1, whiteSpace: "nowrap" }}>A PERSON DECIDES</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo", data: black, weight: 900, style: "normal" }, { name: "Archivo", data: medium, weight: 500, style: "normal" }] },
  );
}
