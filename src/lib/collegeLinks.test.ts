import { expect, test } from "bun:test";
import { allSchools, schoolDataMap } from "@/data/schools";
import { featuredPairsFor, pairSlug, shortName } from "./collegeLinks";
import { featuredPairs } from "./featuredPairs";
import { csuGuides } from "./csuGuides";
import { ucCampuses, ucFields, ucProfiles, ucRate, ucRows } from "./ucGuides";
import { csuData } from "@/data/csu";
import { getLatestSharedYear, recentSatComposite } from "@/utils/dataHelpers";

test("comparisons have one URL in either order and distinct readable labels", () => {
  const names = allSchools.map(shortName);
  expect(new Set(names).size).toBe(allSchools.length);
  expect(names.some((name) => name.startsWith("University of "))).toBe(false);
  expect(pairSlug("mit", "duke")).toBe(pairSlug("duke", "mit"));
  for (const pair of featuredPairs) {
    const [a, b] = pair.split("-vs-");
    expect(pairSlug(b, a)).toBe(pair);
    // The first 20 launched with hand-set URLs. Reversing any other would loop cached redirects.
    if (featuredPairs.indexOf(pair) >= 20) expect(a < b).toBe(true);
    // Each page answers which school is harder to get into, so both need a recent acceptance rate.
    const shared = getLatestSharedYear(schoolDataMap[a], schoolDataMap[b])!;
    expect(shared >= "2024-2025").toBe(true);
    for (const slug of [a, b]) {
      expect(schoolDataMap[slug].years[shared].admissions.acceptanceRate).toBeGreaterThan(0);
      expect(featuredPairsFor(slug)).toContain(pair);
    }
  }
  expect(new Set(featuredPairs.map((p) => p.split("-vs-").sort().join())).size).toBe(
    featuredPairs.length,
  );
});

test("California guides have unique paths, multi-campus discipline pages and reciprocal links", () => {
  const guides = [...ucCampuses, ...ucFields, ...csuGuides];
  expect(new Set(guides.map((g) => g.href)).size).toBe(guides.length);
  for (const campus of csuGuides) expect(csuData.campuses[campus.key]).toBeDefined();
  for (const campus of ucCampuses) expect(schoolDataMap[ucProfiles[campus.code]]).toBeDefined();
  for (const field of ucFields) expect(ucRows(field.slug).length).toBeGreaterThan(1);
  expect(ucFields.some((f) => f.slug === "pharmacy")).toBe(false);
  expect(ucRows("irvine").find((r) => r.name === "Pharmacy")?.href).toBeUndefined();
  for (const page of [...ucCampuses, ...ucFields]) {
    const rows = ucRows(page.slug);
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      if (!row.href) continue;
      expect(ucRows(row.href.slice(4)).find((other) => other.href === page.href)?.values).toEqual(
        row.values,
      );
    }
  }
});

test("UC admission rates distinguish zero admits from suppressed counts", () => {
  const data = {
    applicants: 20,
    admits: 0,
    enrollees: null,
    admitGpaRange: null,
    enrolleeGpaRange: null,
  };
  expect(ucRate(data)).toBe(0);
  expect(ucRate({ ...data, admits: null })).toBeNull();
  expect(ucRate({ ...data, applicants: 0 })).toBeNull();
  const irvine = ucRows("computer-science", 2025, 2024).find((r) => r.name === "UC Irvine");
  expect(irvine?.values.slice(0, 2)).toEqual([1874 / 6794, 1874 / 9187]);
});

test("recentSatComposite includes 1-year fallback without reviving test-blind scores", () => {
  expect(recentSatComposite(schoolDataMap.harvard, { requireMedian: true })?.year).toBe(
    "2024-2025",
  );
  expect(recentSatComposite(schoolDataMap.caltech, { requireMedian: true })?.p50).toBe(1565);
  expect(recentSatComposite(schoolDataMap.upenn, { requireMedian: true })?.p50).toBe(1550);
  expect(recentSatComposite(schoolDataMap.ucla, { requireMedian: true })).toBeNull();
});
