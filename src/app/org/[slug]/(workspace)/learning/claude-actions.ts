"use server";

import { redirect } from "next/navigation";
import { requireCompany } from "@/lib/company/auth";
import { myTrustOpsAssignment } from "@/lib/company/trust-ops-data";
import { CLAUDE_COURSE } from "@/lib/company/upskill-course";
import { db } from "@/lib/db/client";
import { getLearnerState } from "@/lib/learner/data";
import { enrolLearner } from "@/lib/learner/enrolment";
import { enrolmentClient } from "@/lib/learner/enrolment-db";
import { saveLearnerTimeZone } from "@/lib/learner/zone";
import { todayIn } from "@/lib/learn";
import { startDateFor } from "@/lib/release";
import { viewerTimeZone } from "@/lib/viewer-tz";

/**
 * Opens the Claude bootcamp for someone their company assigned it to: makes
 * their place on it the first time (Day 1 is that day), then sends them to
 * it. For the signed-in member only, never a name or email from the browser.
 */
export async function openClaude(slug: string) {
  const member = await requireCompany(slug);
  const page = `/org/${member.companySlug}/learning/${CLAUDE_COURSE}`;
  const sql = db();
  const mine = sql ? await myTrustOpsAssignment(sql, member, CLAUDE_COURSE) : undefined;
  if (mine === null) redirect(`/org/${member.companySlug}/learning`);
  if (!sql || !mine) redirect(`${page}?start=failed`);

  const { data } = await sql.row<{ name: string | null }>`
    select name from course.company_members where company_id = ${member.companyId}::uuid and email = ${member.email}
  `;
  const zone = await viewerTimeZone();
  const outcome = await enrolLearner(enrolmentClient(sql), {
    email: member.email,
    name: data?.name || member.email.split("@")[0],
    track: CLAUDE_COURSE,
    cohortStart: startDateFor(CLAUDE_COURSE, todayIn(zone)),
  });
  if (outcome === "failed") redirect(`${page}?start=failed`);
  if (outcome === "created") await saveLearnerTimeZone(sql, member.email, CLAUDE_COURSE, zone);
  // Takes the learner's one-device slot for a new place now. Left to the page, it and the device
  // check it runs alongside both try, and the one that loses sends them away.
  await getLearnerState(CLAUDE_COURSE);
  redirect(`/learn/tracks/${CLAUDE_COURSE}`);
}
