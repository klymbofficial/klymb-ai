import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { shareCard, shareCardSlugs } from "@/lib/share-card";

/** The picture for a shared course link, in System Design's card style. Which pages use it, and why: src/lib/share-card.ts. */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => shareCardSlugs().map((slug) => ({ slug }));

const INK = "#1a1716";
const ROSE = "#f0868b";
const PAPER = "#fbf6ee";
const MUTED = "#d9cfc2";

/** The name in two colours: what follows a colon, "for …", or else the last word, in rose. */
function split(name: string): [string, string] {
  const colon = name.indexOf(": ");
  if (colon > 0) return [name.slice(0, colon + 1), name.slice(colon + 2)];
  const audience = name.lastIndexOf(" for ");
  const space = audience > 0 ? audience : name.lastIndexOf(" ");
  return space > 0 ? [name.slice(0, space), name.slice(space + 1)] : ["", name];
}

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const card = shareCard((await params).slug);
  if (!card) return new Response("Not found", { status: 404 });
  const [black, medium] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/fonts/Archivo-900.ttf")),
    readFile(join(process.cwd(), "src/assets/fonts/Archivo-500.ttf")),
  ]);
  const [first, last] = split(card.name);
  const fontSize = card.name.length > 34 ? 84 : card.name.length > 22 ? 100 : 116;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", background: INK, fontFamily: "Archivo" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 900, color: PAPER, letterSpacing: -1 }}>
            <span>KLYMB</span><span style={{ color: ROSE, marginLeft: -4 }}>.AI</span>
          </div>
          <div style={{ display: "flex", fontSize: 22, fontWeight: 500, color: MUTED, letterSpacing: 3 }}>{card.label.toUpperCase()}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize, fontWeight: 900, lineHeight: 0.98, letterSpacing: -4, color: PAPER }}>
          {first && <span>{first}</span>}
          <span style={{ color: ROSE }}>{last}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", fontSize: 28, fontWeight: 500, color: MUTED }}>
          {card.facts.map((fact, i) => (
            <div key={fact} style={{ display: "flex", alignItems: "center" }}>
              {i > 0 && <div style={{ width: 6, height: 6, borderRadius: 3, background: MUTED, margin: "0 28px" }} />}
              <span>{fact}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: "Archivo", data: black, weight: 900, style: "normal" }, { name: "Archivo", data: medium, weight: 500, style: "normal" }] },
  );
}
