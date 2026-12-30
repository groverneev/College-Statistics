import { expect, test } from "bun:test";
import { schoolDataMap } from "@/data/schools";
import { shortName } from "@/lib/collegeLinks";
import { featuredPairs } from "@/lib/featuredPairs";
import type { SchoolData } from "@/lib/types";
import { getLatestSharedYear } from "@/utils/dataHelpers";
import {
  buildCompareAnswer,
  buildCompareDescription,
  buildCompareDetails,
  compareFactors,
} from "./compareSummary";

const YEAR = "2025-2026";

function school(slug: string, rate: number | null, firstRate = 0.5, extra = {}): SchoolData {
  const year = (acceptanceRate: number | null) => ({
    admissions: { acceptanceRate },
    testScores: {},
    costs: {},
    financialAid: {},
    ...extra,
  });
  return {
    name: schoolDataMap[slug].name,
    slug,
    years: { "2016-2017": year(firstRate), [YEAR]: year(rate) },
  } as unknown as SchoolData;
}

test("the answer names the more selective school in either order", () => {
  const expected =
    "Duke is harder to get into than Emory, going by acceptance rate. In 2025-2026, it admitted 5.0% of applicants, compared with 10.0% at Emory.";
  expect(buildCompareAnswer([school("duke", 0.05), school("emory", 0.1)], YEAR)).toBe(expected);
  expect(buildCompareAnswer([school("emory", 0.1), school("duke", 0.05)], YEAR)).toBe(expected);
});

test("close rates are called even, and a missing rate gives no answer", () => {
  expect(buildCompareAnswer([school("duke", 0.05), school("emory", 0.052)], YEAR)).toStartWith(
    "Duke and Emory are about equally hard to get into.",
  );
  expect(buildCompareAnswer([school("duke", null), school("emory", 0.1)], YEAR)).toBeNull();
  // At high rates the band widens, but not enough to call an 8-point gap even.
  expect(buildCompareAnswer([school("duke", 0.58), school("emory", 0.6)], YEAR)).toContain(
    "equally",
  );
  expect(buildCompareAnswer([school("duke", 0.8), school("emory", 0.88)], YEAR)).toStartWith(
    "Duke is harder",
  );
});

test("details flag a reversed order and skip unreported figures", () => {
  expect(buildCompareDetails([school("duke", 0.05, 0.4), school("emory", 0.1, 0.2)], YEAR)).toEqual(
    [
      "It was the other way around in 2016-2017, when Duke admitted 40.0% and Emory admitted 20.0%.",
    ],
  );
});

test("public prices are labelled in-state", () => {
  const cost = { costs: { totalCOA: 40000 } };
  const text = (a: string, b: string) =>
    buildCompareDetails([school(a, 0.1, 0.1, cost), school(b, 0.1, 0.1, cost)], YEAR).join(" ");
  expect(text("ucla", "usc")).toContain(
    "$40,000 at UCLA for in-state students and $40,000 at USC. Out-of-state students pay more at UCLA.",
  );
  expect(text("ucla", "umich")).toContain(
    "$40,000 at UCLA and $40,000 at Michigan for in-state students. Out-of-state students pay more at both.",
  );
  expect(text("duke", "emory")).not.toContain("state students");
});

test("a wider SAT range is not called a higher one", () => {
  const sat = (p25: number, p75: number) => ({ testScores: { sat: { composite: { p25, p75 } } } });
  const text = (a: object, b: object) =>
    buildCompareDetails([school("lsu", 0.7, 0.7, a), school("texasam", 0.5, 0.5, b)], YEAR).join(
      " ",
    );
  expect(text(sat(1180, 1320), sat(1160, 1390))).toContain("SAT scores are similar:");
  expect(text(sat(1180, 1320), sat(1250, 1390))).toContain("SAT scores are higher at Texas A&M:");
});

test("SAT ranges fall back a year and are not ranked when far fewer students submitted", () => {
  const sat = (submissionRate: number) => ({
    testScores: { sat: { composite: { p25: 1400, p75: 1500 }, submissionRate } },
  });
  const pair = [school("duke", 0.1, 0.1, sat(0.8)), school("emory", 0.1, 0.1, sat(0.2))] as const;
  expect(buildCompareDetails([...pair], YEAR).join(" ")).toContain(
    "80.0% of new students submitted scores at Duke and 20.0% at Emory",
  );
  const details = buildCompareDetails([schoolDataMap.harvard, schoolDataMap.yale], YEAR).join(" ");
  expect(details).toContain("at Harvard (2024-2025)");
  expect(details).not.toContain("0.0% of new students");
});

test("factor differences lead with the widest gap and skip old or qualified ratings", () => {
  const { harvard, brandeis, ucla, ucberkeley, usc } = schoolDataMap;
  expect(compareFactors([ucla, usc], YEAR)?.rows).toContainEqual({
    label: "Recommendation letters",
    left: "Not considered",
    right: "Very important",
  });
  expect(compareFactors([brandeis, harvard], YEAR)).toBeNull();
  const labels = compareFactors([ucla, ucberkeley], YEAR)?.rows.map((r) => r.label);
  expect(labels).not.toContain("Test scores");
});

test("every listed pair has a title and description that fit in search results", () => {
  for (const pair of featuredPairs) {
    const [a, b] = pair.split("-vs-").map((slug) => schoolDataMap[slug]);
    const title = `${shortName(a)} vs. ${shortName(b)} Acceptance Rate: Which Is Harder?`;
    expect(title.length).toBeLessThanOrEqual(75);
    const year = getLatestSharedYear(a, b)!;
    expect(buildCompareDescription([a, b], year).length).toBeLessThanOrEqual(160);
  }
});
