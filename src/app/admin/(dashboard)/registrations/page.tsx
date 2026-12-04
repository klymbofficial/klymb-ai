import { EmptyState } from "@/components/admin/EmptyState";
import { PageTitle } from "@/components/admin/PageTitle";
import { RegistrationsTable } from "@/components/admin/RegistrationsTable";
import { getAdmin } from "@/lib/admin/auth";
import { canSendClaudeLinkedinAsk } from "@/lib/claude-linkedin-ask";
import { CLAUDE_WHATSAPP_GROUP } from "@/lib/claude-community";
import { getClaudeRegistrations, getLearnerProgress, getRegistrations, getSdRegistrations } from "@/lib/admin/data";

export default async function AdminRegistrationsPage() {
  const [tracks, sd, claude, learners] = await Promise.all([getRegistrations(), getSdRegistrations(), getClaudeRegistrations(), getLearnerProgress()]);
  const admin = await getAdmin();
  // One list, newest first: 30-day tracks, System Design and the Claude challenge side by side.
  const registrations = [...tracks, ...sd, ...claude].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
  const enrolled = learners.map((l) => l.email.toLowerCase());

  return (
    <>
      <PageTitle
        eyebrow="Pipeline"
        title="Registrations"
        intro="Everyone who has registered interest. Search, filter by track (System Design and the Claude challenge included), and export what you need."
      />
      {registrations.length === 0 ? (
        <EmptyState title="Nothing here yet" body="Registrations from the public form land here instantly, newest first." />
      ) : (
        <RegistrationsTable rows={registrations} enrolled={enrolled} claudeGroup={canSendClaudeLinkedinAsk(admin?.email) ? CLAUDE_WHATSAPP_GROUP : undefined} />
      )}
    </>
  );
}
