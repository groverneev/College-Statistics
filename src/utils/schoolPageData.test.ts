import { expect, test } from "bun:test";
import { allSchools } from "@/data/schools";
import { packSchoolPageData, toSchoolPageData, unpackSchoolPageData } from "./schoolPageData";

/** Removes undefined values and the empty optional groups that packing does not keep. */
function reported(value: unknown): unknown {
  if (typeof value !== "object" || value === null) return value;
  const entries = Object.entries(value)
    .map(([key, child]) => [key, reported(child)] as const)
    .filter(([, child]) => child !== undefined);
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

test("packing keeps every displayed figure for every school", () => {
  for (const school of allSchools) {
    const page = toSchoolPageData(school);
    const unpacked = unpackSchoolPageData(JSON.parse(JSON.stringify(packSchoolPageData(page))));
    expect(reported(unpacked)).toEqual(reported(page));
  }
});

test("a year always has the groups the charts read", () => {
  for (const school of allSchools) {
    const { years } = unpackSchoolPageData(packSchoolPageData(toSchoolPageData(school)));
    for (const data of Object.values(years)) {
      expect(data.demographics.enrollment).toBeDefined();
      expect(data.demographics.byRace).toBeDefined();
      const { byGender } = data.admissions;
      if (byGender) expect(byGender.men && byGender.women).toBeDefined();
    }
  }
});
