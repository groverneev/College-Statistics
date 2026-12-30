import { join } from "node:path";
import { getLatestYear, getLatestSharedYear } from "@/utils/dataHelpers";
import {
  allSchools,
  SCHOOL_METADATA,
  schoolCards,
  schoolDataMap,
  toSchoolCardData,
  type SearchableSchool,
} from "@/data/schools";
import { featuredPairs } from "@/lib/featuredPairs";

const searchableSchools: SearchableSchool[] = schoolCards.map(({ slug, name, acceptanceRate }) => ({
  slug,
  name,
  acceptanceRate: acceptanceRate ?? 0,
  aliases: SCHOOL_METADATA[slug]?.aliases ?? [],
}));

// The search box loads this file on first use instead of every page embedding the full list.
await Bun.write(
  join(import.meta.dir, "../public/search-index.json"),
  JSON.stringify(searchableSchools),
);

// Keep full CDS histories out of the shared Open Graph metadata, API routes and browser.
const latestYears = Object.fromEntries(
  allSchools.map((school) => [school.slug, getLatestYear(school)]),
);
const sharedYearCards = Object.fromEntries(
  featuredPairs.flatMap((pair) => {
    const [a, b] = pair.split("-vs-").map((slug) => schoolDataMap[slug]);
    if (getLatestYear(a) === getLatestYear(b)) return [];
    const shared = getLatestSharedYear(a, b);
    return [[pair, [toSchoolCardData(a, shared), toSchoolCardData(b, shared)]]];
  }),
);
await Bun.write(
  join(import.meta.dir, "../src/data/school-index.generated.js"),
  `export const availableSchoolSlugs = ${JSON.stringify(Object.keys(latestYears))};
export const latestYears = ${JSON.stringify(latestYears)};
export const schoolCards = ${JSON.stringify(schoolCards)};
export const sharedYearCards = ${JSON.stringify(sharedYearCards)};
`,
);
