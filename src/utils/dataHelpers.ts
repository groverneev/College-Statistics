import type { SchoolData, YearData } from "@/lib/types";

export function getSortedYears(school: SchoolData): string[] {
  return Object.keys(school.years).sort();
}

export function getLatestYear(school: SchoolData): string | null {
  const years = getSortedYears(school);
  return years.length > 0 ? years[years.length - 1] : null;
}

/** Newest year both schools have reported. */
export function getLatestSharedYear(a: SchoolData, b: SchoolData): string | null {
  return (
    getSortedYears(a)
      .filter((year) => b.years[year])
      .at(-1) ?? null
  );
}

export function getLatestYearData(school: SchoolData): YearData | null {
  const latestYear = getLatestYear(school);
  return latestYear ? (school.years[latestYear] ?? null) : null;
}

export function getSchoolYearRange(school: SchoolData): string | null {
  const years = getSortedYears(school);
  if (years.length === 0) {
    return null;
  }

  const firstYear = years[0];
  const latestYear = years[years.length - 1];
  return `${firstYear.split("-")[0]}-${latestYear.split("-")[1]}`;
}

/**
 * Newest year whose data yields a value, so a figure the latest form left blank falls back
 * to the most recent year that reported it instead of rendering an empty placeholder.
 */
export function latestReported<T>(
  yearData: Record<string, YearData>,
  pick: (data: YearData) => T | null | undefined,
): { year: string; value: T } | null {
  const years = Object.keys(yearData).sort().reverse();
  for (const year of years) {
    const value = pick(yearData[year]);
    if (
      value !== null &&
      value !== undefined &&
      !(typeof value === "number" && !Number.isFinite(value))
    ) {
      return { year, value };
    }
  }
  return null;
}

/**
 * Latest reported SAT composite percentiles within `maxYearGap` years of `referenceYear`
 * (defaulting to the school's newest year). Keeps schools that omitted composite SAT in the
 * most recent CDS (e.g., section-only reporting) without reviving test-blind scores from years ago.
 */
export function recentSatComposite(
  school: SchoolData,
  options?: { referenceYear?: string; requireMedian?: boolean; maxYearGap?: number },
): { year: string; p25: number | null; p50: number | null; p75: number | null } | null {
  const referenceYear = options?.referenceYear ?? getLatestYear(school);
  if (!referenceYear) return null;
  const refStart = Number.parseInt(referenceYear.slice(0, 4), 10);
  if (Number.isNaN(refStart)) return null;
  const maxYearGap = options?.maxYearGap ?? 1;
  const requireMedian = options?.requireMedian ?? false;

  const years = getSortedYears(school).reverse();
  for (const year of years) {
    const start = Number.parseInt(year.slice(0, 4), 10);
    if (Number.isNaN(start) || start > refStart || refStart - start > maxYearGap) continue;
    const composite = school.years[year]?.testScores.sat?.composite;
    if (!composite) continue;
    if (requireMedian) {
      if (typeof composite.p50 === "number" && Number.isFinite(composite.p50)) {
        return {
          year,
          p25: composite.p25 ?? null,
          p50: composite.p50,
          p75: composite.p75 ?? null,
        };
      }
    } else if (
      typeof composite.p25 === "number" &&
      Number.isFinite(composite.p25) &&
      typeof composite.p75 === "number" &&
      Number.isFinite(composite.p75)
    ) {
      return {
        year,
        p25: composite.p25,
        p50: composite.p50 ?? null,
        p75: composite.p75,
      };
    }
  }
  return null;
}

const numberFormat = new Intl.NumberFormat("en-US");
const currencyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatNumber(num: number | null | undefined): string {
  if (typeof num !== "number" || !Number.isFinite(num)) return "-";
  return numberFormat.format(num);
}

export function formatPercent(num: number | null | undefined): string {
  if (typeof num !== "number" || !Number.isFinite(num)) return "-";
  return `${(num * 100).toFixed(1)}%`;
}

export function formatCurrency(num: number | null | undefined): string {
  if (typeof num !== "number" || !Number.isFinite(num)) return "-";
  return currencyFormat.format(num);
}
