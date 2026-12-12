import { NextResponse, type NextRequest } from "next/server";
import { completeSetup } from "@/lib/github/connect";

/**
 * The GitHub App's Setup URL: where GitHub sends a learner after they install
 * the app (or change which repos it may see), with ?installation_id,
 * &setup_action and the &state we signed (src/lib/github/state.ts).
 *
 * Nothing in the query is trusted on its own: completeSetup re-verifies the
 * state and that the signed-in person is the company member it names. One
 * repo is linked and checked straight away; several go to the picker.
 */
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const state = params.get("state");
  const installationId = Number(params.get("installation_id"));
  const to = (path: string) => NextResponse.redirect(new URL(path, request.url));

  // "request": an organisation owner must approve the install first; there
  // is no installation yet. Anything else without a valid id is an error.
  if (!Number.isSafeInteger(installationId) || installationId <= 0) {
    return to(`/org?github=${params.get("setup_action") === "request" ? "requested" : "error"}`);
  }

  let outcome: Awaited<ReturnType<typeof completeSetup>>;
  try {
    outcome = await completeSetup(state, installationId);
  } catch (e) {
    console.error("github setup failed:", e instanceof Error ? e.message : "unknown");
    return to("/org?github=error");
  }

  if (!outcome.companySlug || !outcome.course) return to(`/org?github=error&reason=${outcome.kind === "error" ? outcome.reason : "unknown"}`);
  const base = `/org/${encodeURIComponent(outcome.companySlug)}/learning/${encodeURIComponent(outcome.course)}`;

  if (outcome.kind === "linked") return to(`${base}?github=linked`);
  if (outcome.kind === "pick") {
    const q = new URLSearchParams({ github: "pick", installation: String(installationId), state: state ?? "" });
    return to(`${base}?${q.toString()}`);
  }
  return to(`${base}?github=error&reason=${outcome.reason}`);
}
