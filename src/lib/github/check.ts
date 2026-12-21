import type { DayCheckResult, DayRules, RuleResult } from "@/lib/github/day-rules";

/**
 * Runs one day's rules against the files read at a commit. Pure: the caller
 * reads the files (src/lib/github/verify.ts) and passes them in.
 *
 * `files` maps a path to its text, or null when the file is not in the
 * repository. Paths are matched case-insensitively, so "Day-01/Prompts.md"
 * counts for "day-01/prompts.md".
 */
export function checkDay(rules: DayRules, files: Map<string, string | null>): DayCheckResult {
  const byLower = new Map<string, string | null>();
  for (const [path, text] of files) {
    const key = normalisePath(path);
    // A present copy wins over a missing one under the same lowered name.
    if (!byLower.has(key) || byLower.get(key) === null) byLower.set(key, text);
  }

  const results: RuleResult[] = [];
  for (const file of rules.files) {
    const text = byLower.get(normalisePath(file.path)) ?? null;
    if (text === null) {
      results.push({ path: file.path, label: file.description, passed: false, detail: `${file.path} is not in your repository yet` });
      continue;
    }

    const trimmed = text.trim();
    if (file.minChars !== undefined && trimmed.length < file.minChars) {
      const detail = trimmed.length === 0
        ? `${file.path} is empty`
        : `${file.path} is too short: it has ${trimmed.length} characters, and needs at least ${file.minChars}`;
      results.push({ path: file.path, label: file.description, passed: false, detail });
    } else {
      results.push({ path: file.path, label: file.description, passed: true });
    }

    for (const rule of file.contains ?? []) {
      const need = rule.minCount ?? 1;
      const found = countMatches(text, rule.pattern, rule.flags ?? "im");
      if (found === null) {
        results.push({ path: file.path, label: rule.label, passed: false, detail: `This check could not be run (the rule is broken). Tell your admin.` });
      } else if (found >= need) {
        results.push({ path: file.path, label: rule.label, passed: true });
      } else if (need === 1) {
        results.push({ path: file.path, label: rule.label, passed: false, detail: `${file.path} does not have this yet: ${rule.label}` });
      } else {
        results.push({ path: file.path, label: rule.label, passed: false, detail: `${file.path} needs ${need} of these and has ${found}: ${rule.label}` });
      }
    }

    for (const rule of file.lacks ?? []) {
      const found = countMatches(text, rule.pattern, rule.flags ?? "im");
      if (found === null) {
        results.push({ path: file.path, label: rule.label, passed: false, detail: `This check could not be run (the rule is broken). Tell your admin.` });
      } else if (found === 0) {
        results.push({ path: file.path, label: rule.label, passed: true });
      } else {
        results.push({ path: file.path, label: rule.label, passed: false, detail: `${file.path} isn't finished yet: ${rule.label}` });
      }
    }
  }

  return { passed: results.length > 0 && results.every((r) => r.passed), results };
}

function normalisePath(path: string): string {
  return path.trim().replace(/^\/+/, "").toLowerCase();
}

/** Global matches of the pattern, or null when the pattern is not a valid RegExp. */
function countMatches(text: string, pattern: string, flags: string): number | null {
  let re: RegExp;
  try {
    re = new RegExp(pattern, flags.includes("g") ? flags : `${flags}g`);
  } catch {
    return null;
  }
  let count = 0;
  for (const match of text.matchAll(re)) {
    count += 1;
    // An empty match would otherwise count once per character.
    if (match[0] === "") break;
  }
  return count;
}
