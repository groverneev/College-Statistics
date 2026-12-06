from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ROOT, check_year, extract_dir  # noqa: E402
from prompt import build_prompt  # noqa: E402

# College-Data/ is git-ignored, and Gemini CLI skips ignored files unless told otherwise.
SETTINGS = {"context": {"fileFiltering": {"respectGitIgnore": False}}}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("slug")
    parser.add_argument("year")
    parser.add_argument("--model", default="gemini-4-neon")
    parser.add_argument("--timeout", type=int, default=1200)
    args = parser.parse_args()

    year = check_year(args.year)
    gemini = shutil.which("gemini")
    if not gemini:
        raise SystemExit("gemini CLI not found on PATH (npm i -g @google/gemini-cli)")

    out = extract_dir(args.slug) / f"{year}.gemini.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.unlink(missing_ok=True)
    prompt = build_prompt(args.slug, year, "gemini")

    with tempfile.TemporaryDirectory() as tmp:
        settings = Path(tmp) / "settings.json"
        settings.write_text(json.dumps(SETTINGS), encoding="utf-8")
        env = {**os.environ, "GEMINI_CLI_SYSTEM_SETTINGS_PATH": str(settings)}
        with open(out.with_suffix(".log"), "w", encoding="utf-8") as log:
            subprocess.run(
                [gemini, "-m", args.model, "--approval-mode", "yolo", "-p", ""],
                input=prompt,
                text=True,
                encoding="utf-8",
                cwd=ROOT,
                env=env,
                stdout=log,
                stderr=subprocess.STDOUT,
                timeout=args.timeout,
                check=True,
            )
    if not out.exists():
        raise SystemExit(f"gemini finished without writing {out}")
    print(f"wrote {out}")


if __name__ == "__main__":
    main()
