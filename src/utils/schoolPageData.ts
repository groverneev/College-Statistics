import type { AdmissionsFactorsData, SchoolData, YearData } from "@/lib/types";

// Gender acceptance card is being piloted on these schools before rolling out everywhere.
export const GENDER_CARD_SCHOOLS = new Set(["caltech", "harveymudd", "mit", "uchicago"]);

export interface SchoolPageData {
  name: string;
  slug: string;
  years: Record<string, YearData>;
  admissionsFactors?: Pick<AdmissionsFactorsData, "academic" | "nonacademic">;
}

/** Yearly figures as one array per field, so field names are not repeated for every year. */
export interface PackedSchoolPageData extends Omit<SchoolPageData, "years"> {
  years: string[];
  columns: Record<string, (number | null)[]>;
}

/**
 * The part of a school's record its page displays. Everything passed to the page's client component
 * is serialized into both the HTML and the navigation payload, so unused fields are left out.
 * A chart that needs another field has to add it here.
 */
export function toSchoolPageData({ name, slug, years, profile }: SchoolData): SchoolPageData {
  const factors = profile?.admissionsFactors;
  return {
    name,
    slug,
    years: Object.fromEntries(
      Object.entries(years).map(([year, data]) => [
        year,
        toDisplayedYear(data, GENDER_CARD_SCHOOLS.has(slug)),
      ]),
    ),
    ...(factors && {
      admissionsFactors: { academic: factors.academic, nonacademic: factors.nonacademic },
    }),
  };
}

function toDisplayedYear(data: YearData, withGender: boolean): YearData {
  const { byGender, earlyAction: _earlyAction, ...admissions } = data.admissions;
  const { composite, readingWriting, math } = data.testScores.sat ?? {};
  const { undergraduate, graduate, total } = data.demographics.enrollment;
  const race = data.demographics.byRace;

  return {
    admissions: { ...admissions, ...(withGender && byGender && { byGender }) },
    testScores: data.testScores.sat ? { sat: { composite, readingWriting, math } } : {},
    demographics: {
      enrollment: { undergraduate, graduate, total },
      byRace: {
        white: race.white,
        asian: race.asian,
        hispanicLatino: race.hispanicLatino,
        blackAfricanAmerican: race.blackAfricanAmerican,
        international: race.international,
        twoOrMoreRaces: race.twoOrMoreRaces,
      },
    },
    costs: data.costs,
    financialAid: data.financialAid,
  };
}

type Nested = { [key: string]: Nested | number | undefined };

export function packSchoolPageData({ years, ...school }: SchoolPageData): PackedSchoolPageData {
  const keys = Object.keys(years).sort();
  const columns: PackedSchoolPageData["columns"] = {};

  function collect(node: Nested, path: string, row: number) {
    for (const [key, value] of Object.entries(node)) {
      const field = path ? `${path}.${key}` : key;
      if (typeof value === "number") {
        columns[field] ??= keys.map(() => null);
        columns[field][row] = value;
      } else if (value) {
        collect(value, field, row);
      }
    }
  }
  keys.forEach((year, row) => {
    collect(years[year], "", row);
  });
  return { ...school, years: keys, columns };
}

export function unpackSchoolPageData({
  years,
  columns,
  ...school
}: PackedSchoolPageData): SchoolPageData {
  const rows = years.map((_, row) => {
    // The groups every year has, even when the school reported nothing in them.
    const data: YearData = {
      admissions: {},
      testScores: {},
      demographics: { enrollment: {}, byRace: {} },
      costs: {},
      financialAid: {},
    };
    for (const [field, values] of Object.entries(columns)) {
      const value = values[row];
      if (value === null) continue;
      const path = field.split(".");
      const last = path.pop() as string;
      let node: Nested = data;
      for (const key of path) {
        node[key] ??= {};
        node = node[key] as Nested;
      }
      node[last] = value;
    }
    return data;
  });
  return { ...school, years: Object.fromEntries(years.map((year, row) => [year, rows[row]])) };
}
