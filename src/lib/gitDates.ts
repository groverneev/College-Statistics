import { execFileSync } from "node:child_process";

function git(args: string[]): string | null {
  try {
    return execFileSync("git", args, {
      encoding: "utf8",
      maxBuffer: 10 * 1024 * 1024,
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

// A shallow clone reports its oldest fetched commit as the last change to every older file,
// so dates are only trusted with full history (VERCEL_DEEP_CLONE=true on Vercel).
const hasFullHistory = git(["rev-parse", "--is-shallow-repository"]) === "false";

/** Read the latest change to each file and the shared template in one history walk. */
export function lastCommitDates(directory: string, sharedPaths: string[]) {
  const dates = new Map<string, Date>();
  let sharedDate: Date | undefined;
  if (hasFullHistory) {
    const log = git([
      "--literal-pathspecs",
      "log",
      "--format=@%cI",
      "--name-only",
      "--no-renames",
      "--",
      directory,
      ...sharedPaths,
    ]);
    let date: Date | undefined;
    for (const line of log?.split("\n") ?? []) {
      if (line.startsWith("@")) {
        date = new Date(line.slice(1));
      } else if (line && date) {
        if (!line.startsWith(`${directory}/`)) {
          sharedDate = date;
          break;
        }
        if (!dates.has(line)) dates.set(line, date);
      }
    }
  }
  return (path: string) => dates.get(path) ?? sharedDate;
}

/** Read the most recent commit date touching any of the given paths. */
export function latestCommitDate(paths: string[]): Date | undefined {
  if (!hasFullHistory || paths.length === 0) return undefined;
  const iso = git(["--literal-pathspecs", "log", "-1", "--format=%cI", "--", ...paths]);
  return iso ? new Date(iso) : undefined;
}
