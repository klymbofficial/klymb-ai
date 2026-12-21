import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { isKlymbAdmin, requireAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/db/client";

interface Entry { id: number; at: string; admin_email: string; action: string; target: string | null; details: Record<string, unknown> }

const LABELS: Record<string, string> = {
  "learner.enrol": "Enrolled a learner",
  "learner.status": "Changed learner status",
  "learner.remove": "Removed a learner",
  "learner.device_reset": "Reset a learner's device",
  "payment.refund": "Refunded a payment",
  "payment.manual_add": "Added a payment made outside Razorpay, and opened the course",
  "admin.add": "Added an admin",
  "admin.remove": "Removed an admin",
  "ticket.status": "Updated a support request",
  "company.create": "Created a company",
  "company.update": "Changed company settings",
  "company.courses": "Changed company courses",
  "company.hr_add": "Added a company's first admin",
  "company.hr_invite_resend": "Resent a company admin's invite",
  "company.delete": "Deleted a company",
  "company.person_add": "Company admin added a person",
  "company.people_import": "Company admin imported people (CSV)",
  "company.person_remove": "Company admin removed a person",
  "company.invite_resend": "Company admin resent an invite",
  "company.team_create": "Company admin created a team",
  "company.team_head": "Company admin chose a team lead",
  "company.person_move": "Company admin moved a person",
  "company.roles_set": "Company admin changed what someone does",
  "company.brand_draft": "Company admin saved a branding draft",
  "company.brand_logo": "Company admin uploaded a logo to the branding draft",
  "company.brand_publish": "Company admin published their branding",
  "catalog.item_save": "Changed a business catalog item's state or tags",
  "catalog.program_save": "Saved a business catalog program",
  "catalog.grant": "Gave a company a catalog item",
  "catalog.revoke": "Took a catalog item back from a company",
  "catalog.assessment_save": "Saved an assessment draft",
  "catalog.assessment_publish": "Published a new assessment version",
  "catalog.question_create": "Added a question to Klymb's library",
  "catalog.role_save": "Saved a job role for automatic tests",
  "catalog.question_save": "Edited a question in Klymb's library",
  "company.course_assign": "Company admin assigned a course",
  "company.course_unassign": "Company admin removed a course assignment",
  "company.upskill_reminder": "Company sent a course reminder",
  "company.jd_read": "Company read a job description with AI",
  "company.ai_review_suggest": "Company asked AI to suggest review scores",
  "company.ai_review_setting": "Company changed AI suggestions for reviews",
  "company.assignment_change": "Company changed someone's due date",
  "company.course_assign_all": "Company admin assigned a course to everyone without it",
  "company.assignment_create": "Company admin or team lead assigned a course",
  "company.assessment_review": "Company reviewer approved or declined an assessment version",
  "company.batch_create": "Recruiter made a hiring batch draft",
  "company.batch_send": "Recruiter sent a hiring batch's invitations",
  "company.batch_cancel": "Recruiter cancelled a hiring batch",
  "company.batch_retry": "Recruiter retried failed invitations",
  "company.batch_remind": "Recruiter sent candidates a reminder",
  "company.candidate_cancel": "Recruiter cancelled one candidate's invitation",
  "company.candidate_new_link": "Recruiter sent a candidate a new link",
  "company.candidate_email": "Recruiter corrected a candidate's email",
  "company.candidate_extend": "Recruiter changed one candidate's time",
  "company.candidate_link_copy": "Admin or recruiter copied one candidate's test link",
  "company.test_settings_save": "Company changed a test's settings",
  "company.test_create": "Company created its own test",
  "company.test_save": "Company saved its own test's draft",
  "company.test_publish": "Company published its own test",
  "company.question_create": "Company added a question to its library",
  "company.question_save": "Company edited a question in its library",
  "company.question_remove": "Company removed a question from its library",
  "partner.create": "Added a creator or faculty partner",
  "partner.update": "Changed a creator or faculty partner",
  "partner.pause": "Paused a partner link",
  "partner.resume": "Turned a partner link back on",
  "partner.payout": "Recorded a partner payout",
  "ads.spend_save": "Entered ChatGPT Ads spend for one day",
  "ads.spend_import": "Imported ChatGPT Ads spend",
  "ads.spend_remove": "Removed a ChatGPT Ads spend entry",
  "preview_link.create": "Made a client's course preview link",
  "preview_link.rename": "Renamed a course preview link",
  "preview_link.off": "Switched a course preview link off",
  "preview_link.on": "Switched a course preview link back on",
};

const UUID = /^[0-9a-f-]{36}$/i;

export default async function AdminAuditPage() {
  const admin = await requireAdmin();
  // Creators & faculty and ChatGPT Ads changes are for the Klymb account alone, here as on their own pages.
  const klymb = isKlymbAdmin(admin);
  const sql = db();
  const { data } = sql
    ? await sql.rows<Entry>`
        select id, at, admin_email, action, target, details
          from course.admin_audit_log
         where ${klymb} or (action not like 'partner.%' and action not like 'ads.%')
         order by at desc
         limit 300
      `
    : { data: null };
  const entries = data ?? [];

  // Learner ids read better as emails.
  const ids = [...new Set(entries.map((e) => e.target).filter((t): t is string => !!t && UUID.test(t)))];
  const { data: learners } = sql && ids.length
    ? await sql.rows<{ id: string; email: string }>`
        select id, email from course.learners where id = any(${ids}::uuid[])
      `
    : { data: null };
  const who = new Map((learners ?? []).map((l) => [l.id, l.email]));

  return (
    <>
      <PageTitle
        eyebrow="Security"
        title="Admin activity"
        intro="Every enrolment, status change, removal, device reset, refund, support update and admin change, and what a company's HR does to its own people and teams, with who did it. Entries can't be edited or deleted."
      />
      {entries.length === 0 ? (
        <EmptyState title="No admin actions yet" body="Actions taken in this admin appear here as they happen." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line/30 text-xs uppercase tracking-wider text-muted">
              <tr><th className="px-4 py-3">When (IST)</th><th className="px-4 py-3">Who</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">On</th><th className="px-4 py-3">Details</th></tr>
            </thead>
            <tbody className="divide-y divide-line/20">
              {entries.map((e) => (
                <tr key={e.id}>
                  <td className="whitespace-nowrap px-4 py-3 nums">{new Date(e.at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</td>
                  <td className="px-4 py-3">{e.admin_email}</td>
                  <td className="px-4 py-3 font-semibold">{LABELS[e.action] ?? e.action}</td>
                  <td className="px-4 py-3">{e.target ? who.get(e.target) ?? e.target : "—"}</td>
                  <td className="px-4 py-3 text-xs text-muted">{Object.entries(e.details ?? {}).map(([k, v]) => `${k}: ${String(v)}`).join(" · ") || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
