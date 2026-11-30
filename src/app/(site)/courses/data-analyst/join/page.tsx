import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, verifiedEmailFrom } from "@/auth";
import { AnalystJoinForm } from "@/components/analyst/AnalystJoinForm";
import { AnalystSignIn } from "@/components/analyst/AnalystSignIn";
import { PageHeader } from "@/components/ui/PageHeader";
import { ANALYST_OPENINGS } from "@/data/analyst-openings";
import { isListed } from "@/data/course-cards";
import { getCourse } from "@/data/courses/registry";
import { analystOffer } from "@/data/legal";
import { hasCourseAccess } from "@/lib/access";
import { ANALYST_COURSE, ANALYST_PATH, ANALYST_PRICE } from "@/lib/analyst-course";
import { db } from "@/lib/db/client";
import { formatINR } from "@/lib/format";
import { INDIA_DIAL, inAppBrowser, splitPhone } from "@/lib/sd-offer";

export const metadata: Metadata = {
  title: "Join the Data Analyst course",
  description: `${analystOffer.promise} 16 modules on data analysis, privacy and security for ${formatINR(ANALYST_PRICE)}.`,
};

/**
 * Where the Data Analyst course is bought. Signed out: Google sign-in, which
 * comes back here. Signed in without a seat: the join form and the payment
 * window. With a seat: straight to the course.
 */
export default async function JoinAnalystCoursePage() {
  const course = getCourse(ANALYST_COURSE);
  if (!course || !isListed(course.slug)) redirect("/courses");
  const first = `/learn/courses/${course.slug}/${course.modules[0].slug}`;

  const session = await auth();
  const email = verifiedEmailFrom(session);
  if (email && (await hasCourseAccess(email, ANALYST_COURSE))) redirect(first);

  // What they told us before, if they started and stopped.
  let saved: { name: string; phone: string; city: string; experience: string } | null = null;
  const sql = db();
  if (email && sql) {
    const { data } = await sql.row<{ name: string; phone: string; city: string; experience: string }>`
      select name, phone, city, experience from course.course_registrations where email = ${email} and course = ${ANALYST_COURSE}
    `;
    saved = data;
  }
  const { dial, number } = splitPhone(saved?.phone);
  const initial = { name: saved?.name ?? session?.user?.name ?? "", dial: saved ? dial : INDIA_DIAL, phone: saved ? number : "", city: saved?.city ?? "", experience: saved?.experience ?? "" };
  const inApp = inAppBrowser((await headers()).get("user-agent") ?? "");

  return (
    <>
      <PageHeader
        eyebrow="Data Analyst course"
        title={`${formatINR(ANALYST_PRICE)}, and an interview when you finish.`}
        intro="16 modules on analysing data, and on keeping it lawful and safe: SQL, statistics, dashboards, India's DPDP Act, security and incident response."
      />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_minmax(0,36rem)]">
        <div className="max-w-xl">
          <h2 className="display text-2xl">What you get</h2>
          <ul className="mt-4 space-y-3 text-[15px]">
            <li><strong>16 modules, about 8 hours.</strong> Worked examples, quizzes and exercises with model answers, and a capstone.</li>
            <li><strong>A guaranteed interview.</strong> {analystOffer.promise}</li>
            <li><strong>Yours to keep.</strong> Read it at your own pace, on any device, with your progress saved.</li>
          </ul>

          <h2 className="display mt-10 text-2xl">The interview, exactly</h2>
          <p className="mt-3 text-[15px]">{analystOffer.finishing}</p>
          <p className="mt-3 text-[15px] font-semibold">{analystOffer.notAJob}</p>

          {ANALYST_OPENINGS.length > 0 && (
            <>
              <h2 className="display mt-10 text-2xl">Open roles</h2>
              <ul className="mt-4 divide-y divide-line/25 border-y border-line/25 text-[15px]">
                {ANALYST_OPENINGS.map((o) => (
                  <li key={`${o.title}-${o.where}`} className="py-3">
                    <p className="font-bold">{o.title} <span className="font-normal text-muted">· {o.where}</span></p>
                    <p className="text-muted">{o.summary}</p>
                  </li>
                ))}
              </ul>
            </>
          )}

          <p className="mt-10 text-sm text-muted">
            {analystOffer.refund} Full terms in the <Link href="/refund-policy" className="underline underline-offset-2">refund policy</Link>.
            Already have a seat? <Link href={ANALYST_PATH} className="underline underline-offset-2">Go to the course</Link>.
          </p>
        </div>

        <div>
          {email ? <AnalystJoinForm initial={initial} email={email} firstModuleHref={first} /> : <AnalystSignIn inApp={inApp} />}
        </div>
      </section>
    </>
  );
}
