# College Statistics

Next.js application for publishing Common Data Set statistics.

## Project Rules

- Work directly in the main repository; do not create git worktrees.
- Do not add a `Co-Authored-By: __model_name__` trailer to commits.
- To add a college or new CDS years, follow `skills/add-college/SKILL.md`.
- Do not write data-update notes or reports anywhere in the repo (no `docs/` files). Summarize what you did in your final message only.
- On individual school pages (`src/app/[school]`), don't add source or methodology info (source labels, footnotes, caveats under charts) without asking first. This rule doesn't apply to other pages, such as trend stories.

## Comparison Pages and Google

In December 2026 we opened more college comparison pages to search engines (20 to 120) and began manually requesting indexing for the new ones in Google Search Console, a few each day. The rest stay `noindex` until these earn clicks. The lists are in `src/lib/featuredPairs.ts`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
