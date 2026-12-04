import { NextResponse } from "next/server";
import { abtMailerCallbackValid } from "@/lib/abt-mailer";
import { applyDeliveryReport, parseDeliveryReports } from "@/lib/company/activity-store";
import { db } from "@/lib/db/client";

/**
 * Delivery reports from ABT-Mailer for company welcome emails (0119): did
 * each one arrive, bounce or get marked as spam. Signed like our requests to
 * it (abtMailerCallbackValid). The body is `{ eventId, status, at? }`, a list
 * of them or `{ events: [...] }`, where eventId is the idempotency key we sent
 * and status is delivered, bounced or complained. Opens and clicks are
 * ignored on purpose: mail scanners make them unreliable.
 *
 * Answers 200 even when no row matched (most mail isn't a company invite), so
 * the mailer doesn't retry what we will never record.
 */
export async function POST(req: Request) {
  const secret = process.env.ABT_MAILER_HMAC_SECRET;
  const sql = db();
  if (!secret || !sql) return NextResponse.json({ error: "Not configured" }, { status: 500 });

  const raw = await req.text();
  if (raw.length > 512_000) return NextResponse.json({ error: "Too large" }, { status: 413 });
  if (!abtMailerCallbackValid(raw, req.headers.get("x-abtalks-timestamp"), req.headers.get("x-abtalks-signature"), secret)) {
    return NextResponse.json({ error: "Bad signature" }, { status: 401 });
  }
  let json: unknown;
  try { json = JSON.parse(raw); } catch { return NextResponse.json({ error: "Bad JSON" }, { status: 400 }); }

  let matched = 0;
  for (const r of parseDeliveryReports(json)) {
    const ok = await applyDeliveryReport(sql, r.eventId, r.delivery, r.at ?? new Date());
    if (ok === null) return NextResponse.json({ error: "Write failed" }, { status: 500 });
    if (ok) matched += 1;
  }
  return NextResponse.json({ ok: true, matched });
}
