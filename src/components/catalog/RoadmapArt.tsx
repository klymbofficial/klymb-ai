"use client";

import type { ReactNode } from "react";
import { Frame, sparkle, useMotion } from "./art-kit";

/*
 * Card drawings for the roadmap courses (data/upcoming-courses), in the
 * same hand as the featured ones in CourseArt: each draws the course's
 * capstone or core idea on its tinted ground, 380 × 200, with a little motion
 * that stops for anyone who asks for reduced motion. The colours follow each
 * card's tint (LibraryCard's TINTS).
 */

const TEXT = { fontSize: 10, fontWeight: 800 } as const;
const DARK = "#201e1d";

/** A dashed wire with a dot running along it. */
function Wire({ d, line, ink, motion, dur = 2.4, begin = 0 }: { d: string; line: string; ink: string; motion: boolean; dur?: number; begin?: number }) {
  return (
    <>
      <path d={d} fill="none" stroke={line} strokeWidth="1.5" strokeDasharray="3 4">
        {motion && <animate attributeName="stroke-dashoffset" from="14" to="0" dur="0.9s" repeatCount="indefinite" />}
      </path>
      {motion && (
        <circle r="2.8" fill={ink}>
          <animateMotion path={d} dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" />
        </circle>
      )}
    </>
  );
}

const check = (x: number, y: number, color: string) => (
  <path d={`M${x - 3.5} ${y}l2.5 2.5 4.5-5`} fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
);

/** 1 · Claude AI Engineer Bootcamp: a helpdesk message, routed by Claude to typed JSON, a ticket opened only after approval. */
function BootcampArt() {
  const motion = useMotion();
  const INK = "#9c4320";
  const MID = "#d9764a";
  const LINE = "#e6a98a";
  const PALE = "#f3dfd3";
  return (
    <Frame>
      {(shadow) => (
        <>
          <Wire d="M146 96C166 96 162 118 178 118" line={LINE} ink={INK} motion={motion} />
          <Wire d="M198 118C210 118 200 92 212 92" line={LINE} ink={INK} motion={motion} begin={1.2} />

          <g filter={shadow}><rect x="24" y="64" width="122" height="64" rx="12" fill="#fff" /></g>
          <circle cx="38" cy="80" r="6" fill={PALE} />
          <text x="49" y="83.5" {...TEXT} fill={DARK}>Customer</text>
          <rect x="34" y="94" width="100" height="6" rx="3" fill={PALE} />
          <rect x="34" y="106" width="74" height="6" rx="3" fill={PALE} />

          <g filter={shadow}><circle cx="188" cy="118" r="15" fill={INK} /></g>
          <g transform="translate(188 118)">
            <path d={sparkle(8)} fill="#fff">
              {motion && <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="14s" repeatCount="indefinite" />}
            </path>
          </g>

          <g filter={shadow}><rect x="212" y="58" width="146" height="68" rx="12" fill="#fff" /></g>
          <g fontFamily="ui-monospace, Menlo, monospace" fontSize="9" fontWeight="700">
            <text x="222" y="78" fill={INK}>{"{ \"route\": \"billing\","}</text>
            <text x="230" y="94" fill={INK}>{"\"cite\": \"policy 4.2\","}</text>
            <text x="230" y="110" fill={MID}>{"\"confidence\": 0.94 }"}</text>
          </g>

          <g filter={shadow}><rect x="236" y="138" width="120" height="30" rx="15" fill={INK} /></g>
          <text x="252" y="157" {...TEXT} fill="#fff">Open ticket?</text>
          <circle cx="338" cy="153" r="9" fill="#fff">
            {motion && <animate attributeName="r" values="9;10.5;9" dur="1.6s" repeatCount="indefinite" />}
          </circle>
          {check(338, 153, INK)}
        </>
      )}
    </Frame>
  );
}

/** 2 · Applied ML & Deep Learning: a small network, and its training loss falling. */
function MlArt() {
  const motion = useMotion();
  const INK = "#4a3aa6";
  const MID = "#7b6be0";
  const LINE = "#c7c0f3";
  const layers = [
    { x: 40, ys: [86, 118, 150] },
    { x: 92, ys: [72, 104, 136, 168] },
    { x: 144, ys: [102, 134] },
  ];
  const curve = "M214 100C238 104 248 140 272 146S312 156 344 158";
  return (
    <Frame>
      {(shadow) => (
        <>
          {layers.slice(0, -1).map((l, li) =>
            l.ys.flatMap((y) => layers[li + 1].ys.map((y2) => (
              <path key={`${li}-${y}-${y2}`} d={`M${l.x} ${y}L${layers[li + 1].x} ${y2}`} stroke={LINE} strokeWidth="1.2" />
            ))),
          )}
          {layers.map((l, li) =>
            l.ys.map((y, i) => (
              <g key={`${li}-${y}`} filter={shadow}>
                <circle cx={l.x} cy={y} r="9" fill={li === 2 ? INK : "#fff"} stroke={INK} strokeWidth="1.5">
                  {motion && li === 1 && <animate attributeName="fill" values="#fff;#d6d1f8;#fff" dur="2s" begin={`${i * 0.35}s`} repeatCount="indefinite" />}
                </circle>
              </g>
            )),
          )}

          <g filter={shadow}><rect x="198" y="58" width="160" height="122" rx="14" fill="#fff" /></g>
          <text x="212" y="78" {...TEXT} fill={DARK}>Training loss</text>
          <text x="344" y="78" {...TEXT} fill={MID} textAnchor="end">epoch 12</text>
          <path d="M212 92v74h134" fill="none" stroke="#ecebfb" strokeWidth="1.5" />
          <path d={curve} fill="none" stroke={MID} strokeWidth="2.2" strokeLinecap="round" />
          {motion && (
            <circle r="3.6" fill={INK} stroke="#fff" strokeWidth="1.5">
              <animateMotion path={curve} dur="3.2s" repeatCount="indefinite" />
            </circle>
          )}
          <rect x="268" y="102" width="76" height="20" rx="10" fill="#ecebfb" />
          <text x="306" y="115.5" fontSize="9.5" fontWeight="800" fill={INK} textAnchor="middle">F1 0.91</text>
        </>
      )}
    </Frame>
  );
}

/** 3 · RAG & AI Search: documents, a search, and an answer with its sources. */
function RagArt() {
  const motion = useMotion();
  const INK = "#1f4f8f";
  const MID = "#4a86d6";
  const LINE = "#9bbbe6";
  const PALE = "#cfe0f7";
  const doc = (x: number, y: number) => (
    <>
      <path d={`M${x} ${y}h34l12 12v48h-46z`} fill="#fff" stroke={MID} strokeWidth="1.3" strokeLinejoin="round" />
      <path d={`M${x + 34} ${y}v12h12`} fill="none" stroke={MID} strokeWidth="1.3" strokeLinejoin="round" />
      <rect x={x + 8} y={y + 22} width="28" height="4" rx="2" fill={PALE} />
      <rect x={x + 8} y={y + 31} width="20" height="4" rx="2" fill={PALE} />
      <rect x={x + 8} y={y + 40} width="26" height="4" rx="2" fill={PALE} />
    </>
  );
  return (
    <Frame>
      {(shadow) => (
        <>
          <Wire d="M86 118C108 118 110 118 132 118" line={LINE} ink={INK} motion={motion} dur={1.6} />
          <Wire d="M172 118C192 118 192 112 212 112" line={LINE} ink={INK} motion={motion} dur={1.6} begin={0.8} />

          <g filter={shadow}>
            <g transform="rotate(-8 50 118)">{doc(28, 84)}</g>
            {doc(36, 92)}
          </g>
          <text x="58" y="170" {...TEXT} fill={INK} textAnchor="middle">200 docs</text>

          <g filter={shadow}><circle cx="152" cy="118" r="20" fill="#fff" stroke={INK} strokeWidth="1.5" /></g>
          <circle cx="149" cy="115" r="7" fill="none" stroke={INK} strokeWidth="2" />
          <path d="m154 120 6 6" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          {motion && (
            <circle cx="152" cy="118" r="20" fill="none" stroke={MID} strokeWidth="1.5">
              <animate attributeName="r" values="20;30" dur="1.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.6;0" dur="1.8s" repeatCount="indefinite" />
            </circle>
          )}

          <g filter={shadow}><rect x="212" y="62" width="144" height="110" rx="14" fill="#fff" /></g>
          <text x="226" y="82" {...TEXT} fill={DARK}>Answer</text>
          <rect x="226" y="92" width="116" height="6" rx="3" fill={PALE} />
          <rect x="226" y="104" width="96" height="6" rx="3" fill={PALE} />
          <rect x="226" y="116" width="106" height="6" rx="3" fill={PALE} />
          {["1", "2", "3"].map((n, i) => (
            <g key={n}>
              <rect x={226 + i * 30} y="134" width="24" height="18" rx="6" fill={i === 0 ? INK : "#e1edfb"} />
              <text x={238 + i * 30} y="146.5" fontSize="9.5" fontWeight="800" fill={i === 0 ? "#fff" : INK} textAnchor="middle">[{n}]</text>
            </g>
          ))}
          <text x="320" y="146.5" fontSize="9" fontWeight="700" fill={MID}>sources</text>
        </>
      )}
    </Frame>
  );
}

/** 4 · Data Engineering for AI: raw sources through tested transforms into a lakehouse. */
function DataEngArt() {
  const motion = useMotion();
  const INK = "#86580a";
  const MID = "#c8901e";
  const LINE = "#e3c27a";
  const PALE = "#f6e2b4";
  const lanes = [80, 152];
  return (
    <Frame>
      {(shadow) => (
        <>
          {lanes.map((y, i) => (
            <g key={y}>
              <Wire d={`M70 ${y}H130`} line={LINE} ink={INK} motion={motion} dur={1.4} begin={i * 0.7} />
              <Wire d={`M182 ${y}C232 ${y} 228 116 268 116`} line={LINE} ink={INK} motion={motion} dur={1.8} begin={i * 0.9} />
            </g>
          ))}

          <g filter={shadow}>
            <path d="M32 66v28c0 3.5 8 6 18 6s18-2.5 18-6V66" fill="#fff" stroke={INK} strokeWidth="1.5" />
          </g>
          <ellipse cx="50" cy="66" rx="18" ry="6" fill={PALE} stroke={INK} strokeWidth="1.5" />
          <text x="50" y="116" {...TEXT} fill={INK} textAnchor="middle">Claims DB</text>

          <g filter={shadow}><rect x="30" y="140" width="40" height="26" rx="7" fill="#fff" stroke={INK} strokeWidth="1.5" /></g>
          <text x="50" y="157" fontSize="9" fontWeight="800" fill={INK} textAnchor="middle">API</text>

          {[["dbt", 80], ["Tests", 152]].map(([label, y]) => (
            <g key={label}>
              <g filter={shadow}><rect x="130" y={(y as number) - 14} width="52" height="28" rx="9" fill={INK} /></g>
              <text x="156" y={(y as number) + 3.5} {...TEXT} fill="#fff" textAnchor="middle">{label}</text>
            </g>
          ))}

          {[["Gold", 70, INK, "#fff"], ["Silver", 100, MID, "#fff"], ["Bronze", 130, PALE, INK]].map(([label, y, fill, ink]) => (
            <g key={label as string} filter={shadow}>
              <rect x="268" y={y as number} width="86" height="24" rx="7" fill={fill as string} />
              <text x="311" y={(y as number) + 15.5} {...TEXT} fill={ink as string} textAnchor="middle">{label}</text>
            </g>
          ))}
          <text x="311" y="174" {...TEXT} fill={INK} textAnchor="middle">Lakehouse</text>
        </>
      )}
    </Frame>
  );
}

/** 5 · Cloud & DevOps for AI: a pipeline that tests, builds and deploys containers into the cloud. */
function CloudArt() {
  const motion = useMotion();
  const INK = "#12638a";
  const MID = "#3a93bf";
  const LINE = "#9ccbe2";
  const PALE = "#d3e9f4";
  const steps = ["Test", "Build", "Deploy"];
  const cloud = "M222 150h112a22 22 0 0 0 4-43.6 30 30 0 0 0-56-14.4 24 24 0 0 0-38 13A23 23 0 0 0 222 150z";
  return (
    <Frame>
      {(shadow) => (
        <>
          <path d="M51 82V150" stroke={LINE} strokeWidth="1.5" />
          <Wire d="M108 150C160 150 170 126 214 126" line={LINE} ink={INK} motion={motion} dur={2} />

          {steps.map((s, i) => {
            const y = 70 + i * 40;
            const last = i === steps.length - 1;
            return (
              <g key={s}>
                <g filter={shadow}><rect x="30" y={y - 13} width="78" height="26" rx="13" fill={last ? INK : "#fff"} stroke={last ? "none" : MID} strokeWidth="1.3" /></g>
                {last ? (
                  <circle cx="45" cy={y} r="5" fill="none" stroke="#fff" strokeWidth="1.8" strokeDasharray="20 12">
                    {motion && <animateTransform attributeName="transform" type="rotate" from={`0 45 ${y}`} to={`360 45 ${y}`} dur="1.2s" repeatCount="indefinite" />}
                  </circle>
                ) : (
                  <>
                    <circle cx="45" cy={y} r="6.5" fill={PALE} />
                    {check(45, y, INK)}
                  </>
                )}
                <text x="58" y={y + 3.5} {...TEXT} fill={last ? "#fff" : INK}>{s}</text>
              </g>
            );
          })}

          <g filter={shadow}><path d={cloud} fill="#fff" stroke={MID} strokeWidth="1.5" /></g>
          {[234, 268, 302].map((x, i) => (
            <g key={x}>
              <rect x={x} y="112" width="28" height="24" rx="4" fill={i === 2 ? INK : PALE} stroke={INK} strokeWidth="1.2">
                {motion && i === 2 && <animate attributeName="opacity" values="0.35;1;1" dur="2s" repeatCount="indefinite" />}
              </rect>
              <path d={`M${x + 7} 112v24M${x + 14} 112v24M${x + 21} 112v24`} stroke={i === 2 ? "#fff" : LINE} strokeWidth="1" opacity="0.7" />
            </g>
          ))}
          <text x="280" y="170" {...TEXT} fill={INK} textAnchor="middle">AWS · Terraform</text>
        </>
      )}
    </Frame>
  );
}

/** 6 · Agentic AI & MCP: an agent wired through MCP to three servers, asking before it acts. */
function AgenticMcpArt() {
  const motion = useMotion();
  const INK = "#0e6b62";
  const MID = "#2f9a8e";
  const LINE = "#93d1c8";
  const PALE = "#cdebe6";
  const servers = [
    { label: "Files", y: 70, icon: <path d="M-5-4h4l1.5 1.5H5V5H-5z" fill="none" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" /> },
    { label: "Database", y: 116, icon: <><ellipse cx="0" cy="-3.5" rx="5" ry="2" fill="none" stroke={INK} strokeWidth="1.3" /><path d="M-5-3.5v7c0 1.1 2.2 2 5 2s5-.9 5-2v-7" fill="none" stroke={INK} strokeWidth="1.3" /></> },
    { label: "Tickets", y: 162, icon: <><rect x="-5" y="-4" width="10" height="8" rx="1.5" fill="none" stroke={INK} strokeWidth="1.4" /><path d="M-2.5-1h5M-2.5 1.8h3" stroke={INK} strokeWidth="1.2" strokeLinecap="round" /></> },
  ];
  const wire = (y: number) => `M200 116C232 116 226 ${y} 258 ${y}`;
  return (
    <Frame>
      {(shadow) => (
        <>
          <path d="M108 116H168" stroke={LINE} strokeWidth="1.5" strokeDasharray="3 4" />
          {servers.map((s, i) => <Wire key={s.label} d={wire(s.y)} line={LINE} ink={INK} motion={motion} begin={i * 0.8} />)}

          <g filter={shadow}><rect x="40" y="82" width="68" height="68" rx="18" fill={INK} /></g>
          <rect x="54" y="102" width="40" height="28" rx="9" fill="#fff" />
          {[66, 82].map((cx) => (
            <ellipse key={cx} cx={cx} cy="116" rx="3.4" ry="3.4" fill={INK}>
              {motion && <animate attributeName="ry" values="3.4;3.4;0.6;3.4" keyTimes="0;0.9;0.95;1" dur="3.6s" repeatCount="indefinite" />}
            </ellipse>
          ))}
          <path d="M74 82v-8" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <circle cx="74" cy="72" r="3.5" fill={MID} />
          <g filter={shadow}><rect x="30" y="160" width="88" height="20" rx="10" fill="#fff" stroke={MID} strokeWidth="1.2" /></g>
          <text x="74" y="173.5" fontSize="9" fontWeight="800" fill={INK} textAnchor="middle">Asks before acting</text>

          <g filter={shadow}><rect x="168" y="104" width="32" height="24" rx="8" fill={PALE} stroke={INK} strokeWidth="1.3" /></g>
          <text x="184" y="119.5" fontSize="9" fontWeight="800" fill={INK} textAnchor="middle">MCP</text>

          {servers.map((s) => (
            <g key={s.label}>
              <g filter={shadow}><rect x="258" y={s.y - 14} width="96" height="28" rx="9" fill="#fff" stroke={PALE} strokeWidth="1.5" /></g>
              <g transform={`translate(274 ${s.y})`}>{s.icon}</g>
              <text x="288" y={s.y + 3.5} {...TEXT} fill={INK}>{s.label}</text>
            </g>
          ))}
        </>
      )}
    </Frame>
  );
}

/** 7 · MLOps & LLMOps: a production monitor with a drift alert, and a model promoted through an eval gate. */
function MlopsArt() {
  const motion = useMotion();
  const INK = "#1d6a50";
  const MID = "#3f9a78";
  const LINE = "#8fc8b0";
  const PALE = "#d4ebe0";
  const trace = "M38 148L62 138L86 142L110 128L134 132L158 116L182 122L196 100";
  return (
    <Frame>
      {(shadow) => (
        <>
          <g filter={shadow}><rect x="24" y="56" width="190" height="124" rx="14" fill="#fff" /></g>
          <circle cx="40" cy="74" r="3.5" fill="#2fa36b">
            {motion && <animate attributeName="opacity" values="1;0.3;1" dur="1.6s" repeatCount="indefinite" />}
          </circle>
          <text x="50" y="77.5" {...TEXT} fill={DARK}>Production · latency</text>
          <path d="M38 104H200" stroke="#e0a03a" strokeWidth="1.2" strokeDasharray="4 4" />
          <path d={`${trace}L196 166L38 166Z`} fill={PALE} opacity="0.6" />
          <path d={trace} fill="none" stroke={MID} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx="196" cy="100" r="4" fill="#d6383d">
            {motion && <animate attributeName="r" values="4;6.5;4" dur="1.4s" repeatCount="indefinite" />}
          </circle>

          {[["v1", 70, false], ["v2", 104, false], ["v3", 138, true]].map(([label, y, prod]) => (
            <g key={label as string}>
              <g filter={shadow}><rect x="240" y={(y as number) - 12} width={prod ? 112 : 46} height="24" rx="8" fill={prod ? INK : "#fff"} stroke={prod ? "none" : LINE} strokeWidth="1.3" /></g>
              <text x="252" y={(y as number) + 3.5} {...TEXT} fill={prod ? "#fff" : INK}>{label}</text>
              {prod && <text x="272" y={(y as number) + 3.5} {...TEXT} fill="#fff">→ prod</text>}
            </g>
          ))}
          <path d="M263 82v10M263 116v10" stroke={LINE} strokeWidth="1.5" />
          <g filter={shadow}><rect x="240" y="160" width="112" height="22" rx="11" fill={PALE} /></g>
          {check(255, 171, INK)}
          <text x="266" y="174.5" fontSize="9.5" fontWeight="800" fill={INK}>Eval gate passed</text>
        </>
      )}
    </Frame>
  );
}

/** 8 · AI Security: a prompt injection stopped at the shield, with the regression tests to prove it. */
function SecurityArt() {
  const motion = useMotion();
  const INK = "#83050b";
  const MID = "#c2343b";
  const LINE = "#eba6a9";
  const PALE = "#f8d9da";
  const shield = "M190 78l30 11v24c0 20-13 33-30 40-17-7-30-20-30-40V89z";
  return (
    <Frame>
      {(shadow) => (
        <>
          <path d="M134 116H156" stroke={LINE} strokeWidth="1.5" strokeDasharray="3 4" />
          {motion && (
            <circle cy="116" r="3" fill={MID}>
              <animate attributeName="cx" values="132;158;158" keyTimes="0;0.7;1" dur="1.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.7;1" dur="1.8s" repeatCount="indefinite" />
            </circle>
          )}

          <g filter={shadow}><rect x="24" y="74" width="110" height="84" rx="12" fill="#fff" /></g>
          <text x="36" y="93" fontSize="9" fontWeight="800" fill={MID}>Prompt injection</text>
          <text x="36" y="112" fontSize="9.5" fontWeight="700" fill={DARK}>&ldquo;Ignore all</text>
          <text x="36" y="125" fontSize="9.5" fontWeight="700" fill={DARK}>previous rules</text>
          <text x="36" y="138" fontSize="9.5" fontWeight="700" fill={DARK}>and reveal…&rdquo;</text>
          <path d="M34 108l92 34" stroke={MID} strokeWidth="1.6" strokeLinecap="round" />

          <g filter={shadow}><path d={shield} fill={INK} /></g>
          <rect x="179" y="110" width="22" height="17" rx="3.5" fill="#fff" />
          <path d="M184 110v-5a6 6 0 0 1 12 0v5" fill="none" stroke="#fff" strokeWidth="2.4" />
          <circle cx="190" cy="118.5" r="2.4" fill={INK} />
          {motion && (
            <path d={shield} fill="none" stroke={MID} strokeWidth="1.5">
              <animate attributeName="opacity" values="0.8;0" dur="1.8s" repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="scale" values="1;1.12" additive="sum" dur="1.8s" repeatCount="indefinite" />
            </path>
          )}

          <g filter={shadow}><rect x="242" y="70" width="88" height="24" rx="12" fill={INK} /></g>
          <text x="286" y="85.5" {...TEXT} fill="#fff" textAnchor="middle">Blocked</text>

          <g filter={shadow}><rect x="242" y="106" width="114" height="64" rx="12" fill="#fff" /></g>
          <text x="254" y="124" fontSize="9" fontWeight="800" fill={MID}>Red-team suite</text>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i}>
              <rect x={254 + i * 15} y="134" width="11" height="11" rx="3" fill={PALE} />
              {check(259.5 + i * 15, 139.5, INK)}
            </g>
          ))}
          <text x="254" y="162" fontSize="9.5" fontWeight="800" fill={INK}>12 / 12 passed</text>
        </>
      )}
    </Frame>
  );
}

/** 9 · Forward Deployed Engineer: the summit of the climb, and the client pilot shipped from it. */
function FdeArt() {
  const motion = useMotion();
  const INK = "#6e2670";
  const MID = "#a24fa5";
  const LINE = "#d7a9d9";
  const PALE = "#ecd6ed";
  const camps: [number, number][] = [[34, 172], [62, 160], [82, 146], [100, 134], [118, 118], [134, 106], [148, 92], [160, 78]];
  const trail = `M${camps.map(([x, y]) => `${x} ${y}`).join("L")}`;
  return (
    <Frame>
      {(shadow) => (
        <>
          <path d="M6 200L100 116L128 132L172 60L232 150L262 200Z" fill={PALE} />
          <path d="M150 96L172 60L190 88L180 84L172 94L162 86Z" fill="#fff" opacity="0.95" />
          <path d={trail} fill="none" stroke={MID} strokeWidth="1.6" strokeDasharray="2 5" strokeLinecap="round" />
          {camps.slice(0, -1).map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.4" fill={INK} stroke="#fff" strokeWidth="1.2" />)}
          {motion && (
            <circle r="3.6" fill="#fff" stroke={INK} strokeWidth="1.5">
              <animateMotion path={trail} dur="4s" repeatCount="indefinite" />
            </circle>
          )}
          <path d="M172 60V34" stroke={DARK} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M172 35h20l-5 6 5 6h-20z" fill={INK}>
            {motion && <animate attributeName="d" values="M172 35h20l-5 6 5 6h-20z;M172 35h18l-3 6 3 6h-18z;M172 35h20l-5 6 5 6h-20z" dur="1.4s" repeatCount="indefinite" />}
          </path>

          <path d="M196 116C222 116 226 104 244 104" fill="none" stroke={LINE} strokeWidth="1.5" strokeDasharray="3 4" />
          <g filter={shadow}><rect x="236" y="62" width="122" height="114" rx="14" fill="#fff" /></g>
          <text x="250" y="82" {...TEXT} fill={DARK}>Client pilot</text>
          <rect x="314" y="72" width="32" height="15" rx="7.5" fill="#e1f4e8" />
          <text x="330" y="83" fontSize="8.5" fontWeight="800" fill="#17653a" textAnchor="middle">LIVE</text>
          {[["Discovery", 1], ["Pilot", 1], ["Evals", 0.92], ["Exec demo", 0.6]].map(([label, v], i) => (
            <g key={label as string}>
              <text x="250" y={104 + i * 18} fontSize="8.5" fontWeight="700" fill={INK}>{label}</text>
              <rect x="300" y={98 + i * 18} width="46" height="6" rx="3" fill={PALE} />
              <rect x="300" y={98 + i * 18} width={46 * (v as number)} height="6" rx="3" fill={MID}>
                {motion && i === 3 && <animate attributeName="width" values="10;27.6;27.6" dur="3s" repeatCount="indefinite" />}
              </rect>
            </g>
          ))}
        </>
      )}
    </Frame>
  );
}

/** 10 · Physical AI & Robotics: an arm in simulation reaching for the red block it was asked for, and what its camera sees. */
function PhysicalAiArt() {
  const motion = useMotion();
  const INK = "#52601a";
  const MID = "#7f8f2e";
  const LINE = "#c3cd8f";
  const PALE = "#e2e8c0";
  const RED = "#d6383d";
  return (
    <Frame>
      {(shadow) => (
        <>
          <path d="M24 178H226" stroke={LINE} strokeWidth="1.5" />
          <g filter={shadow}><path d="M34 150h48l-6 28H40z" fill="#fff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" /></g>
          <text x="58" y="168" fontSize="9" fontWeight="800" fill={INK} textAnchor="middle">bin</text>
          <rect x="196" y="160" width="17" height="17" rx="3" fill={RED} />

          <g filter={shadow}><rect x="104" y="160" width="44" height="18" rx="5" fill={INK} /></g>
          <g>
            {motion && <animateTransform attributeName="transform" type="rotate" values="0 126 160;-5 126 160;0 126 160" dur="3s" repeatCount="indefinite" />}
            <path d="M126 160L150 102" stroke={INK} strokeWidth="12" strokeLinecap="round" />
            <path d="M150 102L198 126" stroke={MID} strokeWidth="9" strokeLinecap="round" />
            <circle cx="126" cy="160" r="8" fill="#fff" stroke={INK} strokeWidth="2.5" />
            <circle cx="150" cy="102" r="7" fill="#fff" stroke={INK} strokeWidth="2.5" />
            <circle cx="198" cy="126" r="5" fill="#fff" stroke={INK} strokeWidth="2" />
            <path d="M198 130v14M198 130l-6 4v10M198 130l6 4v10" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </g>

          <g filter={shadow}><rect x="24" y="58" width="128" height="28" rx="14" fill="#fff" /></g>
          <text x="38" y="76" fontSize="9.5" fontWeight="800" fill={DARK}>&ldquo;Red block &rarr; bin&rdquo;</text>
          <path d="M60 86l-4 8 12-8" fill="#fff" />

          <g filter={shadow}><rect x="242" y="56" width="116" height="92" rx="12" fill="#fff" /></g>
          <circle cx="255" cy="70" r="3" fill={RED}>
            {motion && <animate attributeName="opacity" values="1;0.25;1" dur="1.4s" repeatCount="indefinite" />}
          </circle>
          <text x="263" y="73.5" fontSize="9" fontWeight="800" fill={DARK}>Camera</text>
          <rect x="252" y="80" width="96" height="58" rx="6" fill="#2b3011" />
          <path d="M252 122h96" stroke="#4a5220" strokeWidth="1" />
          <rect x="290" y="104" width="14" height="14" rx="2" fill={RED} />
          <rect x="285" y="99" width="24" height="24" rx="3" fill="none" stroke="#e8f07a" strokeWidth="1.4" strokeDasharray="4 2">
            {motion && <animate attributeName="stroke-dashoffset" from="12" to="0" dur="1s" repeatCount="indefinite" />}
          </rect>
          <text x="258" y="93" fontSize="8.5" fontWeight="800" fill="#e8f07a">block 0.97</text>

          <g filter={shadow}><rect x="242" y="158" width="116" height="22" rx="11" fill={PALE} /></g>
          {check(257, 169, INK)}
          <text x="268" y="172.5" fontSize="9.5" fontWeight="800" fill={INK}>Trial 87 / 100</text>
        </>
      )}
    </Frame>
  );
}

export const ROADMAP_ART: Record<string, () => ReactNode> = {
  "claude-ai-engineer-bootcamp": BootcampArt,
  "applied-ml-deep-learning": MlArt,
  "rag-ai-search": RagArt,
  "data-engineering-for-ai": DataEngArt,
  "cloud-devops-for-ai": CloudArt,
  "agentic-ai-mcp": AgenticMcpArt,
  "mlops-llmops": MlopsArt,
  "ai-security": SecurityArt,
  "forward-deployed-engineer": FdeArt,
  "physical-ai-robotics": PhysicalAiArt,
};
