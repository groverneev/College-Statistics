import type { SchoolCardData } from "@/data/schools";
import type { SchoolData, YearData } from "@/lib/types";
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  getSortedYears,
  latestReported,
} from "@/utils/dataHelpers";

const STATE_NAMES: Record<string, string> = {
  AL: "Alabama",
  AK: "Alaska",
  AZ: "Arizona",
  AR: "Arkansas",
  CA: "California",
  CO: "Colorado",
  CT: "Connecticut",
  DC: "Washington, D.C.",
  DE: "Delaware",
  FL: "Florida",
  GA: "Georgia",
  HI: "Hawaii",
  IA: "Iowa",
  ID: "Idaho",
  IL: "Illinois",
  IN: "Indiana",
  KS: "Kansas",
  KY: "Kentucky",
  LA: "Louisiana",
  MA: "Massachusetts",
  MD: "Maryland",
  ME: "Maine",
  MI: "Michigan",
  MN: "Minnesota",
  MO: "Missouri",
  MS: "Mississippi",
  MT: "Montana",
  NC: "North Carolina",
  ND: "North Dakota",
  NE: "Nebraska",
  NH: "New Hampshire",
  NJ: "New Jersey",
  NM: "New Mexico",
  NV: "Nevada",
  NY: "New York",
  OH: "Ohio",
  OK: "Oklahoma",
  OR: "Oregon",
  PA: "Pennsylvania",
  RI: "Rhode Island",
  SC: "South Carolina",
  SD: "South Dakota",
  TN: "Tennessee",
  TX: "Texas",
  UT: "Utah",
  VA: "Virginia",
  VT: "Vermont",
  WA: "Washington",
  WI: "Wisconsin",
  WV: "West Virginia",
  WY: "Wyoming",
};

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
}

/** Earliest and latest years that both report a value, so a change is never computed across a gap. */
function endpoints(
  school: SchoolData,
  pick: (data: YearData) => number | null | undefined,
): { firstYear: string; first: number; lastYear: string; last: number } | null {
  const reported = getSortedYears(school).filter((year) => isNumber(pick(school.years[year])));
  if (reported.length < 2) return null;
  const firstYear = reported[0];
  const lastYear = reported[reported.length - 1];
  return {
    firstYear,
    first: pick(school.years[firstYear]) as number,
    lastYear,
    last: pick(school.years[lastYear]) as number,
  };
}

function satMidpoint(data: YearData): number | null {
  const composite = data.testScores.sat?.composite;
  if (isNumber(composite?.p50)) return composite.p50;
  return isNumber(composite?.p25) && isNumber(composite?.p75)
    ? (composite.p25 + composite.p75) / 2
    : null;
}

function percentChange(first: number, last: number): string {
  const change = (last - first) / first;
  return `${Math.abs(Math.round(change * 100))}%`;
}

/** Sentences describing how the school changed between its earliest and latest reported years. */
export function buildSchoolChanges(school: SchoolData): string[] {
  const sentences: string[] = [];

  const applied = endpoints(school, (d) => d.admissions.applied);
  if (applied && applied.first > 0 && applied.first !== applied.last) {
    const direction = applied.last > applied.first ? "grew" : "fell";
    sentences.push(
      `Applications ${direction} ${percentChange(applied.first, applied.last)}, from ${formatNumber(applied.first)} in ${applied.firstYear} to ${formatNumber(applied.last)} in ${applied.lastYear}.`,
    );
  }

  const yieldRate = endpoints(school, (d) => d.admissions.yield);
  if (yieldRate) {
    const points = Math.round((yieldRate.last - yieldRate.first) * 1000) / 10;
    if (Math.abs(points) >= 1) {
      sentences.push(
        `Yield ${points > 0 ? "rose" : "fell"} from ${formatPercent(yieldRate.first)} to ${formatPercent(yieldRate.last)} over the same period.`,
      );
    }
  }

  const sat = endpoints(school, satMidpoint);
  if (sat) {
    const points = Math.round(sat.last - sat.first);
    if (Math.abs(points) >= 10) {
      sentences.push(
        `The middle of the SAT range ${points > 0 ? "rose" : "fell"} about ${Math.abs(points)} points between ${sat.firstYear} and ${sat.lastYear}.`,
      );
    }
  }

  // Some forms report 0 for a blank submission rate, so only positive rates count.
  const submission = endpoints(school, (d) => {
    const rate = d.testScores.sat?.submissionRate;
    return isNumber(rate) && rate > 0 ? rate : null;
  });
  if (submission && Math.abs(submission.last - submission.first) >= 0.05) {
    sentences.push(
      `The share of enrolled students submitting SAT scores went from ${formatPercent(submission.first)} in ${submission.firstYear} to ${formatPercent(submission.last)} in ${submission.lastYear}.`,
    );
  }

  const cost = endpoints(school, (d) => d.costs.totalCOA);
  if (cost && cost.first > 0 && cost.first !== cost.last) {
    sentences.push(
      `The total cost of attendance ${cost.last > cost.first ? "rose" : "fell"} ${percentChange(cost.first, cost.last)}, from ${formatCurrency(cost.first)} to ${formatCurrency(cost.last)}.`,
    );
  }

  const international = endpoints(school, (d) => {
    const count = d.demographics.byRace.international;
    const total = d.demographics.enrollment.undergraduate;
    return isNumber(count) && isNumber(total) && total > 0 ? count / total : null;
  });
  if (international && Math.abs(international.last - international.first) >= 0.01) {
    sentences.push(
      `International students made up ${formatPercent(international.last)} of undergraduates in ${international.lastYear}, compared with ${formatPercent(international.first)} in ${international.firstYear}.`,
    );
  }

  return sentences;
}

/** Sentences placing the school among every other school on the site. */
export function buildSchoolRankings(school: SchoolCardData, cards: SchoolCardData[]): string[] {
  const sentences: string[] = [];

  if (isNumber(school.acceptanceRate)) {
    const rate = school.acceptanceRate;
    const rated = cards.filter((card) => isNumber(card.acceptanceRate));
    const rank = rated.filter((card) => (card.acceptanceRate as number) < rate).length + 1;
    sentences.push(
      `Its ${formatPercent(rate)} acceptance rate is the ${ordinal(rank)} lowest of the ${rated.length} colleges on College Statistics.`,
    );

    const stateName = STATE_NAMES[school.state];
    const inState = rated.filter((card) => card.state === school.state);
    if (stateName && inState.length > 1) {
      const stateRank = inState.filter((card) => (card.acceptanceRate as number) < rate).length + 1;
      sentences.push(
        stateRank === 1
          ? `It is the most selective of the ${inState.length} ${stateName} schools on the site.`
          : `Among the ${inState.length} ${stateName} schools on the site, it ranks ${ordinal(stateRank)} for selectivity.`,
      );
    }
  }

  return sentences;
}

/**
 * Schools a visitor is most likely to compare against: closest acceptance rate (on a log scale,
 * so 4% vs. 5% counts as close as 40% vs. 50%), nudged toward the same state and the same
 * public/private control.
 */
/**
 * Fills a missing acceptance rate from the newest year that reported one. Without a rate a school
 * cannot be matched, which would leave its page with no similar schools and none linking to it.
 */
export function withLatestRates(
  cards: SchoolCardData[],
  schools: Record<string, SchoolData>,
): SchoolCardData[] {
  return cards.map((card) => {
    if (card.acceptanceRate !== null) return card;
    const years = schools[card.slug]?.years ?? {};
    const rate = latestReported(years, (data) => data.admissions.acceptanceRate);
    return { ...card, acceptanceRate: rate?.value ?? null };
  });
}

export function getSimilarSchools(
  school: SchoolCardData,
  cards: SchoolCardData[],
  count = 8,
): SchoolCardData[] {
  if (!isNumber(school.acceptanceRate) || school.acceptanceRate <= 0) return [];
  const target = Math.log(school.acceptanceRate);

  return cards
    .filter(
      (card) =>
        card.slug !== school.slug && isNumber(card.acceptanceRate) && card.acceptanceRate > 0,
    )
    .map((card) => {
      let score = Math.abs(Math.log(card.acceptanceRate as number) - target);
      if (card.control !== school.control) score += 0.35;
      if (card.state === school.state) score -= 0.15;
      return { card, score };
    })
    .sort((a, b) => a.score - b.score || a.card.name.localeCompare(b.card.name))
    .slice(0, count)
    .map(({ card }) => card);
}
