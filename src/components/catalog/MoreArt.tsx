"use client";

import type { ReactNode } from "react";
import { Frame, sparkle, useMotion } from "./art-kit";

/*
 * Card drawings for the courses that used to show only their letters: the
 * company's AI Engineering course, Data Analyst, the company-only courses and
 * the industry programs. Same hand as CourseArt and RoadmapArt: 380 × 200, the
 * card's tint colours, a little motion that stops for reduced motion.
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

const check = (x: number, y: number, color: string, w = 1.7) => (
  <path d={`M${x - 3.5} ${y}l2.5 2.5 4.5-5`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);
const cross = (x: number, y: number, color: string) => (
  <path d={`M${x - 3} ${y - 3}l6 6m0-6-6 6`} fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
);
const blink = (motion: boolean, dur = "1.8s", begin = "0s") =>
  motion ? <animate attributeName="opacity" values="1;0.3;1" dur={dur} begin={begin} repeatCount="indefinite" /> : null;
const spin = (motion: boolean, dur = "14s") =>
  motion ? <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur={dur} repeatCount="indefinite" /> : null;

/** AI Engineering for Beginners: a prompt goes to the model, comes back as code, and each day lands as a green commit. */
function AiEngArt() {
  const motion = useMotion();
  const INK = "#4a3aa6";
  const MID = "#7b6be0";
  const LINE = "#b9b0f1";
  const PALE = "#ecebfb";
  return (
    <Frame>
      {(shadow) => (
        <>
          <Wire d="M150 104C162 104 158 112 172 112" line={LINE} ink={INK} motion={motion} />
          <Wire d="M204 112C216 112 212 100 226 100" line={LINE} ink={INK} motion={motion} begin={1.2} />

          <g filter={shadow}><rect x="24" y="66" width="126" height="76" rx="12" fill="#fff" /></g>
          <text x="36" y="84" {...TEXT} fill={DARK}>Prompt</text>
          <rect x="34" y="94" width="104" height="6" rx="3" fill={PALE} />
          <rect x="34" y="106" width="80" height="6" rx="3" fill={PALE} />
          <rect x="34" y="118" width="54" height="6" rx="3" fill={MID} opacity="0.55" />
          <rect x="92" y="115" width="1.8" height="12" rx="0.9" fill={INK}>
            {motion && <animate attributeName="opacity" values="1;0;1" dur="1s" calcMode="discrete" repeatCount="indefinite" />}
          </rect>

          <g filter={shadow}><circle cx="188" cy="112" r="16" fill={INK} /></g>
          <g transform="translate(188 112)"><path d={sparkle(8.5)} fill="#fff">{spin(motion)}</path></g>

          <g filter={shadow}><rect x="226" y="58" width="132" height="84" rx="12" fill="#fff" /></g>
          <circle cx="238" cy="70" r="2.4" fill="#e8706a" />
          <circle cx="246" cy="70" r="2.4" fill="#f0b84a" />
          <circle cx="254" cy="70" r="2.4" fill="#2fa36b" />
          <text x="266" y="73.5" fontSize="9" fontWeight="700" fill="#6b6867">tool.py</text>
          <path d="M226 80h132" stroke={PALE} />
          <rect x="238" y="90" width="22" height="5" rx="2.5" fill={MID} />
          <rect x="264" y="90" width="52" height="5" rx="2.5" fill={LINE} />
          <rect x="248" y="102" width="62" height="5" rx="2.5" fill={LINE} />
          <rect x="248" y="114" width="40" height="5" rx="2.5" fill={MID} opacity="0.6" />
          <rect x="238" y="126" width="30" height="5" rx="2.5" fill={LINE} />

          <g filter={shadow}><rect x="226" y="152" width="132" height="28" rx="14" fill="#fff" /></g>
          <text x="238" y="169.5" fontSize="9" fontWeight="800" fill={INK}>Days</text>
          {Array.from({ length: 7 }, (_, i) => {
            const x = 266 + i * 12.5;
            if (i < 4) return <rect key={i} x={x} y="160" width="10" height="10" rx="2.5" fill="#2fa36b" opacity={0.55 + i * 0.15} />;
            if (i === 4) return <rect key={i} x={x} y="160" width="10" height="10" rx="2.5" fill="#2fa36b">{blink(motion, "1.6s")}</rect>;
            return <rect key={i} x={x} y="160" width="10" height="10" rx="2.5" fill={PALE} stroke={LINE} />;
          })}
        </>
      )}
    </Frame>
  );
}

/** Data Analyst (governance, privacy, security): a table being scanned, the personal column masked and the row checked. */
function DataAnalystArt() {
  const motion = useMotion();
  const INK = "#1d6a50";
  const MID = "#3f9a78";
  const LINE = "#8fc8b0";
  const PALE = "#e1f1e9";
  const rows = [96, 116, 136, 156];
  return (
    <Frame>
      {(shadow) => (
        <>
          <g filter={shadow}><rect x="24" y="60" width="212" height="116" rx="12" fill="#fff" /></g>
          <text x="38" y="80" fontSize="9" fontWeight="800" fill={INK}>NAME</text>
          <text x="104" y="80" fontSize="9" fontWeight="800" fill={INK}>PHONE</text>
          <text x="176" y="80" fontSize="9" fontWeight="800" fill={INK}>SPEND</text>
          <path d="M24 86h212" stroke={PALE} strokeWidth="1.5" />
          <rect x="98" y="86" width="64" height="86" fill={PALE} opacity="0.7" />
          {rows.map((y, i) => (
            <g key={y}>
              <rect x="38" y={y - 3} width={34 + (i % 2) * 12} height="6" rx="3" fill={LINE} />
              <text x="106" y={y + 3} fontSize="10" fontWeight="800" letterSpacing="1.5" fill={MID}>•••• ••</text>
              <rect x="176" y={y - 3} width={22 + ((i * 7) % 18)} height="6" rx="3" fill="#cfe7dc" />
              {i < 3 && <path d={`M24 ${y + 10}h212`} stroke={PALE} />}
            </g>
          ))}
          {motion && (
            <rect x="26" y="88" width="208" height="18" rx="4" fill={MID} opacity="0.12">
              <animate attributeName="y" values="88;148;88" dur="4s" repeatCount="indefinite" />
            </rect>
          )}

          <Wire d="M236 118C256 118 254 96 274 96" line={LINE} ink={INK} motion={motion} />
          <Wire d="M236 118C256 118 254 148 274 148" line={LINE} ink={INK} motion={motion} begin={1.2} />

          <g filter={shadow}><rect x="274" y="80" width="84" height="32" rx="10" fill="#fff" /></g>
          <path d="M290 86l8 3v6c0 5-3.6 8-8 9.5-4.4-1.5-8-4.5-8-9.5v-6z" fill={INK} />
          {check(290, 95.5, "#fff", 1.5)}
          <text x="304" y="99.5" {...TEXT} fill={INK}>DPDP</text>

          <g filter={shadow}><rect x="274" y="132" width="84" height="32" rx="10" fill="#fff" /></g>
          <rect x="284" y="145" width="13" height="10" rx="2" fill={MID} />
          <path d="M287 145v-3a3.5 3.5 0 0 1 7 0v3" fill="none" stroke={MID} strokeWidth="1.6" />
          <text x="304" y="151.5" {...TEXT} fill={INK}>Masked</text>
        </>
      )}
    </Frame>
  );
}

/** AI in Healthcare: a heartbeat trace, read by AI into a calm risk note. */
function HealthcareArt() {
  const motion = useMotion();
  const INK = "#0e6b62";
  const MID = "#2a9d8f";
  const LINE = "#8fd0c6";
  const PALE = "#ddf2ef";
  const ecg = "M36 128h30l8-6 6 6h10l6-38 8 66 7-40 5 12h22l8-8 8 8h40";
  return (
    <Frame>
      {(shadow) => (
        <>
          <g filter={shadow}><rect x="24" y="62" width="210" height="112" rx="12" fill="#fff" /></g>
          <path d="M42 78h8m-4-4v8" stroke="#e8706a" strokeWidth="2.2" strokeLinecap="round" />
          <text x="58" y="81.5" {...TEXT} fill={DARK}>Patient vitals</text>
          <text x="222" y="81.5" fontSize="10" fontWeight="800" fill={INK} textAnchor="end">72 bpm</text>
          <path d={ecg} fill="none" stroke={PALE} strokeWidth="2.2" strokeLinejoin="round" />
          <path d={ecg} fill="none" stroke={MID} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="300" strokeDashoffset={motion ? undefined : 0}>
            {motion && <animate attributeName="stroke-dashoffset" values="300;0;0;-300" keyTimes="0;0.55;0.7;1" dur="3.2s" repeatCount="indefinite" />}
          </path>
          <path d="M36 160h186" stroke={PALE} />

          <Wire d="M234 118C252 118 250 100 266 100" line={LINE} ink={INK} motion={motion} />

          <g filter={shadow}><circle cx="282" cy="100" r="15" fill={INK} /></g>
          <g transform="translate(282 100)"><path d={sparkle(8)} fill="#fff">{spin(motion)}</path></g>

          <g filter={shadow}><rect x="252" y="128" width="106" height="46" rx="12" fill="#fff" /></g>
          <circle cx="268" cy="144" r="6" fill="#2fa36b">{blink(motion)}</circle>
          <text x="280" y="147.5" {...TEXT} fill={DARK}>Risk: low</text>
          <rect x="264" y="157" width="80" height="5" rx="2.5" fill={PALE} />
        </>
      )}
    </Frame>
  );
}

/** AI in Governance: a use of AI checked against a policy, then approved. */
function GovernanceArt() {
  const motion = useMotion();
  const INK = "#6e2670";
  const MID = "#a052a3";
  const LINE = "#d3a8d5";
  const PALE = "#f2e6f3";
  const items = [
    { y: 96, label: "Purpose stated" },
    { y: 118, label: "Data minimised" },
    { y: 140, label: "Human review" },
  ];
  return (
    <Frame>
      {(shadow) => (
        <>
          <g filter={shadow}><rect x="24" y="58" width="168" height="120" rx="12" fill="#fff" /></g>
          <text x="38" y="78" {...TEXT} fill={DARK}>AI use policy</text>
          <path d="M24 86h168" stroke={PALE} />
          {items.map((it, i) => (
            <g key={it.label}>
              <rect x="36" y={it.y - 7} width="14" height="14" rx="4" fill={INK}>
                {motion && <animate attributeName="opacity" values="0.15;0.15;1;1" keyTimes={`0;${0.15 + i * 0.2};${0.2 + i * 0.2};1`} dur="4s" repeatCount="indefinite" />}
              </rect>
              {check(43, it.y, "#fff", 1.5)}
              <text x="58" y={it.y + 3.5} fontSize="10" fontWeight="700" fill={DARK}>{it.label}</text>
            </g>
          ))}
          <rect x="36" y="158" width="90" height="5" rx="2.5" fill={PALE} />

          <Wire d="M192 118C214 118 212 100 236 100" line={LINE} ink={INK} motion={motion} />

          <g filter={shadow}><circle cx="262" cy="100" r="22" fill="#fff" stroke={LINE} strokeWidth="1.5" /></g>
          <g stroke={INK} strokeWidth="1.6" strokeLinecap="round" fill="none">
            <path d="M262 86v26M254 112h16M250 91h24" />
            <g>
              {motion && <animateTransform attributeName="transform" type="rotate" values="-6 262 91;6 262 91;-6 262 91" dur="3s" repeatCount="indefinite" />}
              <path d="M250 91l-5 10h10zM274 91l-5 10h10z" fill={PALE} strokeLinejoin="round" />
            </g>
          </g>

          <g filter={shadow}>
            <g transform="rotate(-8 312 152)">
              <rect x="272" y="138" width="80" height="28" rx="8" fill={PALE} stroke={MID} strokeWidth="1.8" />
              <text x="312" y="156" fontSize="11" fontWeight="900" letterSpacing="1" fill={INK} textAnchor="middle">APPROVED</text>
            </g>
          </g>
        </>
      )}
    </Frame>
  );
}

/** AI in Supply Chain: stock flowing warehouse to truck to store, with a demand forecast. */
function SupplyChainArt() {
  const motion = useMotion();
  const INK = "#86580a";
  const MID = "#c58a1c";
  const LINE = "#e6c27a";
  const PALE = "#fbf1da";
  const route = "M66 150H176H300";
  const bars = [30, 42, 36, 52, 48];
  return (
    <Frame>
      {(shadow) => (
        <>
          <g filter={shadow}><rect x="24" y="58" width="150" height="66" rx="12" fill="#fff" /></g>
          <text x="36" y="76" {...TEXT} fill={DARK}>Demand forecast</text>
          {bars.map((h, i) => (
            <rect key={i} x={40 + i * 18} y={116 - h * 0.62} width="11" height={h * 0.62} rx="2.5" fill={i === 4 ? MID : LINE} opacity={i === 4 ? 1 : 0.8} />
          ))}
          <path d="M45 98l18-6 18 3 18-10 18 2" fill="none" stroke={INK} strokeWidth="1.5" strokeDasharray="3 3" strokeLinecap="round" />
          <path d="M136 82l18-8" stroke={MID} strokeWidth="1.5" strokeDasharray="3 3" strokeLinecap="round">{blink(motion, "1.4s")}</path>
          <circle cx="154" cy="74" r="3" fill={MID} />

          <path d={route} fill="none" stroke={LINE} strokeWidth="1.6" strokeDasharray="4 5">
            {motion && <animate attributeName="stroke-dashoffset" from="18" to="0" dur="1s" repeatCount="indefinite" />}
          </path>

          <g filter={shadow}><rect x="30" y="134" width="46" height="34" rx="6" fill="#fff" stroke={INK} strokeWidth="1.4" /></g>
          <path d="M30 144l23-12 23 12" fill="none" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
          <rect x="44" y="152" width="18" height="16" fill={PALE} stroke={INK} strokeWidth="1.2" />
          <text x="53" y="186" {...TEXT} fill={INK} textAnchor="middle">Warehouse</text>

          <g>
            {motion && <animateTransform attributeName="transform" type="translate" values="-60 0;70 0;-60 0" dur="5s" repeatCount="indefinite" />}
            <g filter={shadow}>
              <rect x="164" y="136" width="30" height="20" rx="3" fill={MID} />
              <path d="M194 142h9l6 7v7h-15z" fill={INK} />
            </g>
            <circle cx="172" cy="158" r="3.6" fill={DARK} />
            <circle cx="201" cy="158" r="3.6" fill={DARK} />
          </g>

          <g filter={shadow}><rect x="300" y="130" width="54" height="38" rx="6" fill="#fff" stroke={INK} strokeWidth="1.4" /></g>
          <path d="M300 140h54" stroke={INK} strokeWidth="1.4" />
          <path d="M300 130l6-8h42l6 8" fill={PALE} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
          <rect x="312" y="148" width="12" height="20" fill={PALE} stroke={INK} strokeWidth="1.2" />
          <rect x="330" y="148" width="14" height="10" rx="1.5" fill={LINE} />
          <text x="327" y="186" {...TEXT} fill={INK} textAnchor="middle">Store</text>

          <g filter={shadow}><rect x="234" y="62" width="122" height="44" rx="12" fill="#fff" /></g>
          <circle cx="250" cy="84" r="9" fill={INK} />
          <g transform="translate(250 84)"><path d={sparkle(5)} fill="#fff">{spin(motion, "10s")}</path></g>
          <text x="265" y="81" fontSize="9" fontWeight="700" fill="#6b6867">Reorder in</text>
          <text x="265" y="94" {...TEXT} fill={INK}>3 days</text>
        </>
      )}
    </Frame>
  );
}

/** AI Literacy: a chat with an assistant, and the do and don't of using it at work. */
function LiteracyArt() {
  const motion = useMotion();
  const INK = "#12638a";
  const MID = "#3a92bd";
  const LINE = "#9ccbe2";
  const PALE = "#e0f0f8";
  return (
    <Frame>
      {(shadow) => (
        <>
          <g filter={shadow}><rect x="24" y="56" width="178" height="124" rx="14" fill="#fff" /></g>
          <circle cx="40" cy="74" r="8" fill={INK} />
          <g transform="translate(40 74)"><path d={sparkle(4.5)} fill="#fff" /></g>
          <text x="54" y="77.5" {...TEXT} fill={DARK}>Assistant</text>
          <path d="M24 88h178" stroke={PALE} />
          <rect x="104" y="96" width="86" height="20" rx="10" fill={INK} />
          <rect x="114" y="103.5" width="62" height="5" rx="2.5" fill="#fff" opacity="0.85" />
          <rect x="36" y="122" width="120" height="28" rx="10" fill={PALE} />
          <rect x="46" y="129" width="98" height="5" rx="2.5" fill={LINE} />
          <rect x="46" y="139" width="70" height="5" rx="2.5" fill={LINE} />
          <rect x="36" y="156" width="42" height="16" rx="8" fill={PALE} />
          {[47, 57, 67].map((cx, i) => (
            <circle key={cx} cx={cx} cy="164" r="2.6" fill={MID}>
              {motion && <animate attributeName="opacity" values="0.25;1;0.25" dur="1.2s" begin={`${i * 0.2}s`} repeatCount="indefinite" />}
            </circle>
          ))}

          <g filter={shadow}><rect x="222" y="66" width="134" height="30" rx="15" fill="#fff" /></g>
          <circle cx="240" cy="81" r="8" fill="#2fa36b" />
          {check(240, 81, "#fff", 1.6)}
          <text x="254" y="84.5" {...TEXT} fill={DARK}>Check the facts</text>

          <g filter={shadow}><rect x="222" y="106" width="134" height="30" rx="15" fill="#fff" /></g>
          <circle cx="240" cy="121" r="8" fill="#2fa36b" />
          {check(240, 121, "#fff", 1.6)}
          <text x="254" y="124.5" {...TEXT} fill={DARK}>Draft, then edit</text>

          <g filter={shadow}><rect x="222" y="146" width="134" height="30" rx="15" fill="#fff" /></g>
          <circle cx="240" cy="161" r="8" fill="#c8413a">{blink(motion, "2s")}</circle>
          {cross(240, 161, "#fff")}
          <text x="254" y="164.5" {...TEXT} fill={DARK}>No passwords</text>
        </>
      )}
    </Frame>
  );
}

/* The three healthcare courses (user, 16 Dec). Every chart, claim and code is made up: no real patient. */

/** AI for Medical Coding and Billing: a visit note is read line by line, and codes come out checked. */
function MedicalCodingArt() {
  const motion = useMotion();
  const INK = "#0e6b62";
  const LINE = "#8fd0c6";
  const PALE = "#ddf2ef";
  const codes = [
    { y: 74, code: "E11.9", note: "Diabetes" },
    { y: 112, code: "I10", note: "Hypertension" },
    { y: 150, code: "99214", note: "Office visit" },
  ];
  return (
    <Frame>
      {(shadow) => (
        <>
          <g filter={shadow}><rect x="24" y="56" width="156" height="124" rx="14" fill="#fff" /></g>
          <path d="M40 72h8m-4-4v8" stroke="#e8706a" strokeWidth="2.2" strokeLinecap="round" />
          <text x="54" y="75.5" {...TEXT} fill={DARK}>Visit note</text>
          <text x="166" y="75.5" fontSize="8" fontWeight="800" fill={INK} textAnchor="end">SYNTHETIC</text>
          <path d="M24 86h156" stroke={PALE} />
          <rect x="34" y="94" width="136" height="12" rx="4" fill={PALE} opacity="0.9">
            {motion && <animate attributeName="y" values="94;114;134;154;94" keyTimes="0;0.25;0.5;0.75;1" dur="4s" calcMode="discrete" repeatCount="indefinite" />}
          </rect>
          {[97, 117, 137, 157].map((y, i) => (
            <rect key={y} x="40" y={y} width={[118, 92, 110, 74][i]} height="6" rx="3" fill={LINE} />
          ))}

          <Wire d="M180 118C196 118 194 112 206 112" line={LINE} ink={INK} motion={motion} />
          <g filter={shadow}><circle cx="222" cy="112" r="15" fill={INK} /></g>
          <g transform="translate(222 112)"><path d={sparkle(8)} fill="#fff">{spin(motion)}</path></g>

          {codes.map((c, i) => (
            <g key={c.code}>
              <Wire d={`M237 112C248 112 244 ${c.y} 256 ${c.y}`} line={LINE} ink={INK} motion={motion} dur={2.4} begin={i * 0.8} />
              <g filter={shadow}><rect x="256" y={c.y - 15} width="104" height="30" rx="10" fill="#fff" /></g>
              <text x="268" y={c.y - 1} fontSize="10.5" fontWeight="800" fill={INK}>{c.code}</text>
              <text x="268" y={c.y + 9} fontSize="7.5" fontWeight="700" fill="#6b6867">{c.note}</text>
              <circle cx="346" cy={c.y} r="6.5" fill="#2fa36b">{i === codes.length - 1 ? blink(motion, "1.8s") : null}</circle>
              {check(346, c.y, "#fff", 1.4)}
            </g>
          ))}
        </>
      )}
    </Frame>
  );
}

/** AI for Revenue Cycle Management and Claims Analysis: a denied claim is found in the queue and an appeal is drafted. */
function RcmClaimsArt() {
  const motion = useMotion();
  const INK = "#86580a";
  const MID = "#c58a1c";
  const LINE = "#e6c98a";
  const PALE = "#fbf1da";
  const rows = [
    { y: 100, id: "CLM-1042", label: "Paid", fill: "#e1f1e9", ink: "#1d6a50" },
    { y: 126, id: "CLM-1043", label: "Denied", fill: "#fbe7e8", ink: "#c8413a" },
    { y: 152, id: "CLM-1044", label: "Pending", fill: PALE, ink: INK },
  ];
  return (
    <Frame>
      {(shadow) => (
        <>
          <g filter={shadow}><rect x="24" y="56" width="168" height="124" rx="14" fill="#fff" /></g>
          <text x="38" y="77.5" {...TEXT} fill={DARK}>Claims queue</text>
          <path d="M24 86h168" stroke={PALE} />
          {rows.map((r) => (
            <g key={r.id}>
              <rect x="36" y={r.y - 6} width="5" height="5" rx="1" fill={LINE} />
              <text x="48" y={r.y} fontSize="9" fontWeight="700" fill="#4d4a49">{r.id}</text>
              <rect x="122" y={r.y - 10} width="58" height="15" rx="7.5" fill={r.fill}>{r.label === "Denied" ? blink(motion, "1.6s") : null}</rect>
              <text x="151" y={r.y + 0.5} fontSize="8.5" fontWeight="800" fill={r.ink} textAnchor="middle">{r.label}</text>
            </g>
          ))}

          <Wire d="M192 122C206 122 204 96 218 96" line={LINE} ink={INK} motion={motion} />
          <g filter={shadow}><circle cx="232" cy="96" r="14" fill={INK} /></g>
          <g transform="translate(232 96)"><path d={sparkle(7.5)} fill="#fff">{spin(motion)}</path></g>

          <g filter={shadow}><rect x="252" y="64" width="108" height="86" rx="12" fill="#fff" /></g>
          <text x="264" y="83" {...TEXT} fill={DARK}>Appeal draft</text>
          <rect x="264" y="92" width="38" height="13" rx="6.5" fill="#fbe7e8" />
          <text x="283" y="101.5" fontSize="8" fontWeight="800" fill="#c8413a" textAnchor="middle">CO-197</text>
          <rect x="264" y="112" width="84" height="5" rx="2.5" fill={PALE} />
          <rect x="264" y="112" width="84" height="5" rx="2.5" fill={MID} opacity="0.7">
            {motion && <animate attributeName="width" values="6;84;84" keyTimes="0;0.7;1" dur="3s" repeatCount="indefinite" />}
          </rect>
          <rect x="264" y="123" width="62" height="5" rx="2.5" fill={PALE} />
          <rect x="264" y="134" width="70" height="5" rx="2.5" fill={PALE} />
          <rect x="336" y="131.5" width="1.8" height="10" rx="0.9" fill={INK}>
            {motion && <animate attributeName="opacity" values="1;0;1" dur="1s" calcMode="discrete" repeatCount="indefinite" />}
          </rect>

          <g filter={shadow}><rect x="262" y="158" width="94" height="22" rx="11" fill={INK} /></g>
          {check(276, 169, "#fff")}
          <text x="286" y="172.5" fontSize="9.5" fontWeight="800" fill="#fff">Ready to send</text>
        </>
      )}
    </Frame>
  );
}

/** AI for Healthcare Analytics and Operational Productivity: A/R days fall as the team's work is planned. */
function HealthcareAnalyticsArt() {
  const motion = useMotion();
  const INK = "#1f4f8f";
  const MID = "#3b7dd8";
  const LINE = "#a9c6ec";
  const PALE = "#e1edfb";
  const bars = [62, 54, 50, 41, 36, 30];
  const BASE = 166;
  const R = 17;
  const C = 2 * Math.PI * R;
  return (
    <Frame>
      {(shadow) => (
        <>
          <g filter={shadow}><rect x="24" y="56" width="190" height="124" rx="14" fill="#fff" /></g>
          <text x="38" y="77.5" {...TEXT} fill={DARK}>A/R days</text>
          <text x="200" y="77.5" fontSize="10" fontWeight="800" fill="#1d6a50" textAnchor="end">↓ 12%</text>
          <path d={`M36 ${BASE}h166`} stroke={PALE} />
          {bars.map((h, i) => {
            const x = 44 + i * 26;
            return (
              <rect key={x} x={x} y={BASE - h} width="16" height={h} rx="4" fill={i === bars.length - 1 ? MID : LINE}>
                {motion && <animate attributeName="height" values={`0;${h};${h}`} keyTimes="0;0.4;1" dur="3.6s" begin={`${i * 0.12}s`} repeatCount="indefinite" />}
                {motion && <animate attributeName="y" values={`${BASE};${BASE - h};${BASE - h}`} keyTimes="0;0.4;1" dur="3.6s" begin={`${i * 0.12}s`} repeatCount="indefinite" />}
              </rect>
            );
          })}
          <path d={bars.map((h, i) => `${i ? "L" : "M"}${52 + i * 26} ${BASE - h - 8}`).join("")} fill="none" stroke={INK} strokeWidth="1.6" strokeDasharray="3 3" strokeLinecap="round" />

          <g filter={shadow}><rect x="232" y="56" width="126" height="58" rx="12" fill="#fff" /></g>
          <g transform="translate(250 85)"><path d={sparkle(7)} fill={MID}>{spin(motion)}</path></g>
          <text x="264" y="81" {...TEXT} fill={DARK}>Insight</text>
          <rect x="264" y="89" width="80" height="5" rx="2.5" fill={PALE} />
          <rect x="264" y="99" width="56" height="5" rx="2.5" fill={PALE} />

          <g filter={shadow}><rect x="232" y="124" width="126" height="56" rx="12" fill="#fff" /></g>
          <circle cx="260" cy="152" r={R} fill="none" stroke={PALE} strokeWidth="5" />
          <circle cx="260" cy="152" r={R} fill="none" stroke="#2fa36b" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${C * 0.86} ${C}`} transform="rotate(-90 260 152)">
            {motion && <animate attributeName="stroke-dasharray" values={`0 ${C};${C * 0.86} ${C};${C * 0.86} ${C}`} keyTimes="0;0.5;1" dur="3.6s" repeatCount="indefinite" />}
          </circle>
          <text x="260" y="155" fontSize="8.5" fontWeight="800" fill={DARK} textAnchor="middle">86%</text>
          <text x="284" y="149" {...TEXT} fill={DARK}>Worked</text>
          <text x="284" y="161" fontSize="8.5" fontWeight="700" fill="#6b6867">today&apos;s plan</text>
        </>
      )}
    </Frame>
  );
}

/* The industry programs sit on the slate tint: grey ink, with one colour for what matters. */
const S_INK = "#4d4a49";
const S_LINE = "#bdbab8";
const S_PALE = "#ecebea";
const ALERT = "#c8413a";

/** AI in Insurance: a claim with its photo, scored by AI and paid. */
function InsuranceArt() {
  const motion = useMotion();
  return (
    <Frame>
      {(shadow) => (
        <>
          <g filter={shadow}><rect x="24" y="58" width="150" height="120" rx="12" fill="#fff" /></g>
          <text x="38" y="78" {...TEXT} fill={DARK}>Claim #4821</text>
          <rect x="36" y="88" width="126" height="46" rx="6" fill={S_PALE} />
          <path d="M60 122l4-10h40l6 10M54 122h62v6H54z" fill="none" stroke={S_INK} strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="68" cy="128" r="4" fill={S_INK} />
          <circle cx="102" cy="128" r="4" fill={S_INK} />
          <path d="M126 98l10 8-6 4 8 8" fill="none" stroke={ALERT} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="36" y="144" width="96" height="6" rx="3" fill={S_PALE} />
          <rect x="36" y="156" width="70" height="6" rx="3" fill={S_PALE} />

          <Wire d="M174 118C194 118 192 100 210 100" line={S_LINE} ink={S_INK} motion={motion} />

          <g filter={shadow}><circle cx="236" cy="100" r="26" fill="#fff" /></g>
          <path d="M218 108a20 20 0 1 1 36 0" fill="none" stroke={S_PALE} strokeWidth="5" strokeLinecap="round" />
          <path d="M218 108a20 20 0 1 1 36 0" fill="none" stroke="#2fa36b" strokeWidth="5" strokeLinecap="round" pathLength="100" strokeDasharray="100" strokeDashoffset="8">
            {motion && <animate attributeName="stroke-dashoffset" values="100;8;8" keyTimes="0;0.5;1" dur="3s" repeatCount="indefinite" />}
          </path>
          <text x="236" y="104" fontSize="12" fontWeight="900" fill={DARK} textAnchor="middle">92</text>
          <text x="236" y="140" fontSize="9" fontWeight="800" fill={S_INK} textAnchor="middle">Claim score</text>

          <g filter={shadow}><rect x="278" y="132" width="80" height="30" rx="15" fill={S_INK} /></g>
          {check(294, 147, "#fff")}
          <text x="304" y="150.5" {...TEXT} fill="#fff">Paid</text>
          <g transform="translate(300 74)">
            <path d="M0-16C10-16 18-8 18 0H-18C-18-8-10-16 0-16zM0 0v14a4 4 0 0 1-8 0" fill="none" stroke={S_INK} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
          </g>
        </>
      )}
    </Frame>
  );
}

/** AI in Banking: transactions scanned, and the odd one flagged as possible fraud. */
function BankingArt() {
  const motion = useMotion();
  const txns = [
    { y: 94, amt: "₹1,240", flag: false },
    { y: 118, amt: "₹860", flag: false },
    { y: 142, amt: "₹2,40,000", flag: true },
    { y: 166, amt: "₹399", flag: false },
  ];
  return (
    <Frame>
      {(shadow) => (
        <>
          <g filter={shadow}><rect x="24" y="56" width="200" height="128" rx="12" fill="#fff" /></g>
          <text x="38" y="76" {...TEXT} fill={DARK}>Transactions</text>
          <path d="M24 82h200" stroke={S_PALE} />
          {txns.map((t, i) => (
            <g key={t.y}>
              {t.flag && <g opacity="0.12"><rect x="30" y={t.y - 10} width="188" height="20" rx="6" fill={ALERT}>{blink(motion, "1.6s")}</rect></g>}
              <circle cx="44" cy={t.y} r="6" fill={t.flag ? ALERT : S_PALE} />
              <rect x="56" y={t.y - 3} width={44 + ((i * 13) % 26)} height="6" rx="3" fill={S_LINE} />
              <text x="210" y={t.y + 3.5} fontSize="10" fontWeight="800" fill={t.flag ? ALERT : DARK} textAnchor="end">{t.amt}</text>
            </g>
          ))}
          {motion && (
            <rect x="26" y="84" width="196" height="2" fill={S_INK} opacity="0.35">
              <animate attributeName="y" values="84;176;84" dur="3.6s" repeatCount="indefinite" />
            </rect>
          )}

          <Wire d="M224 142C246 142 244 112 264 112" line={S_LINE} ink={ALERT} motion={motion} />

          <g filter={shadow}><rect x="264" y="88" width="94" height="48" rx="12" fill="#fff" /></g>
          <path d="M280 104l8-14 8 14z" fill={ALERT} strokeLinejoin="round" />
          <path d="M288 95v4M288 101.5v.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
          <text x="302" y="101" {...TEXT} fill={ALERT}>Fraud?</text>
          <rect x="276" y="116" width="70" height="5" rx="2.5" fill={S_PALE} />
          <rect x="276" y="125" width="46" height="5" rx="2.5" fill={S_PALE} />

          <g transform="translate(311 166)">
            <g filter={shadow}><rect x="-36" y="-14" width="72" height="28" rx="6" fill={S_INK} /></g>
            <path d="M-22-2h44M-26-9l26-9 26 9z" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M-16 1v8M-5 1v8M5 1v8M16 1v8" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        </>
      )}
    </Frame>
  );
}

/** Cybersecurity: a shield guarding a network, and an attack bouncing off it. */
function CyberArt() {
  const motion = useMotion();
  const nodes: [number, number][] = [[250, 72], [330, 84], [350, 140], [276, 166], [226, 128]];
  return (
    <Frame>
      {(shadow) => (
        <>
          {nodes.map(([x, y], i) => {
            const [nx, ny] = nodes[(i + 1) % nodes.length];
            return <path key={i} d={`M${x} ${y}L${nx} ${ny}M${x} ${y}L290 120`} stroke={S_LINE} strokeWidth="1.3" />;
          })}
          {nodes.map(([x, y], i) => (
            <g key={i}>
              <g filter={shadow}><circle cx={x} cy={y} r="9" fill="#fff" stroke={S_LINE} strokeWidth="1.3" /></g>
              <circle cx={x} cy={y} r="3" fill="#2fa36b">{blink(motion, "2s", `${i * 0.4}s`)}</circle>
            </g>
          ))}
          <g filter={shadow}><circle cx="290" cy="120" r="14" fill={S_INK} /></g>
          <rect x="284" y="118" width="12" height="9" rx="2" fill="#fff" />
          <path d="M287 118v-3a3 3 0 0 1 6 0v3" fill="none" stroke="#fff" strokeWidth="1.5" />

          <g filter={shadow}>
            <path d="M150 66l34 12v26c0 22-15 36-34 42-19-6-34-20-34-42V78z" fill="#fff" stroke={S_INK} strokeWidth="1.8" />
          </g>
          <path d="M150 78l23 8v18c0 15-10 25-23 29-13-4-23-14-23-29V86z" fill={S_PALE} />
          {check(150, 106, S_INK, 2.4)}

          <path d="M34 120H112" stroke={ALERT} strokeWidth="1.5" strokeDasharray="3 4" opacity="0.6" />
          {motion ? (
            <circle r="5" fill={ALERT}>
              <animate attributeName="cx" values="36;108;60" keyTimes="0;0.6;1" dur="2.4s" repeatCount="indefinite" />
              <animate attributeName="cy" values="120;120;150" keyTimes="0;0.6;1" dur="2.4s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.6;1" dur="2.4s" repeatCount="indefinite" />
            </circle>
          ) : (
            <circle cx="96" cy="120" r="5" fill={ALERT} />
          )}
          <g filter={shadow}><rect x="40" y="156" width="74" height="24" rx="12" fill="#fff" /></g>
          {cross(55, 168, ALERT)}
          <text x="64" y="171.5" {...TEXT} fill={ALERT}>Blocked</text>
        </>
      )}
    </Frame>
  );
}

/** Red Teaming: an attack prompt aimed at a model, caught by its guardrail and logged. */
function RedTeamArt() {
  const motion = useMotion();
  return (
    <Frame>
      {(shadow) => (
        <>
          <g filter={shadow}><rect x="24" y="66" width="132" height="70" rx="12" fill="#fff" /></g>
          <circle cx="40" cy="83" r="7" fill={ALERT} />
          <circle cx="40" cy="83" r="3" fill="#fff" />
          <path d="M40 74v4M40 88v4M31 83h4M45 83h4" stroke="#fff" strokeWidth="1.2" />
          <text x="53" y="86.5" {...TEXT} fill={DARK}>Attack prompt</text>
          <rect x="36" y="98" width="106" height="6" rx="3" fill="#f6d5d3" />
          <rect x="36" y="110" width="78" height="6" rx="3" fill="#f6d5d3" />
          <rect x="36" y="122" width="52" height="6" rx="3" fill={ALERT} opacity="0.5" />

          <path d="M156 101H206" stroke={S_LINE} strokeWidth="1.5" strokeDasharray="3 4" />
          {motion && (
            <circle r="3.2" fill={ALERT}>
              <animate attributeName="cx" values="158;206" dur="1.4s" repeatCount="indefinite" />
              <animate attributeName="cy" values="101;101" dur="1.4s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.85;1" dur="1.4s" repeatCount="indefinite" />
            </circle>
          )}

          <g filter={shadow}><rect x="206" y="72" width="12" height="58" rx="4" fill={S_INK} /></g>
          {[82, 96, 110, 124].map((y) => <path key={y} d={`M208 ${y}h8`} stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />)}
          <text x="212" y="146" fontSize="9" fontWeight="800" fill={S_INK} textAnchor="middle">Guardrail</text>

          <path d="M218 101H262" stroke={S_LINE} strokeWidth="1.5" />
          <g filter={shadow}><circle cx="282" cy="101" r="18" fill={S_INK} /></g>
          <g transform="translate(282 101)"><path d={sparkle(9)} fill="#fff">{spin(motion)}</path></g>
          <text x="282" y="134" fontSize="9" fontWeight="800" fill={S_INK} textAnchor="middle">Model</text>

          <g filter={shadow}><rect x="236" y="148" width="122" height="32" rx="10" fill="#fff" /></g>
          <text x="248" y="168" fontSize="9" fontWeight="700" fill="#6b6867">Findings</text>
          <rect x="294" y="158" width="26" height="14" rx="7" fill={ALERT} opacity="0.15" />
          <text x="307" y="168.5" fontSize="9" fontWeight="800" fill={ALERT} textAnchor="middle">3</text>
          <rect x="324" y="158" width="26" height="14" rx="7" fill="#2fa36b" opacity="0.15" />
          <text x="337" y="168.5" fontSize="9" fontWeight="800" fill="#2fa36b" textAnchor="middle">12</text>
        </>
      )}
    </Frame>
  );
}

/** Agentic AI Engineering: a helpdesk ticket goes round the agent's loop, out to its MCP tools, and waits for a person's yes. */
function AgenticEngArt() {
  const motion = useMotion();
  const INK = "#0e6b62";
  const LINE = "#8fd0c6";
  const PALE = "#ddf2ef";
  const tools = [
    { y: 70, label: "Search docs" },
    { y: 104, label: "Open ticket" },
  ];
  return (
    <Frame>
      {(shadow) => (
        <>
          <Wire d="M132 106H164" line={LINE} ink={INK} motion={motion} dur={1.8} />
          <g filter={shadow}><rect x="24" y="66" width="108" height="80" rx="12" fill="#fff" /></g>
          <text x="36" y="85" {...TEXT} fill={DARK}>Ticket #204</text>
          <rect x="36" y="95" width="84" height="6" rx="3" fill={PALE} />
          <rect x="36" y="107" width="62" height="6" rx="3" fill={PALE} />
          <rect x="36" y="122" width="42" height="14" rx="7" fill="#fbf1da" />
          <text x="57" y="132" fontSize="8" fontWeight="800" fill="#86580a" textAnchor="middle">Open</text>

          <g transform="translate(194 106)">
            <circle r="27" fill="none" stroke={LINE} strokeWidth="2" strokeDasharray="34 8.4">{spin(motion, "7s")}</circle>
          </g>
          <g filter={shadow}><circle cx="194" cy="106" r="17" fill={INK} /></g>
          <g transform="translate(194 106)"><path d={sparkle(9)} fill="#fff" /></g>
          <text x="194" y="152" fontSize="9" fontWeight="800" fill={INK} textAnchor="middle">Agent</text>

          {tools.map((t, i) => (
            <g key={t.label}>
              <Wire d={`M223 106C240 106 236 ${t.y} 254 ${t.y}`} line={LINE} ink={INK} motion={motion} begin={i * 1.2} />
              <g filter={shadow}><rect x="254" y={t.y - 13} width="104" height="26" rx="9" fill="#fff" /></g>
              <rect x="262" y={t.y - 6} width="12" height="12" rx="3.5" fill={INK} />
              <path d={`M265.5 ${t.y}h5m-2.5-2.5v5`} stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
              <text x="281" y={t.y + 3.5} fontSize="9.5" fontWeight="700" fill="#4d4a49">{t.label}</text>
            </g>
          ))}

          <Wire d="M223 106C242 106 234 156 246 156" line={LINE} ink={INK} motion={motion} begin={0.6} />
          <g filter={shadow}><rect x="246" y="143" width="112" height="26" rx="13" fill={INK} /></g>
          <circle cx="261" cy="156" r="6.5" fill="#2fa36b">{blink(motion, "1.6s")}</circle>
          {check(261, 156, "#fff", 1.4)}
          <text x="273" y="159.5" fontSize="9.5" fontWeight="800" fill="#fff">You approve</text>
        </>
      )}
    </Frame>
  );
}

/** Generative AI and RAG Engineering: a document is searched, the best passages go to the model, and the answer cites them. */
function GenaiRagArt() {
  const motion = useMotion();
  const INK = "#0e6b62";
  const MID = "#2f9c8f";
  const LINE = "#8fd0c6";
  const PALE = "#ddf2ef";
  return (
    <Frame>
      {(shadow) => (
        <>
          <g filter={shadow}>
            <rect x="40" y="58" width="96" height="112" rx="10" fill="#fff" opacity="0.7" />
            <rect x="32" y="64" width="96" height="112" rx="10" fill="#fff" />
          </g>
          <text x="43" y="82" {...TEXT} fill={DARK}>Documents</text>
          <rect x="39" y="90" width="82" height="14" rx="4" fill={PALE}>
            {motion && <animate attributeName="y" values="90;110;130;150;90" keyTimes="0;0.25;0.5;0.75;1" dur="4s" calcMode="discrete" repeatCount="indefinite" />}
          </rect>
          {[94, 114, 134, 154].map((y, i) => <rect key={y} x="44" y={y} width={[70, 54, 66, 40][i]} height="6" rx="3" fill={LINE} />)}

          {[{ y: 88, n: "1" }, { y: 146, n: "2" }].map((p, i) => (
            <g key={p.n}>
              <Wire d={`M128 ${p.y}C146 ${p.y} 150 117 171 117`} line={LINE} ink={INK} motion={motion} begin={i * 1.2} />
              <g filter={shadow}><rect x="138" y={p.y - 9} width="18" height="18" rx="6" fill={MID} /></g>
              <text x="147" y={p.y + 3.5} fontSize="10" fontWeight="800" fill="#fff" textAnchor="middle">{p.n}</text>
            </g>
          ))}

          <Wire d="M203 117H226" line={LINE} ink={INK} motion={motion} dur={1.6} />
          <g filter={shadow}><circle cx="187" cy="117" r="16" fill={INK} /></g>
          <g transform="translate(187 117)"><path d={sparkle(8.5)} fill="#fff">{spin(motion)}</path></g>

          <g filter={shadow}><rect x="226" y="66" width="132" height="102" rx="12" fill="#fff" /></g>
          <text x="238" y="85" {...TEXT} fill={DARK}>Answer</text>
          <rect x="238" y="95" width="106" height="6" rx="3" fill={PALE} />
          <rect x="238" y="95" width="106" height="6" rx="3" fill={MID} opacity="0.6">
            {motion && <animate attributeName="width" values="6;106;106" keyTimes="0;0.6;1" dur="3.2s" repeatCount="indefinite" />}
          </rect>
          <rect x="238" y="107" width="88" height="6" rx="3" fill={PALE} />
          <rect x="238" y="119" width="58" height="6" rx="3" fill={PALE} />
          <path d="M226 136h132" stroke={PALE} />
          <text x="238" y="155.5" fontSize="9" fontWeight="700" fill="#6b6867">Sources</text>
          {["1", "2"].map((n, i) => (
            <g key={n}>
              <rect x={282 + i * 22} y="144" width="17" height="17" rx="5.5" fill={MID}>{blink(motion, "2.4s", `${i * 1.2}s`)}</rect>
              <text x={290.5 + i * 22} y="156" fontSize="9.5" fontWeight="800" fill="#fff" textAnchor="middle">{n}</text>
            </g>
          ))}
        </>
      )}
    </Frame>
  );
}

/** AI Content Integrity & Trust Operations: a picture is scanned, the edited part is boxed, and the evidence leads to a decision. */
function TrustOpsArt() {
  const motion = useMotion();
  const INK = "#9c4320";
  const LINE = "#e9b9a2";
  const PALE = "#fbeae1";
  const ALERT = "#c8413a";
  const evidence = [
    { y: 100, label: "Source", ok: true },
    { y: 118, label: "Metadata", ok: false },
    { y: 136, label: "Lighting", ok: false },
  ];
  return (
    <Frame>
      {(shadow) => (
        <>
          <g filter={shadow}><rect x="24" y="56" width="160" height="118" rx="14" fill="#fff" /></g>
          <rect x="34" y="66" width="140" height="98" rx="8" fill={PALE} />
          <circle cx="56" cy="86" r="8" fill="#f0b84a" />
          <path d="M34 156l36-36 24 22 18-16 62 34v-4 0a8 8 0 0 1-8 8H42a8 8 0 0 1-8-8Z" fill={LINE} />
          <circle cx="124" cy="102" r="12" fill={INK} opacity="0.8" />
          <path d="M104 140a20 20 0 0 1 40 0Z" fill={INK} opacity="0.8" />
          <rect x="100" y="82" width="48" height="62" rx="6" fill="none" stroke={ALERT} strokeWidth="2" strokeDasharray="6 4">{blink(motion, "1.8s")}</rect>
          <path d="M36 74h136" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.7">
            {motion && <animateTransform attributeName="transform" type="translate" values="0 0;0 82;0 0" dur="4.5s" repeatCount="indefinite" />}
          </path>

          <Wire d="M184 114H226" line={LINE} ink={INK} motion={motion} dur={1.8} />

          <g filter={shadow}><rect x="226" y="66" width="132" height="82" rx="12" fill="#fff" /></g>
          <text x="238" y="85" {...TEXT} fill={DARK}>Evidence</text>
          {evidence.map((e) => (
            <g key={e.label}>
              <text x="238" y={e.y + 3} fontSize="9" fontWeight="700" fill="#6b6867">{e.label}</text>
              {e.ok ? check(341, e.y, "#2fa36b") : cross(341, e.y, ALERT)}
            </g>
          ))}

          <g filter={shadow}><rect x="238" y="156" width="108" height="24" rx="12" fill={INK} /></g>
          <text x="292" y="171.5" fontSize="9.5" fontWeight="800" fill="#fff" textAnchor="middle">Label as edited</text>
        </>
      )}
    </Frame>
  );
}

export const MORE_ART: Record<string, () => ReactNode> = {
  "ai-engineering-beginners": AiEngArt,
  "agentic-ai-engineering": AgenticEngArt,
  "genai-rag": GenaiRagArt,
  "content-integrity": TrustOpsArt,
  "data-analyst": DataAnalystArt,
  "ai-in-healthcare": HealthcareArt,
  "ai-in-governance": GovernanceArt,
  "ai-in-supply-chain": SupplyChainArt,
  "ai-literacy": LiteracyArt,
  "ai-medical-coding-billing": MedicalCodingArt,
  "ai-rcm-claims": RcmClaimsArt,
  "ai-healthcare-analytics": HealthcareAnalyticsArt,
  "ai-in-insurance": InsuranceArt,
  "ai-in-banking": BankingArt,
  cybersecurity: CyberArt,
  "red-teaming": RedTeamArt,
};
