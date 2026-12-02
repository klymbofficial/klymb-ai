import type { Metadata } from "next";
import { headers } from "next/headers";
import { ApiKeyPanel } from "@/components/custom-course/ApiKeyPanel";
import { SettingsCard, SettingsHead } from "@/components/company/SettingsParts";
import { isAdmin } from "@/lib/company/access";
import { requireCompany } from "@/lib/company/auth";
import { db } from "@/lib/db/client";
import { keyInfo } from "@/lib/custom-course/api-key";

export const metadata: Metadata = { title: "API details", robots: { index: false, follow: false } };

const ENDPOINTS: [string, string, string][] = [
  ["GET", "/api/b2b/me", "Who the key belongs to"],
  ["GET", "/api/b2b/org", "Profile, video brand and document library"],
  ["POST", "/api/b2b/orgs/update", "{profile?, brand?: {header, spoken, primary, accent}}"],
  ["GET", "/api/b2b/requests", "Your courses with status and progress"],
  ["POST", "/api/b2b/requests/create", "{title, goal, audience, level, videos, outcomes, notes, quiz, text?}"],
  ["POST", "/api/b2b/requests/update", "{request_id, …brief} before approval"],
  ["POST", "/api/b2b/docs/upload", "{request_id?, filename, data: base64} or {request_id?, text, name}"],
  ["POST", "/api/b2b/docs/remove", "{doc_id}"],
  ["POST", "/api/b2b/requests/outline", "{request_id}: designs the outline"],
  ["POST", "/api/b2b/requests/outline/save", "{request_id, outline} (Markdown)"],
  ["POST", "/api/b2b/requests/approve", "{request_id}: starts production"],
  ["GET", "/api/b2b/requests/<id>", "Everything: outline, videos, quizzes, final, exports"],
  ["POST", "/api/b2b/requests/assess", "{request_id, force?}: write questions again"],
  ["POST", "/api/b2b/requests/remove", "{request_id} (not in production)"],
];

/** The company's API access key, and how to call the Klymb for Business API with it. */
export default async function ApiPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const member = await requireCompany(slug);
  const sql = db();
  const info = sql ? await keyInfo(sql, member.companyId) : null;
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host") ?? "klymb.ai"}`;
  return (
    <>
      <SettingsHead title="API details" intro="Order and follow custom courses from your own systems." />
      <SettingsCard title="Access key">
        {isAdmin(member) ? (
          <ApiKeyPanel slug={member.companySlug} info={info} />
        ) : (
          <p className="text-sm text-muted">{info ? `A key ending in …${info.last4} is active.` : "No key yet."} Your company&apos;s admins can issue one.</p>
        )}
      </SettingsCard>
      <SettingsCard title="Calling the API">
        <p className="text-sm text-muted">Send the key on every call. Every call acts on your company only. POSTs take JSON. Video, subtitle and export links in answers work for 6 hours.</p>
        <pre className="mt-4 overflow-x-auto rounded-md bg-night p-4 text-xs leading-relaxed text-white/90"><code>{`curl ${origin}/api/b2b/requests/create \\
  -H "Authorization: Bearer klymb_…" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Data protection basics","goal":"Handle customer data safely","level":"beginner","videos":0}'`}</code></pre>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-sm">
            <tbody className="divide-y divide-line/20">
              {ENDPOINTS.map(([m, p, d]) => (
                <tr key={`${m} ${p}`}>
                  <td className="py-2 pr-3"><span className={m === "GET" ? "rounded bg-[#e3ecfb] px-1.5 py-0.5 font-mono text-[0.65rem] font-bold text-[#163d7a]" : "rounded bg-[#e4f2ec] px-1.5 py-0.5 font-mono text-[0.65rem] font-bold text-[#14532d]"}>{m}</span></td>
                  <td className="py-2 pr-3 font-mono text-xs">{p}</td>
                  <td className="py-2 text-xs text-muted">{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SettingsCard>
    </>
  );
}
