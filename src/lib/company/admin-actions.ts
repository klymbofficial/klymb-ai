/**
 * What a company's own people did in their workspace, in plain words, from
 * the audit log they already write (logCompany): for Klymb's admin, to see
 * whether a newly onboarded company admin got going (user, 4 Dec 2026).
 * Pure, so it is tested directly.
 */

export interface LoggedAction { at: string; actor: string; action: string; details: Record<string, unknown> }

const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const s = (v: unknown) => (typeof v === "string" && v.length <= 200 ? v : null);
const plural = (k: number, one: string, many = `${one}s`) => `${k} ${k === 1 ? one : many}`;

const WORDS: Record<string, string> = {
  "company.person_add": "Added a person",
  "company.people_import": "Imported people from a CSV",
  "company.person_remove": "Removed a person",
  "company.invite_resend": "Resent an invite",
  "company.team_create": "Created a team",
  "company.team_head": "Chose a team lead",
  "company.person_move": "Moved someone to another team",
  "company.roles_set": "Changed what someone does",
  "company.brand_draft": "Saved a branding draft",
  "company.brand_logo": "Uploaded a logo",
  "company.brand_publish": "Published their branding",
  "company.course_assign": "Assigned a course",
  "company.course_unassign": "Took back a course",
  "company.course_assign_all": "Assigned a course to everyone",
  "company.assignment_create": "Assigned a course",
  "company.assignment_change": "Changed someone's due date",
  "company.upskill_reminder": "Sent a course reminder",
  "company.jd_read": "Read a job description with AI",
  "company.ai_review_suggest": "Asked AI to suggest review scores",
  "company.ai_review_setting": "Changed AI review suggestions",
  "company.assessment_review": "Reviewed an assessment version",
  "company.batch_create": "Drafted a hiring batch",
  "company.batch_send": "Sent test invitations",
  "company.batch_cancel": "Cancelled a hiring batch",
  "company.batch_retry": "Retried failed invitations",
  "company.batch_remind": "Reminded candidates",
  "company.candidate_cancel": "Cancelled a candidate's invitation",
  "company.candidate_new_link": "Sent a candidate a new link",
  "company.candidate_email": "Corrected a candidate's email",
  "company.candidate_extend": "Changed a candidate's time",
  "company.candidate_link_copy": "Copied a candidate's test link",
  "company.test_settings_save": "Changed a test's settings",
  "company.test_create": "Created a test",
  "company.test_save": "Saved a test draft",
  "company.test_publish": "Published a test",
  "company.question_create": "Added a question",
  "company.question_save": "Edited a question",
  "company.question_remove": "Removed a question",
  "company.auto_emails_set": "Changed automatic emails",
  "company.people_export": "Downloaded the people CSV",
  "company.upskill_export": "Downloaded a course progress CSV",
  "company.progress_reset": "Reset an employee's course progress",
};

/** The action in a few words, and a detail when the log holds one worth showing. */
export function actionWords(a: Pick<LoggedAction, "action" | "details">): { title: string; detail: string | null } {
  const d = a.details ?? {};
  const title = WORDS[a.action] ?? a.action.replace(/^company\./, "").replace(/_/g, " ");
  let detail: string | null = null;
  switch (a.action) {
    case "company.person_add": detail = s(d.email); break;
    case "company.people_import": detail = n(d.added) !== null ? plural(n(d.added)!, "person", "people") + " added" : null; break;
    case "company.person_remove": case "company.invite_resend": case "company.person_move": case "company.team_head": detail = s(d.email); break;
    case "company.team_create": detail = s(d.team); break;
    case "company.batch_send": case "company.batch_remind": case "company.batch_retry":
      detail = n(d.sent) !== null ? `${plural(n(d.sent)!, "email")} sent${n(d.failed) ? `, ${n(d.failed)} failed` : ""}` : null; break;
    case "company.batch_create": detail = n(d.people) !== null ? plural(n(d.people)!, "person", "people") : null; break;
    case "company.test_create": detail = d.automatic ? "made automatically" : null; break;
    case "company.auto_emails_set": detail = s(d.setting) ? `${d.setting === "weekly_summary" ? "Monday summary" : "Invite reminders"} ${d.on ? "on" : "off"}` : null; break;
    case "company.progress_reset": detail = s(d.email) ? `${s(d.email)} · ${d.what === "all" ? "whole course" : d.what === "final" ? "final tries" : "some lessons or days"}` : null; break;
    case "company.upskill_export": detail = n(d.people) !== null ? `${s(d.course) ?? "Course"} · ${plural(n(d.people)!, "person", "people")}` : null; break;
    case "company.people_export": detail = n(d.rows) !== null ? plural(n(d.rows)!, "row") : null; break;
  }
  return { title, detail };
}

/** The first things a newly onboarded company should do, in order. */
export const ONBOARDING_STEPS = [
  { key: "signed_in", label: "Admin signed in", actions: [] as string[] },
  { key: "people", label: "Added their people", actions: ["company.person_add", "company.people_import"] },
  { key: "team", label: "Made a team", actions: ["company.team_create"] },
  { key: "course", label: "Assigned a course", actions: ["company.assignment_create", "company.course_assign", "company.course_assign_all"] },
  { key: "test", label: "Sent a test", actions: ["company.batch_send"] },
  { key: "brand", label: "Published their branding", actions: ["company.brand_publish"] },
] as const;

export type OnboardingKey = (typeof ONBOARDING_STEPS)[number]["key"];
export interface OnboardingStep { key: OnboardingKey; label: string; at: string | null }

/** When each onboarding step was first done: from the first action of its kind, and the admin's first sign-in. */
export function onboardingOf(firstByAction: ReadonlyMap<string, string>, adminSignedInAt: string | null): OnboardingStep[] {
  return ONBOARDING_STEPS.map((step) => {
    const at = step.key === "signed_in"
      ? adminSignedInAt
      : step.actions.map((a) => firstByAction.get(a)).filter((x): x is string => !!x).sort()[0] ?? null;
    return { key: step.key, label: step.label, at };
  });
}

/** Every action a step counts, for the query that finds when each was first done. */
export const ONBOARDING_ACTIONS: string[] = ONBOARDING_STEPS.flatMap((s) => [...s.actions]);
