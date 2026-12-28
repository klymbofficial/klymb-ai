import { certificateAlt, type Award, type HackathonCertificate } from "./wording";

/**
 * "Your certificate is ready", in the certificate's own look (user, 28 Dec):
 * the ticket on orange for Vibe Code and on black for Xpectrum, what it is
 * for, and one button to its page. Under that, while the next hackathon is
 * open, an invitation to it (user, 29 Dec). It carries links, not files, and
 * reads in full with pictures off. Pure; unit-tested in tests/hackathon-certificate.test.ts.
 */

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const INK = "#141412", MUTED = "#5f5d58", LINE = "#dddbd3";
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,Menlo,Consolas,'Courier New',monospace";
/** Behind the ticket, and the words shown there when pictures are off. */
const BAND = { night: { back: "#fb4828", text: INK }, paper: { back: INK, text: "#ffffff" } };

/** What to call someone: their first name, or the first word of it that isn't an initial. */
export const callName = (name: string) => name.split(" ").find((w) => w.replace(/[^\p{L}]/gu, "").length > 1) ?? name;

export function hackathonCertificateEmail(p: {
  certificate: HackathonCertificate; award: Award;
  /** The certificate's page, its picture, and where anyone can check it. */
  url: string; pictureUrl: string; verifyUrl: string;
  siteUrl: string; supportEmail: string;
  /** The hackathon taking registrations now, and where to register. Null leaves the invitation out. */
  next: { name: string; url: string } | null;
}): { subject: string; html: string; text: string } {
  const { certificate: c, award } = p;
  const { event, banner, dates } = c.words;
  const who = callName(c.name);
  const place = award.place && banner.toLowerCase();
  const subject = place ? `${place[0].toUpperCase()}${place.slice(1)}: your ${event} certificate` : `Your ${event} certificate`;
  const title = place ? `Congratulations, ${who}.` : `${who}, your certificate is ready.`;
  const line = place
    ? `You took ${place} in ${award.problem ? `${award.problem} at ` : ""}the ${event}. Your certificate is ready.`
    : `Thank you for taking part in the ${event} and submitting your project.`;
  const how = "Download it as a PDF or a picture, or add it to your LinkedIn profile.";
  const fix = "Name spelled wrong? Sign in on that page with this email address to correct it once, or reply to this email.";
  const check = p.verifyUrl.replace(/^https?:\/\/(www\.)?/, "");
  const band = BAND[c.look];
  const invite = p.next && {
    title: place ? "Come back for the next one." : "You can be the next winner.",
    line: `${p.next.name} is open for registration. 48 hours, online and free, solo or in a team of up to three.`,
    url: p.next.url,
  };

  const text = [
    title, "", `${line} ${how}`, "", `Get your certificate: ${p.url}`, "", fix, "",
    ...(invite ? [invite.title, invite.line, `Register: ${invite.url}`, ""] : []),
    `${event}, ${dates}. Sponsored by Xpectrum AI.`, `Certificate ${c.id}. Anyone can check it at ${check}`, "",
    `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai",
  ].join("\n");

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${esc(subject)}</title></head>
<body style="margin:0;background:#ecebe5;font-family:${SANS};color:${INK}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(how)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fbfbf7;border-radius:12px;overflow:hidden;text-align:left">
<tr><td style="padding:22px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
  <td style="font-size:20px"><a href="${esc(p.siteUrl)}" style="color:${INK};text-decoration:none;font-weight:900;letter-spacing:-0.5px">KLYMB<span style="color:#83050b">.AI</span></a></td>
  <td align="right" style="font-size:14px;font-weight:700"><span style="font-family:${MONO};font-size:10px;font-weight:400;letter-spacing:1px;color:${MUTED}">SPONSORED BY</span>&nbsp; Xpectrum&nbsp;AI</td>
</tr></table></td></tr>
<tr><td style="background:${band.back};padding:26px 24px"><a href="${esc(p.url)}" style="color:${band.text};text-decoration:none"><img src="${esc(p.pictureUrl)}" width="552" alt="${esc(certificateAlt(c))}" style="display:block;width:100%;height:auto;border:0;font-size:15px;line-height:1.5;color:${band.text}"></a></td></tr>
<tr><td style="padding:30px 28px 0">
  <div style="font-family:${MONO};font-size:13px;font-weight:700;letter-spacing:2px;color:#c93312">///&nbsp; ${place ? esc(banner) : "CERTIFICATE"}</div>
  <h1 style="margin:12px 0 0;font-size:30px;line-height:1.15;font-weight:800;letter-spacing:-0.5px">${esc(title)}</h1>
  <p style="margin:12px 0 0;font-size:16px;line-height:1.55">${esc(line)} ${esc(how)}</p>
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 0"><tr><td style="border-radius:8px;background:${INK}"><a href="${esc(p.url)}" style="display:inline-block;padding:15px 28px;font-size:16px;font-weight:700;color:#ffffff;text-decoration:none">Get your certificate</a></td></tr></table>
  <p style="margin:20px 0 0;font-size:14px;line-height:1.55;color:${MUTED}">${esc(fix)}</p>
</td></tr>
${invite ? `<tr><td style="padding:28px 28px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${INK};border-radius:10px"><tr><td style="padding:24px 24px 26px;color:#ffffff">
  <div style="font-family:${MONO};font-size:13px;font-weight:700;letter-spacing:2px;color:#fb4828">///&nbsp; NEXT HACKATHON</div>
  <h2 style="margin:10px 0 0;font-size:23px;line-height:1.2;font-weight:800;letter-spacing:-0.4px;color:#ffffff">${esc(invite.title)}</h2>
  <p style="margin:8px 0 0;font-size:16px;line-height:1.55;color:#e4e3dd">${esc(invite.line).replace("48 hours", "48&nbsp;hours")}</p>
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin:18px 0 0"><tr><td style="border-radius:8px;background:#fb4828"><a href="${esc(invite.url)}" style="display:inline-block;padding:13px 24px;font-size:16px;font-weight:700;color:${INK};text-decoration:none">Register now</a></td></tr></table>
</td></tr></table></td></tr>
` : ""}<tr><td style="padding:26px 28px 28px"><div style="border-top:1px solid ${LINE};padding-top:18px;font-size:13px;line-height:1.65;color:${MUTED}">
  ${esc(event)}, ${esc(dates)}. Sponsored by Xpectrum&nbsp;AI.<br>
  Certificate <span style="font-family:${MONO};color:${INK}">${esc(c.id)}</span>. Anyone can check it at <a href="${esc(p.verifyUrl)}" style="color:${INK}">${esc(check)}</a>.<br>
  Questions? Reply to this email or write to <a href="mailto:${esc(p.supportEmail)}" style="color:${INK}">${esc(p.supportEmail)}</a>.
</div></td></tr>
</table></td></tr></table></body></html>`;
  return { subject, html, text };
}
