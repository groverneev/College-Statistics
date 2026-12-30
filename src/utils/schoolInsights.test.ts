import { describe, expect, test } from "bun:test";
import type { SchoolCardData } from "@/data/schools";
import type { SchoolData, YearData } from "@/lib/types";
import { schoolCards, schoolDataMap } from "@/data/schools";
import {
  buildSchoolChanges,
  buildSchoolRankings,
  getSimilarSchools,
  withLatestRates,
} from "@/utils/schoolInsights";

const year = (applied: number, totalCOA: number, yieldRate: number): YearData => ({
  admissions: { applied, yield: yieldRate },
  testScores: {},
  demographics: { enrollment: {}, byRace: {} },
  costs: { totalCOA },
  financialAid: {},
});

const card = (
  slug: string,
  acceptanceRate: number | null,
  state = "CA",
  control: SchoolCardData["control"] = "private",
): SchoolCardData => ({
  slug,
  name: slug.toUpperCase(),
  color: "#000",
  yearCount: 1,
  yearRange: "2024-2025",
  acceptanceRate,
  enrolled: null,
  yieldRate: null,
  satP25: null,
  satP50: null,
  satP75: null,
  totalCOA: null,
  state,
  control,
});

describe("buildSchoolChanges", () => {
  test("describes changes between the earliest and latest reported years", () => {
    const school: SchoolData = {
      name: "Example College",
      slug: "example",
      years: {
        "2016-2017": year(10000, 60000, 0.4),
        "2025-2026": year(15000, 90000, 0.5),
      },
    };
    const text = buildSchoolChanges(school).join(" ");
    expect(text).toContain(
      "Applications grew 50%, from 10,000 in 2016-2017 to 15,000 in 2025-2026.",
    );
    expect(text).toContain("Yield rose from 40.0% to 50.0%");
    expect(text).toContain("rose 50%, from $60,000 to $90,000");
  });

  test("says nothing with a single year of data", () => {
    const school: SchoolData = {
      name: "One",
      slug: "one",
      years: { "2025-2026": year(1, 1, 0.1) },
    };
    expect(buildSchoolChanges(school)).toEqual([]);
  });
});

describe("buildSchoolRankings", () => {
  test("ranks acceptance rate overall and within the state", () => {
    const cards = [card("a", 0.05), card("b", 0.1), card("c", 0.2, "NY"), card("d", null)];
    expect(buildSchoolRankings(cards[1], cards)).toEqual([
      "Its 10.0% acceptance rate is the 2nd lowest of the 3 colleges on College Statistics.",
      "Among the 2 California schools on the site, it ranks 2nd for selectivity.",
    ]);
  });
});

describe("getSimilarSchools", () => {
  test("prefers close acceptance rates and excludes the school itself", () => {
    const target = card("target", 0.1);
    const cards = [
      target,
      card("near", 0.11),
      card("far", 0.8),
      card("public", 0.1, "CA", "public"),
    ];
    expect(getSimilarSchools(target, cards, 2).map((c) => c.slug)).toEqual(["near", "public"]);
  });

  test("returns nothing when the school has no acceptance rate", () => {
    expect(getSimilarSchools(card("x", null), [card("y", 0.1)])).toEqual([]);
  });
});

test("every college is listed as similar to at least one other", () => {
  const cards = withLatestRates(schoolCards, schoolDataMap);
  const linked = new Set(
    cards.flatMap((card) => getSimilarSchools(card, cards).map(({ slug }) => slug)),
  );
  expect(cards.filter(({ slug }) => !linked.has(slug)).map(({ slug }) => slug)).toEqual([]);
});
