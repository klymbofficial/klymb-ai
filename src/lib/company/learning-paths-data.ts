import "server-only";
import type { TeamPath } from "@/components/company/learn/LearningPaths";
import { TRACKED, UNTRACKED, displayOf, type DisplayMap } from "@/lib/company/course-display";
import { LEARNING_PATHS, pathForTeam, visibleSteps } from "@/lib/company/learning-paths";
import type { Db } from "@/lib/db/client";

export interface PathTeam {
  id: string;
  name: string;
  /** People on the team now. */
  people: number;
}

/**
 * A company's teams with how many people are on each, for its learning
 * paths (lib/company/learning-paths). `only` narrows it to one team (a team
 * lead's, or an employee's own). Null when it couldn't be read.
 */
export async function loadPathTeams(sql: Db, companyId: string, only?: string | null): Promise<PathTeam[] | null> {
  const { data, error } = await sql.rows<PathTeam>`
    select t.id, t.name,
           (select count(*)::int from course.company_members m where m.team_id = t.id and m.removed_at is null) as people
      from course.teams t
     where t.company_id = ${companyId}::uuid
       and (${only ?? null}::uuid is null or t.id = ${only ?? null}::uuid)
     order by t.name
  `;
  if (error) {
    console.error("path teams read failed:", error.code, error.message);
    return null;
  }
  return data ?? [];
}

const CARDS = new Map([...TRACKED, ...UNTRACKED].map((c) => [c.slug, c]));

/** Each team that has a path, in the paths' own order, with the path's courses this company can see. A path left empty is dropped. */
export function teamPaths(teams: PathTeam[], display: DisplayMap): TeamPath[] {
  return teams
    .flatMap((team) => {
      const path = pathForTeam(team.name);
      if (!path) return [];
      const steps = visibleSteps(path, (slug) => CARDS.has(slug) && displayOf(display, slug) !== "hide").map((slug) => ({ course: CARDS.get(slug)!, display: displayOf(display, slug) }));
      return steps.length ? [{ path, team, steps }] : [];
    })
    .sort((a, b) => LEARNING_PATHS.indexOf(a.path) - LEARNING_PATHS.indexOf(b.path));
}
