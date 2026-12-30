import { SCHOOL_METADATA } from "@/data/schools";
import { shortName } from "@/lib/collegeLinks";
import type { AdmissionsFactorImportance, SchoolData } from "@/lib/types";
import {
  formatCurrency,
  formatPercent,
  getSortedYears,
  recentSatComposite,
} from "@/utils/dataHelpers";

type Pair = [SchoolData, SchoolData];

// Too close to call: under one percentage point apart (4.2% and 4.7%), or within 5% of each other
// where rates are high enough for that to be the wider band (58% and 60%).
const CLOSE_POINTS = 0.01;
const CLOSE_SHARE = 0.05;

// SAT ranges are not comparable when far more students submitted scores at one school.
const SUBMISSION_GAP = 0.3;

/** Index of the more selective school, "even" when too close to call, or null without both rates. */
function moreSelective(schools: Pair, year: string): 0 | 1 | "even" | null {
  const [a, b] = schools.map((s) => s.years[year]?.admissions.acceptanceRate);
  if (!a || !b) return null;
  if (Math.abs(a - b) < Math.max(CLOSE_POINTS, CLOSE_SHARE * Math.max(a, b))) return "even";
  return a < b ? 0 : 1;
}

function rateAt(school: SchoolData, year: string): string {
  return formatPercent(school.years[year].admissions.acceptanceRate);
}

/** Says which school is harder to get into, or null when either rate is missing. */
export function buildCompareAnswer(schools: Pair, year: string): string | null {
  const harder = moreSelective(schools, year);
  if (harder === null) return null;
  const [a, b] = schools;
  if (harder === "even") {
    return `${shortName(a)} and ${shortName(b)} are about equally hard to get into. In ${year}, ${shortName(a)} admitted ${rateAt(a, year)} of applicants and ${shortName(b)} admitted ${rateAt(b, year)}.`;
  }
  const first = schools[harder];
  const second = schools[1 - harder];
  return `${shortName(first)} is harder to get into than ${shortName(second)}, going by acceptance rate. In ${year}, it admitted ${rateAt(first, year)} of applicants, compared with ${rateAt(second, year)} at ${shortName(second)}.`;
}

/** Meta description, short enough for search results to show whole. */
export function buildCompareDescription(schools: Pair, year: string): string {
  const compare = "Compare SAT scores, costs, aid and what each school looks for.";
  if (moreSelective(schools, year) === null) return compare;
  const [a, b] = schools;
  return `${shortName(a)} admitted ${rateAt(a, year)} of applicants and ${shortName(b)} admitted ${rateAt(b, year)} in ${year}. ${compare}`;
}

/** Sentences on how the gap changed, SAT scores, cost, and grants, skipping anything unreported. */
export function buildCompareDetails(schools: Pair, year: string): string[] {
  const [a, b] = schools;
  const [nameA, nameB] = schools.map(shortName);
  const [yearA, yearB] = schools.map((s) => s.years[year]);
  const sentences: string[] = [];

  const now = moreSelective(schools, year);
  const firstYear = getSortedYears(a).find((y) => moreSelective(schools, y) !== null);
  if (now !== null && firstYear && Number(year.slice(0, 4)) - Number(firstYear.slice(0, 4)) >= 3) {
    const then = moreSelective(schools, firstYear);
    const reversed = now !== "even" && then !== "even" && now !== then;
    sentences.push(
      `${reversed ? `It was the other way around in ${firstYear}, when` : `In ${firstYear},`} ${nameA} admitted ${rateAt(a, firstYear)} and ${nameB} admitted ${rateAt(b, firstYear)}.`,
    );
  }

  const [satA, satB] = schools.map((school) => {
    const sat = recentSatComposite(school, { referenceYear: year });
    if (sat?.p25 == null || sat.p75 == null) return null;
    return {
      text: `${sat.p25}–${sat.p75}`,
      note: sat.year === year ? "" : ` (${sat.year})`,
      p25: sat.p25,
      p75: sat.p75,
      submitted: school.years[sat.year].testScores.sat?.submissionRate,
    };
  });
  if (satA && satB) {
    const ranges = `${satA.text} at ${nameA}${satA.note} and ${satB.text} at ${nameB}${satB.note}`;
    const [rateA, rateB] = [satA.submitted, satB.submitted];
    // A zero next to a reported range means the share was left blank.
    if (rateA && rateB && Math.abs(rateA - rateB) >= SUBMISSION_GAP) {
      sentences.push(
        `The middle 50% of SAT scores is ${ranges}, but these are hard to compare: ${formatPercent(rateA)} of new students submitted scores at ${nameA} and ${formatPercent(rateB)} at ${nameB}.`,
      );
    } else {
      // A wider range is not a higher one, so both ends have to agree.
      const [low, high] = [satA.p25 - satB.p25, satA.p75 - satB.p75];
      const higher =
        Math.abs(low + high) < 40 || low * high < 0 ? null : low + high > 0 ? nameA : nameB;
      sentences.push(
        `SAT scores are ${higher ? `higher at ${higher}` : "similar"}: the middle 50% is ${ranges}.`,
      );
    }
  }

  // Public schools report their in-state price, which is not comparable for everyone else.
  const isPublic = schools.map((s) => SCHOOL_METADATA[s.slug]?.control === "public");
  if (yearA.costs.totalCOA && yearB.costs.totalCOA) {
    const cost = (d: typeof yearA, i: number) =>
      `${formatCurrency(d.costs.totalCOA)} at ${[nameA, nameB][i]}${isPublic[i] && !isPublic[1 - i] ? " for in-state students" : ""}`;
    const bothPublic = isPublic[0] && isPublic[1];
    sentences.push(
      `Before financial aid, a year costs ${cost(yearA, 0)} and ${cost(yearB, 1)}${bothPublic ? " for in-state students" : ""}.`,
    );
    if (isPublic[0] || isPublic[1]) {
      sentences.push(
        `Out-of-state students pay more at ${bothPublic ? "both" : isPublic[0] ? nameA : nameB}.`,
      );
    }
  }

  const grants = [yearA, yearB].map((d) => d.financialAid.averageNeedBasedGrant);
  if (grants[0] && grants[1]) {
    sentences.push(
      `The average need-based grant is ${formatCurrency(grants[0])} at ${nameA} and ${formatCurrency(grants[1])} at ${nameB}.`,
    );
  }

  return sentences;
}

const IMPORTANCE: Record<AdmissionsFactorImportance, { rank: number; label: string }> = {
  not_considered: { rank: 0, label: "Not considered" },
  considered: { rank: 1, label: "Considered" },
  important: { rank: 2, label: "Important" },
  very_important: { rank: 3, label: "Very important" },
};

const FACTORS = {
  rigorOfSecondarySchoolRecord: "Course rigor",
  academicGpa: "GPA",
  standardizedTestScores: "Test scores",
  applicationEssay: "Essays",
  recommendations: "Recommendation letters",
  classRank: "Class rank",
  extracurricularActivities: "Extracurriculars",
  talentAbility: "Talent or ability",
  characterPersonalQualities: "Character",
  interview: "Interview",
  levelOfApplicantsInterest: "Interest in the school",
  alumniRelation: "Alumni in the family",
  firstGeneration: "First-generation status",
  stateResidency: "State residency",
  geographicalResidence: "Where you live",
  volunteerWork: "Volunteer work",
  workExperience: "Work experience",
  religiousAffiliationCommitment: "Religious affiliation",
};
type Factor = keyof typeof FACTORS;

// Ratings the school's own CDS limits to some applicants, so the plain rating would mislead.
const QUALIFIED: Record<string, Factor[]> = {
  bostonuniversity: ["talentAbility"],
  ucberkeley: ["standardizedTestScores", "recommendations"],
};

const MAX_RATING_AGE = 2;

/** Where two schools disagree most on what counts, or null without recent ratings from both. */
export function compareFactors(schools: Pair, year: string) {
  const [a, b] = schools.map((school) => {
    const factors = school.profile?.admissionsFactors;
    if (!factors) return null;
    const age = Number(year.slice(0, 4)) - Number(factors.sourceYear.slice(0, 4));
    if (age > MAX_RATING_AGE) return null;
    return { year: factors.sourceYear, ratings: { ...factors.academic, ...factors.nonacademic } };
  });
  if (!a || !b) return null;

  const all = (Object.keys(FACTORS) as Factor[])
    .filter((key) => !schools.some((school) => QUALIFIED[school.slug]?.includes(key)))
    .map((key) => {
      const [left, right] = [IMPORTANCE[a.ratings[key]], IMPORTANCE[b.ratings[key]]];
      return {
        label: FACTORS[key],
        left: left.label,
        right: right.label,
        gap: Math.abs(left.rank - right.rank),
        bothTop: left.rank === 3 && right.rank === 3,
      };
    });
  const differing = all.filter((f) => f.gap > 0).sort((x, y) => y.gap - x.gap);
  if (differing.length === 0) return null;
  // One step apart is a small difference, so those only fill out a short list.
  const big = differing.filter((f) => f.gap > 1).length;
  return {
    rows: differing
      .slice(0, Math.min(6, Math.max(3, big)))
      .map(({ label, left, right }) => ({ label, left, right })),
    agreed: all.filter((f) => f.bothTop).map((f) => f.label),
    years: [a.year, b.year] as [string, string],
  };
}
