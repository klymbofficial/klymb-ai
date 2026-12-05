import { NextResponse } from "next/server";
import { currentEmail } from "@/auth";
import { joinProblems } from "@/lib/analyst-course";
import { readJoinInput, saveRegistration } from "@/lib/analyst-registration";
import { db } from "@/lib/db/client";
import { checkRateLimit } from "@/lib/rate-limit";

/**
 * Free enrolment in the Data Analyst course: saves the join form for the
 * signed-in Google account, which opens the free part of Module 1. No payment
 * here; the fee is asked for only when they reach the end of that free part.
 */
export async function POST(req: Request) {
  const email = await currentEmail();
  if (!email) return NextResponse.json({ error: "Please sign in with Google again." }, { status: 401 });

  const input = readJoinInput((await req.json().catch(() => null)) as Record<string, unknown> | null);
  const problems = joinProblems(input);
  if (problems.length) return NextResponse.json({ error: `Add ${problems.join(", ")}.` }, { status: 400 });

  const limit = await checkRateLimit("analyst_enroll", { limit: 10, windowMinutes: 60, identity: email });
  if (!limit.allowed) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });

  const sql = db();
  if (!sql) return NextResponse.json({ error: "Could not enrol you right now. Please try again." }, { status: 500 });
  const saved = await saveRegistration(sql, email, input);
  if (saved.error) {
    console.error("course_registrations save failed:", saved.error.code, saved.error.message);
    return NextResponse.json({ error: "Could not enrol you right now. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
