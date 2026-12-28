import Link from "next/link";
import { openHackathon } from "@/data/hackathon";

/**
 * The invitation to the next hackathon, on the pages people open from a
 * certificate someone shared (user, 29 Dec), in the certificate's own black
 * and orange, with the way to Hold On that the certificate prints. Shows
 * nothing when no event is taking registrations.
 */
export function NextHackathon() {
  const next = openHackathon();
  if (!next) return null;
  return (
    <aside aria-labelledby="next-hackathon" className="flex flex-col items-start gap-5 rounded-md bg-[#111111] p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
      <div className="flex flex-col gap-2">
        <h2 id="next-hackathon" className="display m-0 text-2xl sm:text-3xl">You can be the next winner.</h2>
        <p className="m-0 max-w-[50ch] text-pretty text-white/85">{next.name} is open for registration. 48 hours, online and free, solo or in a team of up to three.</p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-1 sm:flex-col sm:items-stretch sm:text-center">
        <Link href={`/hackathons/${next.slug}#register`} className="inline-flex min-h-12 items-center justify-center rounded-md bg-[#fb4828] px-6 font-bold text-[#111111] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Register now</Link>
        {/* One file outside the app (next.config.ts), so an ordinary link. */}
        <a href="/hold-on" className="inline-flex min-h-11 items-center justify-center font-bold text-white underline underline-offset-4 hover:text-[#fb4828] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Relive the 48 hours</a>
      </div>
    </aside>
  );
}
