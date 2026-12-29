// Submits new and edited pages to IndexNow. Run by .github/workflows/indexnow.yml after `next build`.
// Pages are read from the build output, not the live site: fetching every page after each deploy
// cost about 2,000 Vercel ISR read units per run.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const { HOST, KEY, SUBMIT_ALL, DRY_RUN } = process.env;
const buildDir = ".next/server/app";
const cacheFile = ".indexnow/hashes.json";
const prev = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, "utf8")) : {};

const normalize = (html) =>
  html
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "")
    .replace(/<link\b[^>]*>/gi, "")
    .replace(/\s+/g, " ");

const sitemap = readFileSync(`${buildDir}/sitemap.xml.body`, "utf8");
const urls = [
  ...new Set([...sitemap.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => match[1])),
];
if (urls.length === 0) throw new Error("No URLs in the built sitemap");

const next = {};
const changed = [];
for (const url of urls) {
  const file = `${buildDir}/${new URL(url).pathname.slice(1) || "index"}.html`;
  if (!existsSync(file)) {
    console.log(`skip ${url}: no ${file}`);
    continue;
  }
  next[url] = createHash("sha256")
    .update(normalize(readFileSync(file, "utf8")))
    .digest("hex");
  if (SUBMIT_ALL === "true" || prev[url] !== next[url]) changed.push(url);
}
console.log(`${urls.length} URLs in sitemap, ${changed.length} new or changed`);

for (let i = 0; i < changed.length && DRY_RUN !== "true"; i += 10000) {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: `https://${HOST}/${KEY}.txt`,
      urlList: changed.slice(i, i + 10000),
    }),
  });
  console.log(`IndexNow responded ${res.status}`);
  if (!res.ok && res.status !== 202) {
    console.log(await res.text());
    process.exit(1);
  }
}
for (const url of changed) console.log(`  ${url}`);
mkdirSync(".indexnow", { recursive: true });
writeFileSync(cacheFile, JSON.stringify(next));
