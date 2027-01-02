import "server-only";
import { randomUUID } from "node:crypto";
import { BUILT_LESSONS, MODULES } from "@/data/system-design/course-app";
import { inviteSenderName, readableBrandColor, type CompanyBrand } from "@/lib/company/brand";
import { SUPPORT_EMAIL } from "@/data/support-faq";
import { abtMailerReady, routesViaAbtMailer, sendViaAbtMailer } from "@/lib/abt-mailer";
import { SD_REFERRAL } from "@/lib/sd-offer";
import { HIDE_MONEY } from "@/lib/site-status";

const SENDER_NAME = "Klymb.ai";
/** The address every mail says to write to: the support inbox, not the legal grievance contact on the policy pages. */
export const MAIL_SUPPORT = SUPPORT_EMAIL;
const SD_TOTAL = MODULES.reduce((n, m) => n + m.lessons.length, 0);
const SD_LIVE = `${BUILT_LESSONS.length} of the ${SD_TOTAL} lessons are out today`;
/** What the buyer gets today, in one sentence: all of it, or how much is out so far. */
const SD_ACCESS = BUILT_LESSONS.length >= SD_TOTAL
  ? `All ${SD_TOTAL} lessons are open to you now.`
  : `This is early access: ${SD_LIVE}, and the rest are added as they are ready, at no extra cost.`;

export type MailResult = { ok: true } | { ok: false; reason: string; skipped?: boolean };

/** True when some mail can go out: a sender, and Brevo or ABT-Mailer to send it. */
export function mailReady() {
  return !!process.env.MAIL_FROM && (!!process.env.BREVO_API_KEY || abtMailerReady());
}

/**
 * Transactional email. Kinds listed in EMAIL_VIA_ABT_KINDS go through
 * ABT-Mailer (SES, see lib/abt-mailer); the rest through Brevo's HTTP API.
 *
 * Needs MAIL_FROM (an address on a domain verified with the provider that
 * sends it), plus BREVO_API_KEY or ABT_MAILER_URL and ABT_MAILER_HMAC_SECRET.
 * Without them nothing is sent and callers carry on: an email must never be
 * the reason a payment fails to record.
 *
 * `kind` names the mail ("sd.receipt") in ABT-Mailer's logs. `idempotencyKey`
 * stays the same when the caller retries the same mail, so ABT-Mailer sends it
 * once. `skipped` means the mailer declined on purpose (a bounced or
 * unsubscribed address): not a failure, and retrying won't change it.
 */
export async function sendMail({ to, subject, html, text, replyTo, fromName = SENDER_NAME, kind, idempotencyKey, headers }: {
  to: { email: string; name?: string };
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** The sender's display name ("Acme via Klymb.ai" for a company's mail). The address is always Klymb's verified one. */
  fromName?: string;
  kind: string;
  idempotencyKey?: string;
  headers?: Record<string, string>;
}): Promise<MailResult> {
  const from = process.env.MAIL_FROM;
  if (!from) return { ok: false, reason: "not configured" };
  const reply = replyTo || process.env.MAIL_REPLY_TO || from;

  // Local testing against the shared database: every mail goes to one inbox,
  // never to the real learner. Ignored in production.
  const redirect = process.env.NODE_ENV !== "production" ? process.env.MAIL_REDIRECT_TO : undefined;
  if (redirect) {
    subject = `[to ${to.email}] ${subject}`;
    to = { email: redirect };
    if (idempotencyKey) idempotencyKey = `test:${idempotencyKey}`;
  }

  if (routesViaAbtMailer(kind)) {
    const out = await sendViaAbtMailer({
      kind,
      idempotencyKey: idempotencyKey ?? randomUUID(),
      to: to.email,
      subject,
      html,
      text,
      headers: headers ?? {},
      from: { email: from, name: fromName },
      replyTo: reply,
    });
    if (out.status === "SENT") return { ok: true };
    return out.status === "SKIPPED" ? { ok: false, reason: out.reason, skipped: true } : { ok: false, reason: out.error.message };
  }

  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return { ok: false, reason: "not configured" };
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": apiKey, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      // The address is always Klymb's verified one; only the display name changes (e.g. "Acme via Klymb.ai").
      sender: { email: from, name: fromName },
      to: [to],
      replyTo: { email: reply },
      subject,
      htmlContent: html,
      textContent: text,
      tags: [kind],
      ...(headers && Object.keys(headers).length ? { headers } : {}),
    }),
    cache: "no-store",
  }).catch(() => null);

  if (!res?.ok) return { ok: false, reason: `brevo ${res?.status ?? "unreachable"}` };
  return { ok: true };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const C = { maroon: "#83050b", ink: "#201e1d", muted: "#6b6866", line: "#ece9e8", paper: "#f3f2f2", pink: "#f0868b" };

// Gmail auto-links text that looks like a domain (KLYMB.AI): make it a real, styled link so it keeps its colour.
const wordmark = (site: string, color: string) =>
  `<a href="${site}" style="color:${color};text-decoration:none;font-weight:900;letter-spacing:-0.5px">KLYMB<span style="color:${C.pink}">.AI</span></a>`;

const row = (k: string, v: string) =>
  `<tr><td style="padding:10px 0;color:${C.muted};font-size:14px;border-bottom:1px solid ${C.line}">${k}</td><td style="padding:10px 0;text-align:right;font-weight:700;font-size:14px;color:${C.ink};border-bottom:1px solid ${C.line}">${esc(v)}</td></tr>`;

const step = (n: number, title: string, body: string) =>
  `<tr><td style="padding:0 14px 16px 0;vertical-align:top;width:30px"><div style="width:28px;height:28px;border-radius:14px;background:${C.maroon};color:#fff;font-weight:800;font-size:13px;line-height:28px;text-align:center">${n}</div></td><td style="padding:0 0 16px;vertical-align:top"><div style="font-weight:700;font-size:15px;color:${C.ink}">${title}</div><div style="font-size:13px;line-height:1.55;color:${C.muted};margin-top:2px">${body}</div></td></tr>`;

const button = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:26px 0 6px"><tr><td style="border-radius:999px;background:${C.maroon}"><a href="${href}" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none">${label} &rarr;</a></td></tr></table>`;

const sectionTitle = (t: string) =>
  `<div style="font-size:12px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:${C.maroon};margin-bottom:14px">${t}</div>`;

/** The header's top row: Klymb's icon and wordmark. */
function headerMark(site: string) {
  return `<td style="padding-right:12px;vertical-align:middle"><img src="${site}/email/klymb-icon.png" width="34" height="34" alt="" style="display:block;border:0;border-radius:9px"></td>
    <td style="vertical-align:middle;font-size:19px">${wordmark(site, "#ffffff")}</td>`;
}

/** The footer under the card: Klymb's links. */
function footer(site: string) {
  return `${wordmark(site, C.ink)}<br>
  <a href="${site}/tracks" style="color:#8a8785">Career tracks</a> &nbsp;·&nbsp; ${HIDE_MONEY ? "" : `<a href="${site}/refund-policy" style="color:#8a8785">Refund policy</a> &nbsp;·&nbsp; `}<a href="${site}/contact" style="color:#8a8785">Contact</a>`;
}

/**
 * The shared frame: maroon header (logo, eyebrow, headline), white body
 * sections, linked footer.
 */
function layout(o: { site: string; preview: string; eyebrow: string; title: string; intro: string; sections: string[]; supportEmail: string }) {
  const body = o.sections.map((sec) => `<tr><td style="background:#ffffff;padding:24px 30px 8px">${sec}</td></tr>`).join("");
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"></head>
<body style="margin:0;background:${C.paper};font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${C.ink}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.preview)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="background:${C.maroon};background-image:linear-gradient(135deg,#a50d16,${C.maroon} 55%,#4a0206);border-radius:18px 18px 0 0;padding:26px 30px 30px">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr>
    ${headerMark(o.site)}
  </tr></table>
  <div style="margin-top:26px;font-size:12px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#ffd0cd">${o.eyebrow}</div>
  <div style="margin-top:6px;font-size:30px;line-height:1.15;font-weight:900;color:#fff;letter-spacing:-0.5px">${o.title}</div>
  <div style="margin-top:8px;font-size:15px;line-height:1.55;color:#ffe4e2">${o.intro}</div>
</td></tr>
${body}
<tr><td style="background:#ffffff;border-radius:0 0 18px 18px;padding:6px 30px 28px">
  <div style="border-top:1px solid ${C.line};padding-top:18px;font-size:13px;line-height:1.6;color:${C.muted}">
    Questions? Just reply to this email, or write to <a href="mailto:${esc(o.supportEmail)}" style="color:${C.ink};font-weight:600">${esc(o.supportEmail)}</a>.
  </div>
</td></tr>
<tr><td align="center" style="padding:22px 10px 0;font-size:12px;line-height:1.7;color:#8a8785">
  ${footer(o.site)}
</td></tr>
</table></td></tr></table></body></html>`;
}

/** A company's look for emails sent on its behalf. `color` is already checked to be readable under white text. */
interface MailBrand { name: string; logoUrl: string | null; color: string }

// The company emails are plain business letters. Their blocks:
const para = (html: string, size = 15, color: string = C.ink) =>
  `<p style="margin:0 0 16px;font-size:${size}px;line-height:1.6;color:${color}">${html}</p>`;

const details = (rows: [string, string][]) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 16px">${rows
    .map(([k, v]) => `<tr><td style="padding:3px 18px 3px 0;vertical-align:top;white-space:nowrap;font-size:15px;line-height:1.5;color:${C.muted}">${esc(k)}</td><td style="padding:3px 0;vertical-align:top;font-size:15px;line-height:1.5;font-weight:600;color:${C.ink}">${esc(v)}</td></tr>`)
    .join("")}</table>`;

const action = (href: string, label: string, color: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 20px"><tr><td style="border-radius:6px;background:${color}"><a href="${href}" style="display:inline-block;padding:12px 22px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none">${label}</a></td></tr></table>`;

const textLink = (href: string, label: string) => `<a href="${href}" style="color:${C.ink};font-weight:600">${label}</a>`;

/**
 * The frame of a company's email: its logo (its name when it has none), the
 * letter, a sign-off and the help line. White, no banner, nothing of Klymb's
 * look.
 */
function letter(o: { preview: string; brand: MailBrand; blocks: string[]; signOff: string[]; help: string }) {
  const { brand } = o;
  const mark = brand.logoUrl
    ? `<img src="${esc(brand.logoUrl)}" height="40" alt="${esc(brand.name)}" style="display:block;border:0;height:40px;width:auto;font-size:18px;font-weight:700;color:${C.ink}">`
    : `<div style="font-size:20px;font-weight:700;color:${C.ink}">${esc(brand.name)}</div>`;
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"></head>
<body style="margin:0;background:#ffffff;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${C.ink}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.preview)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 16px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;text-align:left">
<tr><td style="padding:0 0 18px;border-bottom:1px solid ${C.line}">${mark}</td></tr>
<tr><td style="padding:24px 0 0">
${o.blocks.join("\n")}
${para(`Regards,<br>${o.signOff.map(esc).join("<br>")}`)}
</td></tr>
<tr><td style="padding:16px 0 0;border-top:1px solid ${C.line};font-size:13px;line-height:1.6;color:${C.muted}">${o.help}</td></tr>
</table></td></tr></table></body></html>`;
}

/** The receipt and welcome sent once a payment verifies. */
export function thankYouEmail(p: { name: string; trackName: string; amount: string; paymentId: string; siteUrl: string; supportEmail: string; /** False on a track sold with no "100% back" promise. */ refund?: boolean }) {
  const site = esc(p.siteUrl);
  const subject = `You're in: ${p.trackName} cohort`;
  const text = [
    `Hi ${p.name},`, "",
    `Thank you for joining the Klymb.ai ${p.trackName} cohort. Your payment is confirmed and your seat is reserved.`, "",
    `Amount paid: ${p.amount}`, `Payment ID: ${p.paymentId}`, "",
    "What happens next",
    `1. Sign in with this email at ${p.siteUrl}/learn`,
    `2. Day 1 opens as soon as you are enrolled. One real workplace problem a day, about 90 to 120 minutes.`,
    p.refund === false ? "3. Submit each day to open the next, through to interview prep on Days 29 and 30." : "3. Finish all 30 days and we refund 100% of your fee.", "",
    `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: `Payment confirmed. Your ${p.trackName} track is ready when you are.`,
    eyebrow: "Payment confirmed",
    title: `You're in, ${esc(p.name)}.`,
    intro: `Your seat on the <strong style="color:#fff">${esc(p.trackName)}</strong> cohort is reserved.`,
    sections: [
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line}">${row("Amount paid", p.amount)}${row("Payment ID", p.paymentId)}</table>${button(`${site}/learn`, "Open my dashboard")}`,
      `${sectionTitle("What happens next")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${step(1, "Sign in with this email", "Use Continue with Google on the sign-in page, with the same email you paid with.")}
        ${step(2, "Day 1 opens as soon as you are enrolled", "One real workplace problem a day, about 90 to 120 minutes. Your course also works offline.")}
        ${p.refund === false ? step(3, "Submit each day to open the next", "Four checkpoints along the way, then interview prep on Days 29 and 30.") : step(3, "Finish all 30 days, get 100% back", `Submit every day, defend the four checkpoints and both interview-prep days. <a href="${site}/refund-policy" style="color:${C.maroon}">How the refund works</a>`)}
      </table>`,
    ],
  });
  return { subject, html, text };
}

/** The receipt and welcome for System Design. Early access, so it says what is out and what is coming. */
export function sdReceiptEmail(p: { name: string; amount: string; paymentId: string; siteUrl: string; supportEmail: string; referral?: { link: string } | null }) {
  const site = esc(p.siteUrl);
  const subject = "You're in: System Design";
  const friends = `Get ${SD_REFERRAL.friends} friends to buy`;
  const referralLine = p.referral ? `${friends} with your link and we refund 100% of your fee. You keep the course.` : null;
  const text = [
    `Hi ${p.name},`, "",
    "Your System Design seat is confirmed. Your payment went through and every lesson that is out is open to you now.", "",
    `Amount paid: ${p.amount}`, `Payment ID: ${p.paymentId}`, "",
    "What happens next",
    `1. Open ${p.siteUrl}/learn/system-design and sign in with the Google account you paid with.`,
    `2. ${SD_ACCESS}`,
    `3. Finish on schedule and we refund 100% of your fee: one lesson a day, no missed days, and 70% or higher on the final assessment. Miss a day and you can keep learning, but the refund is gone. The conditions: ${p.siteUrl}/refund-policy`,
    ...(p.referral ? [`4. ${referralLine} Your link: ${p.referral.link}`] : []), "",
    `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: "Payment confirmed. Your System Design seat is ready.",
    eyebrow: "Payment confirmed",
    title: `You're in, ${esc(p.name)}.`,
    intro: `Your <strong style="color:#fff">System Design</strong> seat is confirmed.`,
    sections: [
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line}">${row("Amount paid", p.amount)}${row("Payment ID", p.paymentId)}</table>${button(`${site}/learn/system-design`, "Open the course")}`,
      `${sectionTitle("What happens next")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${step(1, "Sign in with the same Google account", "The account you paid with is the one that holds your seat.")}
        ${step(2, BUILT_LESSONS.length >= SD_TOTAL ? "Every lesson is open" : "This is early access", SD_ACCESS)}
        ${step(3, "Finish on schedule, get 100% back", `One lesson a day with no missed days, and 70% or higher on the final assessment. Miss a day and you can keep learning, but the refund is gone. <a href="${site}/refund-policy" style="color:${C.maroon}">How the refund works</a>`)}
        ${p.referral ? step(4, "Or get it back by referring friends", `${esc(referralLine!)} <a href="${esc(p.referral.link)}" style="color:${C.maroon}">Your link</a>`) : ""}
      </table>`,
    ],
  });
  return { subject, html, text };
}

/** The Data Analyst course receipt: the seat, how to start, and exactly what the interview needs. */
export function analystReceiptEmail(p: { name: string; amount: string; paymentId: string; siteUrl: string; supportEmail: string; promise: string; finishing: string; notAJob: string; refund: string }) {
  const site = esc(p.siteUrl);
  const subject = "You're in: Data Analyst course";
  const text = [
    `Hi ${p.name},`, "",
    "Your Data Analyst course seat is confirmed. Your payment went through and all 16 modules are open to you now.", "",
    `Amount paid: ${p.amount}`, `Payment ID: ${p.paymentId}`, "",
    "What happens next",
    `1. Open ${p.siteUrl}/courses/data-analyst and sign in with the Google account you paid with.`,
    "2. Read the modules in your own time. Your progress is saved.",
    `3. ${p.promise} ${p.finishing}`, "",
    p.notAJob, p.refund, "",
    `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: "Payment confirmed. The Data Analyst course is open.",
    eyebrow: "Payment confirmed",
    title: `You're in, ${esc(p.name)}.`,
    intro: `Your <strong style="color:#fff">Data Analyst course</strong> seat is confirmed.`,
    sections: [
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line}">${row("Amount paid", p.amount)}${row("Payment ID", p.paymentId)}</table>${button(`${site}/courses/data-analyst`, "Open the course")}`,
      `${sectionTitle("What happens next")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${step(1, "Sign in with the same Google account", "The account you paid with is the one that holds your seat.")}
        ${step(2, "Read at your own pace", "All 16 modules are open and your progress is saved.")}
        ${step(3, "Finish, then ask for your interview", `${esc(p.promise)} ${esc(p.finishing)}`)}
      </table><p style="color:${C.muted};font-size:13px;margin:16px 0 0">${esc(p.notAJob)} ${esc(p.refund)}</p>`,
    ],
  });
  return { subject, html, text };
}

export function subscriptionReceiptEmail(p: { name: string; amount: string; paymentId: string; siteUrl: string; supportEmail: string; refund: string }) {
  const site = esc(p.siteUrl);
  const subject = "You're in: Klymb All-Access";
  const text = [
    `Hi ${p.name},`, "",
    "Your Klymb All-Access subscription is confirmed. Every Klymb.ai course is open to you, and new courses open for you as they launch.", "",
    `Amount paid: ${p.amount}`, `Payment ID: ${p.paymentId}`, "",
    "What happens next",
    `1. Sign in at ${p.siteUrl}/courses with the Google account you paid with.`,
    "2. Your mentor will contact you on WhatsApp to plan your career path and the courses to take.",
    "3. Finish your recommended courses and we start placement support.", "",
    p.refund, "",
    `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: "Payment confirmed. Every Klymb.ai course is open to you.",
    eyebrow: "Payment confirmed",
    title: `You're in, ${esc(p.name)}.`,
    intro: `Your <strong style="color:#fff">Klymb All-Access</strong> subscription is active.`,
    sections: [
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line}">${row("Amount paid", p.amount)}${row("Payment ID", p.paymentId)}</table>${button(`${site}/courses`, "Browse your courses")}`,
      `${sectionTitle("What happens next")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${step(1, "Sign in with the same Google account", "The account you paid with is the one that holds your subscription.")}
        ${step(2, "Meet your mentor", "Your mentor will contact you on WhatsApp to plan your path and courses.")}
        ${step(3, "Finish, then get placement support", "Referrals, mock interviews and job leads once your recommended courses are done.")}
      </table><p style="color:${C.muted};font-size:13px;margin:16px 0 0">${esc(p.refund)}</p>`,
    ],
  });
  return { subject, html, text };
}

/** The Vibe Code to Production receipt: the seat, where the course is, and how it opens one day at a time. No refund promise: the course makes none. */
export function vibeReceiptEmail(p: { name: string; amount: string; paymentId: string; siteUrl: string; supportEmail: string; path: string }) {
  const site = esc(p.siteUrl);
  const url = `${p.siteUrl}${p.path}`;
  const subject = "You're in: Vibe Code to Production";
  const text = [
    `Hi ${p.name},`, "",
    "Your Vibe Code to Production seat is confirmed. Your payment went through and Day 0 is open to you now.", "",
    `Amount paid: ${p.amount}`, `Payment ID: ${p.paymentId}`, "",
    "What happens next",
    `1. Open ${url} and sign in with the Google account you paid with.`,
    "2. Start with Day 0: set up VibeKart and save your starting score. Each day opens the day after you pass the one before.",
    "3. Pass each module's assessment, and score 70 or more on Day 21's capstone, to earn your certificate.", "",
    `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: "Payment confirmed. Day 0 of Vibe Code to Production is open.",
    eyebrow: "Payment confirmed",
    title: `You're in, ${esc(p.name)}.`,
    intro: `Your <strong style="color:#fff">Vibe Code to Production</strong> seat is confirmed.`,
    sections: [
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line}">${row("Amount paid", p.amount)}${row("Payment ID", p.paymentId)}</table>${button(esc(url), "Open the course")}`,
      `${sectionTitle("What happens next")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${step(1, "Sign in with the same Google account", "The account you paid with is the one that holds your seat.")}
        ${step(2, "Start with Day 0", "Set up VibeKart and save your starting score. Each day opens the day after you pass the one before.")}
        ${step(3, "Earn your certificate", "Pass each module's assessment, and score 70 or more on Day 21's capstone.")}
      </table>`,
    ],
  });
  return { subject, html, text };
}

/** Sent once per lesson to learners waiting on it: the two-day rule is only fair if they hear it's out. */
export function sdLessonOutEmail(p: { name: string; day: number; title: string; refundable: boolean; midnight: string; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const subject = `Day ${p.day} is out`;
  const line = `Day ${p.day} of System Design is out: ${p.title}. Pass its check today or tomorrow to keep your streak${p.refundable ? " and your refund" : ""}. The day ends at ${p.midnight}.`;
  const text = [`Hi ${p.name},`, "", line, "", `${p.siteUrl}/learn/system-design`, "", `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai"].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: `Pass it today or tomorrow to keep your streak.`,
    eyebrow: "New lesson",
    title: `Day ${p.day} is out.`,
    intro: esc(line),
    sections: [button(`${site}/learn/system-design`, `Start Day ${p.day}`)],
  });
  return { subject, html, text };
}

/** Sent once, when someone's third friend buys. */
export function sdReferralEarnedEmail(p: { name: string; amount: string; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const subject = `You've earned your ${p.amount} back`;
  const line = `${SD_REFERRAL.friends} friends bought System Design with your link, so you've earned your ${p.amount} back. It reaches your original payment method within 14 working days. You keep the course.`;
  const text = [`Hi ${p.name},`, "", line, "", `The conditions: ${p.siteUrl}/refund-policy`, "", `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai"].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: `Your ${p.amount} is on its way back.`,
    eyebrow: "Referral reward",
    title: `Nice work, ${esc(p.name)}.`,
    intro: esc(line),
    sections: [button(`${site}/learn/system-design`, "Back to the course")],
  });
  return { subject, html, text };
}

/** Sent once, when a learner who finished on schedule claims their completion refund. */
export function sdRefundClaimedEmail(p: { name: string; amount: string; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const subject = "Your System Design refund is on its way";
  const line = `You finished System Design on schedule and claimed your ${p.amount} back. Once we've checked your completion, it reaches your original payment method within 14 working days. The course stays yours.`;
  const text = [`Hi ${p.name},`, "", line, "", `The conditions: ${p.siteUrl}/refund-policy`, "", `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai"].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: `Your ${p.amount} is on its way back.`,
    eyebrow: "Refund claimed",
    title: `Well done, ${esc(p.name)}.`,
    intro: esc(line),
    sections: [button(`${site}/learn/system-design`, "Back to the course")],
  });
  return { subject, html, text };
}

/** Sent once, when a learner's course certificate is issued: a link to it, not an attachment. */
export function certificateEmail(p: { name: string; courseTitle: string; id: string; certificateUrl: string; verifyUrl: string; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const subject = `Your ${p.courseTitle} certificate`;
  const line = `You completed ${p.courseTitle}, and your certificate is ready. Download it as a PDF or add it to your LinkedIn profile from its page.`;
  const check = `Anyone can check it's real at ${p.verifyUrl}`;
  const text = [`Hi ${p.name},`, "", line, "", `Your certificate: ${p.certificateUrl}`, `Certificate ID: ${p.id}`, check, "", `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai"].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: "Your certificate is ready to download and share.",
    eyebrow: "Certificate",
    title: `Congratulations, ${esc(p.name)}.`,
    intro: esc(line),
    sections: [
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${row("Course", p.courseTitle)}${row("Certificate ID", p.id)}</table>` +
        button(esc(p.certificateUrl), "View your certificate") +
        `<p style="margin:14px 0 0;font-size:13px;line-height:1.55;color:${C.muted}">Anyone can check it's real at <a href="${esc(p.verifyUrl)}" style="color:${C.ink}">${esc(p.verifyUrl.replace(/^https?:\/\//, ""))}</a>.</p>`,
    ],
  });
  return { subject, html, text };
}

/**
 * Sent once to a learner who passed before certificates existed: the team
 * issued it from the name on their account, which they can correct once.
 */
export function certificateCatchupEmail(p: { name: string; courseTitle: string; id: string; certificateUrl: string; verifyUrl: string; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const subject = `Your ${p.courseTitle} certificate is ready`;
  const line = `You passed ${p.courseTitle}, and we've now made certificates for everyone who finished. Yours is ready to download as a PDF and add to your LinkedIn profile.`;
  const fix = "We used the name on your Klymb account. If it isn't spelled the way you want it printed, you can correct it once on the certificate page.";
  const text = [`Hi ${p.name},`, "", line, "", fix, "", `Your certificate: ${p.certificateUrl}`, `Certificate ID: ${p.id}`, `Anyone can check it's real at ${p.verifyUrl}`, "", `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai"].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: "Your certificate is ready to download and share.",
    eyebrow: "Certificate",
    title: `Congratulations, ${esc(p.name)}.`,
    intro: esc(line),
    sections: [
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${row("Course", p.courseTitle)}${row("Certificate ID", p.id)}</table>` +
        button(esc(p.certificateUrl), "View your certificate") +
        `<p style="margin:14px 0 0;font-size:13px;line-height:1.55;color:${C.muted}">${esc(fix)}</p>` +
        `<p style="margin:10px 0 0;font-size:13px;line-height:1.55;color:${C.muted}">Anyone can check it's real at <a href="${esc(p.verifyUrl)}" style="color:${C.ink}">${esc(p.verifyUrl.replace(/^https?:\/\//, ""))}</a>.</p>`,
    ],
  });
  return { subject, html, text };
}

/** Sent once to every paid System Design learner when the learners' WhatsApp group opened. */
export function sdWhatsAppGroupEmail(p: { name: string; groupUrl: string; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const subject = "Join the System Design learners' WhatsApp group";
  const line = "There's now a WhatsApp group for everyone taking System Design Essentials. Ask doubts, share your designs and keep each other going on the daily lesson.";
  const text = [`Hi ${p.name},`, "", line, "", `Join here: ${p.groupUrl}`, "", "The link is also on the course page in the app.", "", `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai"].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: "Ask doubts and learn with the rest of the batch.",
    eyebrow: "System Design",
    title: "Join the learners' group.",
    intro: esc(line),
    sections: [button(esc(p.groupUrl), "Join the WhatsApp group"), `<p style="margin:0 0 16px;font-size:14px;line-height:1.55;color:${C.muted}">The link is also on the <a href="${site}/learn/system-design" style="color:${C.ink};font-weight:600">course page</a>.</p>`],
  });
  return { subject, html, text };
}

/** Sent once to each person who registers for the live webinar on /webinar. */
export function webinarConfirmationEmail(p: { name: string; title: string; date: string; time: string; paid?: string | null; groupUrl: string; calendarUrl: string; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const subject = `You're registered: ${p.title}, ${p.date}`;
  const line = `${p.paid ? `Thanks for your ${p.paid} payment. Your seat for the live webinar` : "Your seat for the free live webinar"} on ${p.title} is confirmed. Join the WhatsApp group now: the Google Meet link is shared there, and by email, on the day.`;
  const text = [
    `Hi ${p.name},`, "", line, "",
    `When: ${p.date}, ${p.time}`, "Where: Google Meet (link on the day)", "",
    `Join the WhatsApp group: ${p.groupUrl}`, `Add it to your calendar: ${p.calendarUrl}`, "",
    `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: `${p.date}, ${p.time}. Join the WhatsApp group for the link.`,
    eyebrow: p.paid ? "Live webinar" : "Free live webinar",
    title: "You're registered.",
    intro: esc(line),
    sections: [
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${row("Webinar", p.title)}${row("Date", p.date)}${row("Time", p.time)}${row("Where", "Google Meet, link on the day")}</table>`,
      button(esc(p.groupUrl), "Join the WhatsApp group"),
      `<p style="margin:0 0 16px;font-size:14px;line-height:1.55;color:${C.muted}"><a href="${esc(p.calendarUrl)}" style="color:${C.ink};font-weight:600">Add it to Google Calendar</a> so you don't miss it.</p>`,
    ],
  });
  return { subject, html, text };
}

/** The Google Meet link, sent on the day to everyone registered for the live webinar (from /admin/webinars). */
export function webinarLiveEmail(p: { name: string; title: string; date: string; time: string; start: string; early: string; paid?: boolean; meetUrl: string; agenda: readonly (readonly [string, string])[]; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const subject = `Today at ${p.start}: ${p.title}. Your Google Meet link`;
  const line = `Your ${p.paid ? "" : "free "}Klymb.ai webinar is today, ${p.date}, ${p.time}. Join from the link below. Please join 5 minutes early, around ${p.early}.`;
  const tips = ["A laptop is best, so you can see the diagrams clearly.", "Keep a notebook ready, and bring your questions.", "No experience needed."];
  const text = [
    `Hi ${p.name},`, "", line, "",
    `Join here: ${p.meetUrl}`, "",
    "What we'll do together:", ...p.agenda.map(([t]) => `- ${t}`), "",
    ...tips, "",
    `Questions? Reply to this email or write to ${p.supportEmail}.`, "", `See you at ${p.start}!`, "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: `Starts at ${p.start}. Join here: ${p.meetUrl}`,
    eyebrow: p.paid ? "Live webinar" : "Free live webinar",
    title: `Starts at ${p.start} today.`,
    intro: esc(line),
    sections: [
      button(esc(p.meetUrl), "Join on Google Meet"),
      `<p style="margin:0 0 16px;font-size:14px;line-height:1.55;color:${C.muted}">Or open <a href="${esc(p.meetUrl)}" style="color:${C.ink};font-weight:600">${esc(p.meetUrl)}</a></p>`,
      `<p style="margin:0 0 6px;font-size:14px;font-weight:700;color:${C.ink}">What we'll do together</p><p style="margin:0 0 16px;font-size:14px;line-height:1.7;color:${C.ink}">${p.agenda.map(([t], i) => `${i + 1}. ${esc(t)}`).join("<br>")}</p>`,
      `<p style="margin:0 0 16px;font-size:14px;line-height:1.55;color:${C.muted}">${tips.map(esc).join("<br>")}</p>`,
    ],
  });
  return { subject, html, text };
}

/** Sent when someone applies for the sales internship on /internship. */
export function internshipApplicationEmail(p: { name: string; starts: string; months: number; hours: string; pay: string; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const subject = "We got your application: Growth & Community Intern at Klymb.ai";
  const line = `Thanks for applying to be a Growth & Community Intern at Klymb.ai. We read every application and call the people we shortlist for a short chat. If you're shortlisted, we'll reach you on WhatsApp or email within a few days.`;
  const work = "The work is reaching out to people, telling them about Klymb.ai, and promoting and selling our courses and subscription.";
  const text = [
    `Hi ${p.name},`, "", line, "", work, "",
    `Starts: ${p.starts}`, `Length: ${p.months} months`, `Time: ${p.hours}`, `Pay: ${p.pay}`, "",
    `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: "Thanks for applying. Shortlisted applicants get a short call.",
    eyebrow: "Growth & Community Intern",
    title: "Application received.",
    intro: esc(line),
    sections: [
      `<p style="margin:0 0 16px;font-size:14px;line-height:1.55;color:${C.muted}">${esc(work)}</p>`,
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${row("Starts", p.starts)}${row("Length", `${p.months} months`)}${row("Time", p.hours)}${row("Pay", p.pay)}</table>`,
      button(`${site}/internship`, "See the internship"),
    ],
  });
  return { subject, html, text };
}

/** Sent when the team shortlists an internship application: a call is coming. */
export function internshipShortlistEmail(p: { name: string; starts: string; hours: string; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const subject = "You're shortlisted: Growth & Community Intern at Klymb.ai";
  const line = "Good news: you're shortlisted for the Growth & Community Intern role at Klymb.ai. Someone from our team will call you on WhatsApp in the next few days for a short chat, around 10 minutes.";
  const text = [
    `Hi ${p.name},`, "", line, "",
    "Keep your phone handy, and reply to this email if there's a time that suits you better.", "",
    `The internship starts on ${p.starts} and needs ${p.hours}.`, "",
    `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: "We'll call you on WhatsApp for a short chat.",
    eyebrow: "Growth & Community Intern",
    title: "You're shortlisted.",
    intro: esc(line),
    sections: [
      `<p style="margin:0 0 16px;font-size:14px;line-height:1.55;color:${C.muted}">Keep your phone handy, and reply to this email if there's a time that suits you better. The internship starts on ${esc(p.starts)} and needs ${esc(p.hours)}.</p>`,
    ],
  });
  return { subject, html, text };
}

/** Sent when the team accepts an internship application: their link and how to start. */
export function internshipWelcomeEmail(p: { name: string; email: string; link: string | null; starts: string; months: number; hours: string; pay: string; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const subject = "Welcome aboard: you're a Growth & Community Intern at Klymb.ai";
  const line = `Welcome to the team! You're joining Klymb.ai as a Growth & Community Intern for ${p.months} months, starting ${p.starts}, ${p.hours}. Your pay is ${p.pay}. The performance-based part is added up and paid after the end of each month.`;
  const signIn = `${p.siteUrl}/sales`;
  const text = [
    `Hi ${p.name},`, "", line, "",
    ...(p.link ? [`Your personal link: ${p.link}`, "Share it with people who'd benefit from our courses. Anyone who buys within 30 days of opening it counts as yours.", ""] : ["Your personal link will be shared with you shortly.", ""]),
    `Your dashboard: ${signIn}`, `Sign in with Google using ${p.email}. The Earnings tab shows your link, how many people opened it, your sales and what you've earned.`, "",
    `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: p.link ? `Your personal link: ${p.link}` : "Welcome to the Klymb.ai team.",
    eyebrow: "Growth & Community Intern",
    title: "Welcome to the team.",
    intro: esc(line),
    sections: [
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${p.link ? row("Your link", p.link) : ""}${row("Starts", p.starts)}${row("Length", `${p.months} months`)}${row("Time", p.hours)}${row("Pay", p.pay)}</table>`,
      p.link ? `<p style="margin:0 0 16px;font-size:14px;line-height:1.55;color:${C.muted}">Share your link with people who'd benefit from our courses. Anyone who buys within 30 days of opening it counts as yours.</p>` : "",
      button(`${site}/sales`, "Open your dashboard"),
      `<p style="margin:0 0 16px;font-size:14px;line-height:1.55;color:${C.muted}">Sign in with Google using <strong>${esc(p.email)}</strong>. The Earnings tab shows your link, how many people opened it, your sales and what you've earned.</p>`,
    ],
  });
  return { subject, html, text };
}

/** An announcement an owner posted for System Design learners, when they ticked "Also email". */
export function sdAnnouncementEmail(p: { name: string; title: string; body: string; link: { url: string; label: string } | null; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const app = `${p.siteUrl}/learn/system-design`;
  const text = [`Hi ${p.name},`, "", p.body, "", ...(p.link ? [`${p.link.label}: ${p.link.url}`, ""] : []), `Open the course: ${app}`, "", `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai"].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: p.body.slice(0, 90),
    eyebrow: "System Design",
    title: esc(p.title),
    intro: esc(p.body).replace(/\n/g, "<br>"),
    sections: [p.link ? button(esc(p.link.url), esc(p.link.label)) : button(`${site}/learn/system-design`, "Open the course")],
  });
  return { subject: p.title, html, text };
}

/** Sent once, on a new registration: a welcome, what the 30 days hold, and how to confirm the seat. */
export function welcomeEmail(p: { name: string; trackName: string; becomes: string; price: string; free?: boolean; /** Paid before Day 1: no free day, no refund promise. */ payFirst?: boolean; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const subject = `Welcome to Klymb.ai, ${p.name}`;
  const text = [
    `Hi ${p.name},`, "",
    `Welcome to Klymb.ai. Your place on the ${p.trackName} track (heading to ${p.becomes}) is reserved.`, "",
    p.free ? `Start Day 1: ${p.siteUrl}/learn` : p.payFirst ? `Pay ${p.price} once to open all 30 days: ${p.siteUrl}/learn. Already paid? Your course is open there.` : `Day 1 is free: start now at ${p.siteUrl}/learn. Unlock Days 2 to 30 for ${p.price}, 100% back when you complete all 30 days: ${p.siteUrl}/pay`,
    p.payFirst ? "Start any day: Day 1 opens as soon as you pay." : "Start any day: Day 1 opens as soon as you are enrolled.", "",
    "Your 30 days",
    "Week 1-4: one real workplace problem a day, about 90 to 120 minutes.",
    "Days 7, 14, 21, 28: a checkpoint you defend on camera.",
    "Days 29-30: interview prep on the most-asked questions.", "",
    "One small thing: reply to this email with a quick \"hi\". It keeps our reminders out of your spam folder.", "",
    `Sign in any time with this email: ${p.siteUrl}/learn`, "",
    `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: p.free ? `Your ${p.trackName} place is ready. Day 1 is open.` : p.payFirst ? `Your ${p.trackName} registration is saved. Pay once to open Day 1.` : `Your ${p.trackName} place is ready. Day 1 is free: start today.`,
    eyebrow: "Welcome to Klymb.ai",
    title: `Glad you're here, ${esc(p.name)}.`,
    intro: `Your place on the <strong style="color:#fff">${esc(p.trackName)}</strong> track is reserved. Thirty days from now, you'll have the work to prove you're ready for <strong style="color:#fff">${esc(p.becomes)}</strong>.`,
    sections: [
      p.free
        ? `${sectionTitle("Start when you're ready")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line}">${row("Track", p.trackName)}${row("Starts", "Any day you choose")}</table>${button(`${site}/learn`, "Start Day 1")}`
        : p.payFirst
        ? `${sectionTitle("Open your course")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line}">${row("Track", p.trackName)}${row("All 30 days", `${p.price}, one payment`)}</table>${button(`${site}/learn`, "Open my course")}`
        : `${sectionTitle("Day 1 is free")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line}">${row("Track", p.trackName)}${row("Day 1", "Free, open now")}${row("Days 2 to 30", `${p.price} · 100% back when you complete`)}</table>${button(`${site}/learn`, "Start Day 1 free")}`,
      `${sectionTitle("Your 30 days")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${step(1, "One real problem a day", "About 90 to 120 minutes, built around the work this role actually does. Works offline too.")}
        ${step(2, "Four checkpoints you defend", "On Days 7, 14, 21 and 28 you defend your work on camera.")}
        ${step(3, "Interview prep", "Days 29 and 30: practise the most-asked questions for your role, so you walk into the real one ready.")}
      </table>
      <div style="margin:4px 0 18px;padding:14px 16px;border-radius:12px;background:${C.paper};font-size:13px;line-height:1.6;color:${C.ink}"><strong>One small thing:</strong> reply to this email with a quick “hi”. It tells your inbox we are someone you know, so your daily reminders and receipt never land in spam.</div>
      <div style="font-size:13px;line-height:1.6;color:${C.muted};margin:4px 0 12px">Sign in any time at <a href="${site}/learn" style="color:${C.maroon};font-weight:600">klymb.ai/learn</a> with this email, using Continue with Google.</div>`,
    ],
  });
  return { subject, html, text };
}

/** The welcome for a 60-day challenge: no checkpoints or interview prep, a task a day in public and a weekly quiz. */
/** `opensOn` ("5 December") is set while the challenge takes enrolments but has not opened. */
export function challengeWelcomeEmail(p: { name: string; challengeName: string; siteUrl: string; supportEmail: string; opensOn?: string; /** The learners' WhatsApp group, for a challenge that has one. */ group?: string; /** The challenge page, where the share kit is. */ sharePath?: string }) {
  const site = esc(p.siteUrl);
  const subject = `Welcome to Klymb.ai, ${p.name}`;
  const text = [
    `Hi ${p.name},`, "",
    `Welcome to Klymb.ai. You're on the ${p.challengeName} 60-day challenge.`, "",
    ...(p.opensOn
      ? [`You're enrolled. Day 1 opens on ${p.opensOn} at 12:00 AM India time, and each day opens once the one before is in.`]
      : [`Start Day 1: ${p.siteUrl}/learn`, "Start any day: Day 1 opens as soon as you are enrolled, and each day opens once the one before is in."]), "",
    "Your 60 days",
    "One scoped task a day, usually under an hour.",
    "Push the work to GitHub and post about it on LinkedIn: both links are your submission.",
    "A short quiz at the end of every week, marked straight away.", "",
    ...(p.group
      ? ["Join the WhatsApp group", `Updates, help and other learners: ${p.group}`, "",
        "Tell your network you're joining", `Make your "I'm joining" poster and post it on LinkedIn and in the group. The prompt and caption are here: ${p.siteUrl}${p.sharePath ?? "/dashboard"}`, ""]
      : []),
    "One small thing: reply to this email with a quick \"hi\". It keeps our reminders out of your spam folder.", "",
    `Sign in any time with this email: ${p.siteUrl}/learn`, "",
    `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: `You're on the ${p.challengeName} challenge. Day 1 ${p.opensOn ? `opens on ${p.opensOn}` : "is open"}.`,
    eyebrow: "Welcome to Klymb.ai",
    title: `Glad you're here, ${esc(p.name)}.`,
    intro: `You're on the <strong style="color:#fff">${esc(p.challengeName)}</strong> 60-day challenge. Sixty days from now, you'll have sixty days of public, dated work to show for it.`,
    sections: [
      `${sectionTitle(p.opensOn ? "You're enrolled" : "Start when you're ready")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line}">${row("Challenge", p.challengeName)}${row("Starts", p.opensOn ? `${p.opensOn}, 12:00 AM India time` : "Any day you choose")}</table>${button(`${site}/learn`, p.opensOn ? "See your challenge" : "Start Day 1")}`,
      `${sectionTitle("Your 60 days")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${step(1, "One task a day", "Scoped to usually under an hour. Each day opens once the one before is submitted.")}
        ${step(2, "Built in public", "Push the work to your GitHub repository and post about it on LinkedIn. Both links are your submission.")}
        ${step(3, "A quiz every week", "A short multiple-choice quiz at the end of each week, marked straight away with the reasons.")}
      </table>
      ${p.group ? `${sectionTitle("Join the WhatsApp group")}<div style="font-size:14px;line-height:1.6;color:${C.ink};margin:0 0 4px">Updates, help and other learners, all in one place.</div>${button(esc(p.group), "Join the WhatsApp group")}
      <div style="height:22px"></div>${sectionTitle("Tell your network you're joining")}<div style="font-size:14px;line-height:1.6;color:${C.ink};margin:0 0 4px">Turn a photo into an “I’m joining” poster with ChatGPT or Gemini, then post it on LinkedIn and in the group. The prompt and the caption are ready to copy.</div>${button(`${site}${esc(p.sharePath ?? "/dashboard")}`, "Get the poster prompt")}<div style="height:18px"></div>` : ""}
      <div style="margin:4px 0 18px;padding:14px 16px;border-radius:12px;background:${C.paper};font-size:13px;line-height:1.6;color:${C.ink}"><strong>One small thing:</strong> reply to this email with a quick “hi”. It tells your inbox we are someone you know, so your daily reminders never land in spam.</div>
      <div style="font-size:13px;line-height:1.6;color:${C.muted};margin:4px 0 12px">Sign in any time at <a href="${site}/learn" style="color:${C.maroon};font-weight:600">klymb.ai/learn</a> with this email, using Continue with Google.</div>`,
    ],
  });
  return { subject, html, text };
}

/**
 * For someone enrolled directly (invite-only or free tracks): no form, no
 * payment. Says how to sign in and set up, with track-specific steps.
 */
export function inviteEmail(p: { name: string; email: string; trackName: string; repoName: string; setup: { title: string; body: string }[]; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const subject = `You're in: ${p.trackName} on Klymb.ai`;
  const steps = [
    { title: "Sign in", body: `Open ${p.siteUrl}/learn and choose Continue with Google using ${p.email}. It must be this exact account.` },
    { title: "Create your course repository", body: `On GitHub, create a public repository named ${p.repoName}. Every artifact you produce goes here, and your submissions link to it.` },
    { title: "Add GitHub and LinkedIn to your dashboard", body: "Both are needed before you can submit Day 1: submitted links are checked to be yours." },
    ...p.setup,
  ];
  const text = [
    `Hi ${p.name},`, "",
    `You now have access to the ${p.trackName} course on Klymb.ai.`, "",
    "Getting set up",
    ...steps.map((s, i) => `${i + 1}. ${s.title}: ${s.body}`), "",
    `Start here: ${p.siteUrl}/learn`, "",
    "One small thing: reply to this email with a quick \"hi\". It keeps our reminders out of your spam folder.", "",
    `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: `Your ${p.trackName} access is ready. Here's how to set up in 10 minutes.`,
    eyebrow: "Access granted",
    title: `You're in, ${esc(p.name)}.`,
    intro: `You now have access to the <strong style="color:#fff">${esc(p.trackName)}</strong> course on Klymb.ai. Day 1 is open today.`,
    sections: [
      `${sectionTitle("Getting set up")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${steps.map((s, i) => step(i + 1, esc(s.title), esc(s.body))).join("")}
      </table>${button(`${site}/learn`, "Start Day 1")}`,
      `<div style="margin:4px 0 18px;padding:14px 16px;border-radius:12px;background:${C.paper};font-size:13px;line-height:1.6;color:${C.ink}"><strong>One small thing:</strong> reply to this email with a quick “hi”. It tells your inbox we are someone you know, so your daily reminders never land in spam.</div>`,
    ],
  });
  return { subject, html, text };
}

/**
 * A company member's sign-in code. The code stays out of the subject and
 * preview, so it doesn't show on a locked phone's notifications.
 */
export function signInCodeEmail(p: { code: string; minutes: number; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const subject = "Your Klymb.ai sign-in code";
  const text = [
    "Your Klymb.ai sign-in code is:", "", p.code, "",
    `It works once and expires in ${p.minutes} minutes.`,
    "If you didn't ask for it, you can ignore this email: nobody can sign in without the code.", "",
    "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: "Here is the code you asked for.",
    eyebrow: "Sign in",
    title: "Your sign-in code",
    intro: `Enter this code on the sign-in page. It works once and expires in ${p.minutes} minutes.`,
    sections: [
      `<div style="margin:6px 0 18px;padding:18px;border-radius:12px;background:${C.paper};text-align:center;font-size:34px;font-weight:900;letter-spacing:10px;color:${C.ink};font-family:ui-monospace,Menlo,Consolas,monospace">${esc(p.code)}</div>
      <div style="font-size:13px;line-height:1.6;color:${C.muted};margin:4px 0 12px">If you didn't ask for this code, you can ignore this email: nobody can sign in without it.</div>`,
    ],
  });
  return { subject, html, text };
}

/** A short branded note: a heading, an intro, numbered points and an optional button. */
export function noteEmail(p: { subject: string; preview: string; eyebrow: string; title: string; intro: string; heading: string; points: { title: string; body: string }[]; cta?: { href: string; label: string }; closing?: string; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const text = [
    p.intro, "", p.heading,
    ...p.points.map((s, i) => `${i + 1}. ${s.title}: ${s.body}`), "",
    ...(p.cta ? [`${p.cta.label}: ${p.cta.href}`, ""] : []),
    ...(p.closing ? [p.closing, ""] : []),
    "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail, preview: esc(p.preview), eyebrow: esc(p.eyebrow), title: esc(p.title), intro: esc(p.intro),
    sections: [
      `${sectionTitle(esc(p.heading))}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${p.points.map((s, i) => step(i + 1, esc(s.title), esc(s.body))).join("")}
      </table>${p.cta ? button(esc(p.cta.href), esc(p.cta.label)) : ""}`,
      ...(p.closing ? [`<div style="font-size:14px;line-height:1.7;color:${C.ink};margin:4px 0 12px">${esc(p.closing)}</div>`] : []),
    ],
  });
  return { subject: p.subject, html, text };
}

/** `hex` moved toward `to` by `t` (0..1), as #rrggbb. */
function mixHex(hex: string, to: string, t: number) {
  const a = hex.replace("#", ""), b = to.replace("#", "");
  const ch = (i: number) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0");
  return `#${ch(0)}${ch(2)}${ch(4)}`;
}

/**
 * The welcome email for a new company member (user, 2 Dec 2026: "normal text,
 * professional"): a tinted page, a header in the company's colour, the
 * account details, three numbered steps and one button. Tables and inline
 * styles only, so it holds in Gmail and Outlook; gradients and rounded
 * corners fall back to flat.
 */
function welcomeCard(o: {
  site: string; brand: MailBrand; accent: string; preview: string; title: string; subtitle: string;
  greeting: string; intro: string; details: [string, string][]; steps: string[]; setupUrl: string; notice: string;
  signOff: string; help: string;
}) {
  const a = o.accent;
  const deep = mixHex(a, "#000000", 0.35);
  const page = mixHex(a, "#ffffff", 0.93);
  const soft = mixHex(a, "#ffffff", 0.9);
  const light = mixHex(a, "#ffffff", 0.8);
  const name = esc(o.brand.name);
  const font = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

  const mark = o.brand.logoUrl
    ? `<img src="${esc(o.brand.logoUrl)}" height="28" alt="${name}" style="display:block;border:0;height:28px;width:auto">`
    : `<span style="font-size:15px;font-weight:700;color:${deep}">${name}</span>`;

  const rows = o.details.map(([k, v], i) =>
    `<tr><td style="padding:10px 16px 10px 0;font-size:14px;color:${C.muted};white-space:nowrap;vertical-align:top;${i ? `border-top:1px solid ${light};` : ""}">${esc(k)}</td><td style="padding:10px 0;font-size:14px;font-weight:600;color:${C.ink};word-break:break-all;vertical-align:top;${i ? `border-top:1px solid ${light};` : ""}">${esc(v)}</td></tr>`).join("");

  const steps = o.steps.map((s, i) =>
    `<tr><td style="padding:0 14px 14px 0;vertical-align:top;width:28px"><div style="width:28px;height:28px;border-radius:14px;background:${a};color:#ffffff;font-size:13px;font-weight:700;line-height:28px;text-align:center">${i + 1}</div></td><td style="padding:4px 0 14px;font-size:15px;line-height:1.5;color:${C.ink};vertical-align:top">${esc(s)}</td></tr>`).join("");

  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"></head>
<body style="margin:0;padding:0;background:${page};font-family:${font};color:${C.ink}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.preview)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${page};padding:32px 12px 40px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;text-align:left">

<tr><td style="background:${a};background-image:linear-gradient(135deg,${a} 0%,${deep} 100%);border-radius:16px 16px 0 0;padding:26px 32px 30px">
  <span style="display:inline-block;background:#ffffff;border-radius:8px;padding:8px 14px">${mark}</span>
  <div style="margin-top:26px;font-size:28px;line-height:1.2;font-weight:700;color:#ffffff">${esc(o.title)}</div>
  <div style="margin-top:8px;font-size:15px;line-height:1.5;color:${mixHex(a, "#ffffff", 0.82)}">${esc(o.subtitle)}</div>
</td></tr>

<tr><td style="background:#ffffff;padding:28px 32px 6px">
  <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:${C.ink}">${esc(o.greeting)}</p>
  <p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:${C.ink}">${esc(o.intro)}</p>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${soft};border-radius:10px"><tr><td style="padding:6px 18px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
  </td></tr></table>
</td></tr>

<tr><td style="background:#ffffff;padding:24px 32px 4px">
  <div style="font-size:16px;font-weight:700;color:${C.ink};margin-bottom:14px">To get started</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${steps}</table>
</td></tr>

<tr><td style="background:#ffffff;padding:8px 32px 4px">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:8px;background:${a}">
    <a href="${o.setupUrl}" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none">Set up your account</a>
  </td></tr></table>
  <p style="margin:14px 0 0;font-size:13px;line-height:1.5;color:${C.muted}">${esc(o.notice)}</p>
</td></tr>

<tr><td style="background:#ffffff;border-radius:0 0 16px 16px;padding:24px 32px 28px">
  <p style="margin:0;font-size:15px;line-height:1.6;color:${C.ink}">Kind regards,<br>${esc(o.signOff)}</p>
  <div style="margin-top:20px;padding-top:16px;border-top:1px solid ${C.line};font-size:13px;line-height:1.6;color:${C.muted}">${o.help}</div>
</td></tr>

<tr><td align="center" style="padding:20px 10px 0;font-size:12px;color:${C.muted}">Powered by ${wordmark(o.site, C.ink)}</td></tr>
</table></td></tr></table></body></html>`;
}

/**
 * The welcome for a new company member ("set up your account"), in the company's look: their
 * logo and name in the header, their color where it is readable, and their
 * name in the sender. The verified sending address stays unchanged.
 */
export function companyInviteEmail(p: { email: string; name: string | null; role: "admin" | "employee"; company: CompanyBrand; setupUrl: string; resend?: boolean; siteUrl: string; supportEmail: string }) {
  const company = p.company.name;
  const accent = readableBrandColor(p.company.brandColor) ?? C.maroon;
  // Emails need an absolute address; a logo served by Klymb arrives as a path.
  const logoUrl = p.company.logoUrl?.startsWith("/") ? `${p.siteUrl}${p.company.logoUrl}` : p.company.logoUrl;
  const brand: MailBrand = { name: company, logoUrl, color: accent };
  // A one-time link (0112): getting this email proves the mailbox, so no code is asked for.
  const setup = p.setupUrl;
  // Questions about the workspace go to the company's own contact when it has published one.
  const help = p.company.supportEmail
    ? `Questions? Write to ${p.company.supportEmail}${p.company.supportText ? ` (${p.company.supportText})` : ""}. For trouble with Klymb itself, write to ${p.supportEmail}.`
    : `Questions? Reply to this email or write to ${p.supportEmail}.`;

  const subject = p.resend ? `Reminder: set up your ${company} account` : `Invitation to set up your ${company} account`;
  const intro = p.role === "admin"
    ? `You have been added as an administrator of the ${company} workspace on Klymb. From there you can invite your team, assign courses and follow everyone's progress.`
    : `${company} has invited you to its learning workspace on Klymb, where you can access the courses assigned to you and track your progress.`;
  const steps = [
    "Select Set up your account below.",
    "Choose a password.",
    "You will be signed in to your workspace. Next time, sign in with your work email and password.",
  ];
  const notice = "For your security, this link is personal and can be used once within 7 days.";
  const signOff = `The ${company} team`;
  const greeting = p.name ? `Dear ${p.name},` : "Hello,";
  const details: [string, string][] = [
    ...(p.name ? [["Name", p.name] as [string, string]] : []),
    ["Work email", p.email],
    ["Organisation", company],
    ["Role", p.role === "admin" ? "Administrator" : "Learner"],
  ];
  const text = [
    greeting, "",
    intro, "",
    ...details.map(([k, v]) => `${k}: ${v}`), "",
    "To get started:",
    ...steps.map((s, i) => `${i + 1}. ${s}`), "",
    `Set up your account: ${setup}`,
    notice, "",
    "Kind regards,", signOff, "",
    help,
  ].join("\n");
  const html = welcomeCard({
    site: p.siteUrl, brand, accent,
    preview: p.role === "admin" ? `Your ${company} workspace is ready to set up.` : `${company} has invited you to set up your account.`,
    title: `Welcome to ${company}`,
    subtitle: p.role === "admin" ? "Your administrator account is ready to set up." : "Your account is ready to set up.",
    greeting, intro, details, steps, setupUrl: setup, notice, signOff,
    help: p.company.supportEmail
      ? `Questions about your workspace? Write to ${textLink(`mailto:${esc(p.company.supportEmail)}`, esc(p.company.supportEmail))}${p.company.supportText ? ` (${esc(p.company.supportText)})` : ""}.`
      : esc(help),
  });
  return { subject, html, text, fromName: inviteSenderName(company) };
}

/**
 * A nudge from a company to someone it assigned a course to (Upskill, user
 * 26 Nov): where they are, what's next, the due date when there is one, and
 * one button back into the course. In the company's look, from "<Company> via
 * the company name, like the invite.
 */
export function upskillReminderEmail(p: {
  name: string | null; course: string; company: CompanyBrand; passed: number; total: number;
  next: string | null; dueOn: string | null; courseUrl: string; siteUrl: string; supportEmail: string;
}) {
  const company = p.company.name;
  const accent = readableBrandColor(p.company.brandColor) ?? C.maroon;
  const logoUrl = p.company.logoUrl?.startsWith("/") ? `${p.siteUrl}${p.company.logoUrl}` : p.company.logoUrl;
  const brand: MailBrand = { name: company, logoUrl, color: accent };
  const started = p.passed > 0;
  const subject = started ? `Reminder: continue ${p.course}` : `Reminder: start ${p.course}`;
  const intro = started
    ? `This is a reminder to continue ${p.course}, assigned to you by ${company}. You have completed ${p.passed} of ${p.total} lessons.`
    : `This is a reminder that ${company} has assigned you the course ${p.course}. Your first lesson is ready.`;
  const rows: [string, string][] = [
    ...(p.next ? [["Next lesson", p.next] as [string, string]] : []),
    ...(p.dueOn ? [["Due date", p.dueOn] as [string, string]] : []),
  ];
  const how = "Sign in with the email address this message was sent to. You will find the course under Upskill.";
  const label = started ? "Continue the course" : "Start the course";
  const greeting = p.name ? `Dear ${p.name},` : "Hello,";
  const help = p.company.supportEmail ? `Questions? Write to ${p.company.supportEmail}.` : `Questions? Reply to this email or write to ${p.supportEmail}.`;
  const text = [
    greeting, "", intro, "",
    ...(rows.length ? [...rows.map(([k, v]) => `${k}: ${v}`), ""] : []),
    how, "",
    `${label}: ${p.courseUrl}`, "", "Regards,", company, "", help,
  ].join("\n");
  const html = letter({
    brand, preview: intro,
    blocks: [
      para(esc(greeting)),
      para(esc(intro)),
      ...(rows.length ? [details(rows)] : []),
      para(how),
      action(esc(p.courseUrl), label, accent),
    ],
    signOff: [company],
    help: esc(help),
  });
  return { subject, html, text, fromName: inviteSenderName(company) };
}

/**
 * The Monday summary for a company's admins (user, 4 Dec 2026): how many have
 * signed in, who is active, and the few people who need a nudge, with a link
 * to Insights. Counts and names of their own colleagues only.
 */
export function companyWeeklySummaryEmail(p: {
  name: string | null; company: CompanyBrand; weekOf: string;
  people: number; joined: number; activeThisWeek: number; completed: number;
  attention: { who: string; why: string }[]; attentionTotal: number;
  insightsUrl: string; siteUrl: string; supportEmail: string;
}) {
  const company = p.company.name;
  const accent = readableBrandColor(p.company.brandColor) ?? C.maroon;
  const logoUrl = p.company.logoUrl?.startsWith("/") ? `${p.siteUrl}${p.company.logoUrl}` : p.company.logoUrl;
  const brand: MailBrand = { name: company, logoUrl, color: accent };
  const subject = `${company}: ${p.joined} of ${p.people} signed in, ${p.activeThisWeek} active this week`;
  const intro = `Here is how your people got on in the week of ${p.weekOf}.`;
  const rows: [string, string][] = [
    ["Signed in", `${p.joined} of ${p.people}`],
    ["Active this week", String(p.activeThisWeek)],
    ["Completed a course", String(p.completed)],
    ["Need a nudge", String(p.attentionTotal)],
  ];
  const more = p.attentionTotal > p.attention.length ? `…and ${p.attentionTotal - p.attention.length} more on Insights.` : null;
  const greeting = p.name ? `Dear ${p.name},` : "Hello,";
  const help = `You get this because you are an admin of ${company} on Klymb. Turn it off on the Insights page. Questions? Write to ${p.supportEmail}.`;
  const text = [
    greeting, "", intro, "",
    ...rows.map(([k, v]) => `${k}: ${v}`), "",
    ...(p.attention.length ? ["Need a nudge:", ...p.attention.map((a) => `- ${a.who}: ${a.why}`), ...(more ? [more] : []), ""] : []),
    `Open Insights: ${p.insightsUrl}`, "", "Regards,", "Klymb.ai", "", help,
  ].join("\n");
  const html = letter({
    brand, preview: subject,
    blocks: [
      para(esc(greeting)),
      para(esc(intro)),
      details(rows),
      ...(p.attention.length ? [
        para("<strong>Need a nudge</strong>", 15),
        details(p.attention.map((a) => [a.who, a.why])),
        ...(more ? [para(esc(more), 13, C.muted)] : []),
      ] : []),
      action(esc(p.insightsUrl), "Open Insights", accent),
    ],
    signOff: ["Klymb.ai"],
    help: esc(help),
  });
  return { subject, html, text, fromName: inviteSenderName(company) };
}

/**
 * An external candidate's invitation or an employee's assigned assessment,
 * plus follow-up emails (a reminder, a new link, a new time). Always says
 * three things apart: when the batch opens, the last moment to start, and
 * how long they have once they start. Times are written in the batch's time
 * zone, named.
 */
export function candidateInviteEmail(p: {
  kind: "invite" | "reminder" | "auto_reminder" | "new_link" | "extension";
  name: string;
  email: string;
  company: CompanyBrand;
  title: string;
  role: string;
  /** Internal assessments are assigned to employees; external ones invite candidates. */
  internal: boolean;
  /** "Thu 4 Dec 2026, 10:00 am India Standard Time" */
  opens: string;
  lastStart: string;
  allowed: string;
  opened: boolean;
  link: string;
  prep: { course: string; url: string; until: string } | null;
  /** "Add the deadline to Google Calendar"; null once the deadline has passed. */
  calendarUrl: string | null;
  siteUrl: string;
  supportEmail: string;
  /**
   * The company's own words for the invitation (U06a), variables already
   * filled in: replaces the subject and the opening line. The times, the
   * link button, the prep course and the help lines are always added.
   */
  template?: { subject: string; body: string } | null;
}) {
  const company = p.company.name;
  const accent = readableBrandColor(p.company.brandColor) ?? C.maroon;
  const logoUrl = p.company.logoUrl?.startsWith("/") ? `${p.siteUrl}${p.company.logoUrl}` : p.company.logoUrl;
  const brand: MailBrand = { name: company, logoUrl, color: accent };
  const what = p.internal ? "your assigned assessment" : `the ${p.role} assessment`;

  const named = p.internal ? p.title : p.role;
  const messages = {
    invite: {
      subject: `${p.internal ? "Assigned assessment" : "Assessment invitation"}: ${named} | ${company}`,
      intro: p.internal ? `${company} has assigned you an internal assessment: ${p.title}.` : `${company} invites you to complete the ${p.role} assessment: ${p.title}.`,
    },
    reminder: {
      subject: `Reminder: start your assessment by ${p.lastStart}`,
      intro: `This is a reminder that you have not yet started ${what} from ${company}. Please start by ${p.lastStart} to receive your full time.`,
    },
    auto_reminder: {
      subject: `Reminder: start your assessment by ${p.lastStart}`,
      intro: `This is a reminder that you have not yet started ${what} from ${company}. Please start by ${p.lastStart} to receive your full time.`,
    },
    new_link: {
      subject: `New assessment link: ${named} | ${company}`,
      intro: `${company} has sent you a new link for ${what}. Your earlier link no longer works.`,
    },
    extension: {
      subject: `Updated assessment time: ${named} | ${company}`,
      intro: `${company} has updated your time for ${what}. Your link remains the same.`,
    },
  };
  const message = messages[p.kind];
  const own = p.kind === "invite" && p.template ? p.template : null;
  if (own) {
    message.subject = own.subject;
    message.intro = own.body;
  }

  const rows: [string, string][] = [
    ...(p.opened ? [] : [["Opens", p.opens] as [string, string]]),
    ["Start by", p.lastStart],
    ["Time allowed", p.allowed],
  ];
  const rules = "The link will not start the test after the start-by time. Once you start, the timer keeps running even if you close the page.";
  const label = p.internal ? "Open assigned assessment" : "Open assessment";
  const keepPrivate = "This link is unique to you. Please do not share it.";
  const signOff = [`Talent Team, ${company}`];
  const greeting = `Dear ${p.name},`;
  const help = p.company.supportEmail
    ? `Questions about the assessment? Write to ${p.company.supportEmail}${p.company.supportText ? ` (${p.company.supportText})` : ""}. For trouble with Klymb itself, write to ${p.supportEmail}.`
    : `Questions? Reply to this email or write to ${p.supportEmail}.`;
  const prepLine = p.prep
    ? `To prepare, ${company} has opened ${p.prep.course} for you until ${p.prep.until}. Sign in with Google as ${p.email} at ${p.prep.url}.`
    : null;

  const text = [
    greeting, "",
    message.intro, "",
    ...rows.map(([k, v]) => `${k}: ${v}`), "",
    rules, "",
    `${label}: ${p.link}`, "",
    ...(p.calendarUrl ? [`Add the deadline to Google Calendar: ${p.calendarUrl}`, ""] : []),
    ...(prepLine ? [prepLine, ""] : []),
    keepPrivate, "",
    "Regards,", ...signOff, "",
    help,
  ].join("\n");

  const html = letter({
    brand, preview: message.intro,
    blocks: [
      para(esc(greeting)),
      para(esc(message.intro).replace(/\n/g, "<br>")),
      details(rows),
      para(rules),
      action(esc(p.link), label, accent),
      ...(p.calendarUrl ? [para(textLink(esc(p.calendarUrl), "Add the deadline to Google Calendar"), 14)] : []),
      ...(p.prep
        ? [para(`To prepare, ${esc(company)} has opened <strong>${esc(p.prep.course)}</strong> for you until ${esc(p.prep.until)}. Sign in with Google as <strong>${esc(p.email)}</strong> at ${textLink(esc(p.prep.url), esc(p.prep.url))}.`)]
        : []),
      para(keepPrivate, 13, C.muted),
    ],
    signOff,
    help: p.company.supportEmail
      ? `Questions about the assessment? Write to ${textLink(`mailto:${esc(p.company.supportEmail)}`, esc(p.company.supportEmail))}${p.company.supportText ? ` (${esc(p.company.supportText)})` : ""}.`
      : esc(help),
  });
  return { subject: message.subject, html, text, fromName: inviteSenderName(company), replyTo: p.company.supportEmail ?? undefined };
}

/** The line under every reminder: how to stop them. One click, no sign-in. */
const reminderFooter = (unsubscribeUrl: string) =>
  `<div style="font-size:12px;line-height:1.6;color:${C.muted};margin:0 0 12px">You get one reminder on evenings you haven't passed a lesson yet. <a href="${esc(unsubscribeUrl)}" style="color:${C.muted}">Turn off these reminders</a>.</div>`;

/**
 * The 8 PM System Design nudge, for a learner who hasn't passed a lesson
 * check today: either the next lesson that is out, or the final assessment
 * once every lesson is passed. Calm on purpose, like lib/reminders.
 */
export function sdReminderEmail(p: {
  name: string;
  target: { kind: "lesson"; title: string; minutes: number; position: number } | { kind: "assessment" };
  /** They can still earn the refund for finishing on schedule, so it's worth saying. */
  refund: boolean;
  /** "midnight India time", or "midnight your time" for a learner elsewhere. */
  midnight: string;
  url: string;
  unsubscribeUrl: string;
  siteUrl: string;
  supportEmail: string;
}) {
  const site = esc(p.siteUrl);
  const lesson = p.target.kind === "lesson" ? p.target : null;
  // Plain words, no emoji and no name: caps, emoji and "URGENT" are what send a mail to Promotions or spam.
  const subject = lesson ? `Reminder: "${lesson.title}" is waiting for you` : "Reminder: your System Design final assessment is due today";
  // "Hello Suyash," when we know the name, else "Hello there,".
  const hello = `Hello ${p.name || "there"},`;
  const intro = lesson
    ? `Today's lesson is ready: about ${lesson.minutes} minutes. Pass its check before ${p.midnight} to keep your streak${p.refund ? " and your 100% refund" : ""}.`
    : p.refund
      ? `You've passed every lesson. Score 70% or higher on the final assessment before ${p.midnight} to earn your 100% refund.`
      : "You've passed every lesson. The final assessment is the last step to finishing the course.";
  const points = lesson
    ? [
        { title: `Lesson ${lesson.position}: ${lesson.title}`, body: `A short video, then a quick check. About ${lesson.minutes} minutes.` },
        { title: "Pass the check", body: `That is what marks the day done. The next day opens at ${p.midnight}.` },
      ]
    : [
        { title: "Six questions", body: "One of each type you have practised, across the whole course." },
        { title: "Finish the course", body: p.refund ? "You have 3 tries today, and your best score counts." : "Take it to complete System Design." },
      ];
  const cta = lesson ? "Open the lesson" : "Take the assessment";
  const text = [
    hello, "", intro, "",
    ...points.map((s, i) => `${i + 1}. ${s.title}: ${s.body}`), "",
    `${cta}: ${p.url}`, "",
    `Turn off these reminders: ${p.unsubscribeUrl}`, "", "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: lesson ? `About ${lesson.minutes} minutes. Pick up where you left off.` : "The last step to finishing System Design.",
    eyebrow: "System Design",
    title: esc(hello),
    intro: esc(intro),
    sections: [
      `${sectionTitle(lesson ? "Tonight's lesson" : "Final assessment")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${points.map((s, i) => step(i + 1, esc(s.title), esc(s.body))).join("")}
      </table>${button(esc(p.url), cta)}`,
      reminderFooter(p.unsubscribeUrl),
    ],
  });
  return { subject, html, text };
}

/** To someone who pre-registered before System Design took payments: it's open, at the price they locked. */
export function sdInviteEmail(p: { name: string; price: string; full: string; lessonsOut: number; lessonsTotal: number; url: string; siteUrl: string; supportEmail: string }) {
  const site = esc(p.siteUrl);
  const subject = `System Design is open: your ${p.price} price is held`;
  const text = [
    `Hi ${p.name},`, "",
    `You pre-registered for System Design, and it's open now. Your price is held at ${p.price} (instead of ${p.full}).`, "",
    `Claim your seat: ${p.url}`, "",
    "What you get",
    `1. ${p.lessonsOut} of ${p.lessonsTotal} lessons out today, the rest added as they are ready, at no extra cost.`,
    "2. Short video lessons with a quick check each, in English or Hinglish.",
    `3. Finish the course and we refund 100% of your fee: ${p.siteUrl}/refund-policy`, "",
    `Questions? Reply to this email or write to ${p.supportEmail}.`, "", "Team Klymb.ai",
  ].join("\n");
  const html = layout({
    site, supportEmail: p.supportEmail,
    preview: `Your pre-registration price of ${p.price} is held. Claim your seat.`,
    eyebrow: "Enrolment is open",
    title: `It's open, ${esc(p.name)}.`,
    intro: `You pre-registered for <strong style="color:#fff">System Design</strong>. Your price is held at <strong style="color:#fff">${esc(p.price)}</strong>.`,
    sections: [
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line}">${row("Your price", p.price)}${row("Price after the offer", p.full)}</table>${button(esc(p.url), "Claim my seat")}`,
      `${sectionTitle("What you get")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${step(1, "Lessons out now", p.lessonsOut >= p.lessonsTotal ? `All ${p.lessonsTotal} lessons are out.` : `${p.lessonsOut} of ${p.lessonsTotal} lessons today. The rest are added as they are ready, at no extra cost.`)}
        ${step(2, "Short lessons, one check each", "A few minutes of video, then a quick check. English or Hinglish.")}
        ${step(3, "Finish it, get 100% back", `Pass every lesson's check and the final assessment. <a href="${site}/refund-policy" style="color:${C.maroon}">How the refund works</a>`)}
      </table>`,
    ],
  });
  return { subject, html, text };
}
