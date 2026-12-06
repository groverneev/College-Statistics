import { execFileSync } from "node:child_process";

function git(args: string[]): string | null {
  try {
    return execFileSync("git", args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

// A shallow clone reports its oldest fetched commit as the last change to every older file,
// so dates are only trusted with full history (VERCEL_DEEP_CLONE=true on Vercel).
const hasFullHistory = git(["rev-parse", "--is-shallow-repository"]) === "false";

/** Most recent commit date touching any of the paths, or undefined when history is unavailable. */
export function lastCommitDate(...paths: string[]): Date | undefined {
  if (!hasFullHistory) return undefined;
  const iso = git(["--literal-pathspecs", "log", "-1", "--format=%cI", "--", ...paths]);
  return iso ? new Date(iso) : undefined;
}
