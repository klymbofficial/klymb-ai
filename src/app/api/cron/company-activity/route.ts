import { NextResponse } from "next/server";
import { isMondayIst, sendInviteReminders, sendWeeklySummaries } from "@/lib/company/auto-emails";
import { isCronRequest } from "@/lib/cron-auth";
import { db } from "@/lib/db/client";

/**
 * The two automatic company emails, once a day (vercel.json, 04:00 UTC =
 * 09:30 India time): invite reminders to people who haven't signed in, and on
 * Mondays the summary to each company's admins. Both are safe to run twice:
 * every send is claimed before it goes. Requires CRON_SECRET as a bearer token.
 */
export async function GET(req: Request) {
  if (!isCronRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sql = db();
  if (!sql) return NextResponse.json({ error: "Not configured" }, { status: 500 });
  const now = new Date();
  const reminders = await sendInviteReminders(sql, now);
  const summaries = isMondayIst(now) ? await sendWeeklySummaries(sql, now) : "not monday";
  const failed = reminders === null || summaries === null;
  return NextResponse.json({ reminders, summaries }, { status: failed ? 500 : 200 });
}
