import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { HackathonConfig } from "@/data/hackathon";
import type { WinnerStory } from "@/data/hackathon/winners";
import type { PublicResult } from "@/lib/hackathon";
import { points } from "@/lib/hackathon-results";

/**
 * The hackathon's share images, drawn by next/og in the site's Archivo
 * (user, 27 Dec): the event page's link preview, which lists the winners once
 * they are out, and each winner's own card to post. Satori draws them, so
 * every box with more than one child says display: flex.
 */

const COLOURS = {
  klymb: { accent: "#83050b", soft: "#f0868b", ink: "#201e1d", paper: "#f3f2f2", muted: "#5a5757" },
  xpectrum: { accent: "#0f766e", soft: "#5bb8af", ink: "#15201b", paper: "#eef4f1", muted: "#5d6963" },
} as const;

export async function shareFonts() {
  const [black, medium] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/fonts/Archivo-900.ttf")),
    readFile(join(process.cwd(), "src/assets/fonts/Archivo-500.ttf")),
  ]);
  return [
    { name: "Archivo", data: black, weight: 900 as const, style: "normal" as const },
    { name: "Archivo", data: medium, weight: 500 as const, style: "normal" as const },
  ];
}

function Brand({ h, colour }: { h: HackathonConfig; colour: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", fontSize: 34, fontWeight: 900, letterSpacing: -1, color: colour }}>
      <span>KLYMB</span>
      <span style={{ opacity: 0.7 }}>.AI</span>
      {h.partner && <span style={{ marginLeft: 18, fontSize: 26, fontWeight: 500, letterSpacing: 2 }}>× {h.partner.name.toUpperCase()}</span>}
    </div>
  );
}

/** The event page's link preview, 1200 × 630: the winners once they are out, else the event's line. */
export function eventImage(h: HackathonConfig, results: PublicResult[]) {
  const c = COLOURS[h.brand];
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: c.paper, fontFamily: "Archivo" }}>
      <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "space-between", margin: 40, padding: "44px 56px", background: "#fff", borderRadius: 34 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Brand h={h} colour={c.ink} />
          <div style={{ display: "flex", fontSize: 20, fontWeight: 500, letterSpacing: 3, color: c.accent }}>{results.length ? "WINNERS ANNOUNCED" : "48-HOUR ONLINE HACKATHON"}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: results.length ? 54 : 76, fontWeight: 900, letterSpacing: -2, lineHeight: 1, color: c.ink }}>{h.name}</div>
          {results.length ? (
            <div style={{ display: "flex", flexDirection: "column", marginTop: 26 }}>
              {results.slice(0, 3).map((r) => (
                <div key={r.place} style={{ display: "flex", alignItems: "center", marginTop: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 56, height: 56, borderRadius: 28, background: r.place === 1 ? c.accent : c.paper, color: r.place === 1 ? "#fff" : c.accent, fontSize: 24, fontWeight: 900 }}>#{r.place}</div>
                  <div style={{ display: "flex", marginLeft: 20, fontSize: 34, fontWeight: 900, color: c.ink }}>{r.team}</div>
                  <div style={{ display: "flex", marginLeft: 18, fontSize: 24, fontWeight: 500, color: c.muted }}>{r.title}</div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: "flex", marginTop: 22, fontSize: 32, fontWeight: 500, color: c.muted }}>{h.tagline}</div>
          )}
        </div>
        <div style={{ display: "flex", fontSize: 22, fontWeight: 500, color: c.muted }}>www.klymb.ai/hackathons/{h.slug}</div>
      </div>
      <div style={{ height: 14, background: c.accent }} />
    </div>
  );
}

/** One winner's card to post, 1200 × 1200. */
export function winnerImage(h: HackathonConfig, r: PublicResult, story: WinnerStory | null) {
  const c = COLOURS[h.brand];
  const people = r.members.length > 1 || (r.members[0] && r.members[0] !== r.team) ? r.members.join(", ") : null;
  const long = r.team.length > 22;
  return (
    <div
      style={{
        width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
        padding: "84px 92px", fontFamily: "Archivo", color: "#fff",
        backgroundColor: c.accent,
        backgroundImage: `radial-gradient(circle at 85% 12%, ${c.soft} 0%, ${c.accent} 46%)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Brand h={h} colour="#fff" />
        <div style={{ display: "flex", padding: "10px 22px", border: "2px solid rgba(255,255,255,.55)", borderRadius: 40, fontSize: 22, fontWeight: 500, letterSpacing: 3 }}>WINNER</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 300, fontWeight: 900, lineHeight: 0.86, letterSpacing: -14 }}>#{r.place}</div>
        <div style={{ display: "flex", marginTop: 34, fontSize: 30, fontWeight: 500, letterSpacing: 4, color: "rgba(255,255,255,.82)" }}>{r.title.toUpperCase()}</div>
        <div style={{ display: "flex", marginTop: 16, fontSize: long ? 76 : 96, fontWeight: 900, lineHeight: 1, letterSpacing: -3 }}>{r.team}</div>
        {people && <div style={{ display: "flex", marginTop: 18, fontSize: 32, fontWeight: 500, color: "rgba(255,255,255,.85)" }}>{people}</div>}
        {story && (
          <div style={{ display: "flex", alignItems: "flex-end", marginTop: 36 }}>
            <div style={{ display: "flex", fontSize: 72, fontWeight: 900, letterSpacing: -2 }}>{points(story.total)}</div>
            <div style={{ display: "flex", marginLeft: 12, marginBottom: 12, fontSize: 32, fontWeight: 500, color: "rgba(255,255,255,.75)" }}>out of 100</div>
          </div>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", paddingTop: 30, borderTop: "2px solid rgba(255,255,255,.3)" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 900 }}>{h.name}</div>
          <div style={{ display: "flex", marginTop: 8, fontSize: 24, fontWeight: 500, color: "rgba(255,255,255,.75)" }}>www.klymb.ai/hackathons/{h.slug}</div>
        </div>
      </div>
    </div>
  );
}
