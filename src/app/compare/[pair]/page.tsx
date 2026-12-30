import { notFound, permanentRedirect } from "next/navigation";
import Link from "@/components/HoverLink";
import ComparePicker from "@/components/ComparePicker";
import CompareBreakdown, { type ComparisonRow } from "@/components/CompareBreakdown";
import CompareFactors from "@/components/CompareFactors";
import CompareTrendCharts, { type CompareTrendPoint } from "@/components/CompareTrendCharts";
import FeaturedPairs from "@/components/FeaturedPairs";
import { getSchoolColor, SCHOOL_METADATA, schoolDataMap } from "@/data/schools";
import {
  featuredPairsFor,
  indexedPairSet,
  pairSlug,
  resolvePairColors,
  shortName,
} from "@/lib/collegeLinks";
import { featuredPairs } from "@/lib/featuredPairs";
import { pageMetadata } from "@/lib/seo";
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  getLatestSharedYear,
  getSchoolYearRange,
  getSortedYears,
  recentSatComposite,
} from "@/utils/dataHelpers";
import {
  buildCompareAnswer,
  buildCompareDescription,
  buildCompareDetails,
  compareFactors,
} from "@/utils/compareSummary";
import type { SchoolData } from "@/lib/types";

type Props = { params: Promise<{ pair: string }> };

export function generateStaticParams() {
  return featuredPairs.map((pair) => ({ pair }));
}

function comparison(pair: string) {
  const parts = pair.split("-vs-");
  if (
    parts.length !== 2 ||
    parts[0] === parts[1] ||
    parts.some((s) => !Object.hasOwn(schoolDataMap, s))
  ) {
    notFound();
  }
  const [a, b] = parts;
  const canonical = pairSlug(a, b);
  const [leftSlug, rightSlug] = canonical.split("-vs-");
  const schools: [SchoolData, SchoolData] = [schoolDataMap[leftSlug], schoolDataMap[rightSlug]];
  const shared = getLatestSharedYear(...schools);
  if (!shared) notFound();
  const title = `${shortName(schools[0])} vs. ${shortName(schools[1])}`;
  const answer = buildCompareAnswer(schools, shared);
  return { title, answer, schools, shared, canonical };
}

export async function generateMetadata({ params }: Props) {
  const { pair } = await params;
  const { title, answer, schools, shared, canonical } = comparison(pair);
  const metadata = pageMetadata({
    title: answer
      ? `${title} Acceptance Rate: Which Is Harder?`
      : `${title}: Acceptance Rates, SAT Scores & Costs – College Statistics`,
    description: buildCompareDescription(schools, shared),
    path: `/compare/${canonical}`,
  });
  if (!indexedPairSet.has(canonical)) {
    return { ...metadata, robots: { index: false, follow: true } };
  }
  return metadata;
}

function formatSatRange(school: SchoolData, shared: string): { text: string; note?: string } {
  const sat = recentSatComposite(school, { referenceYear: shared });
  if (!sat || sat.p25 == null || sat.p75 == null) return { text: "—" };
  const text = `${sat.p25}–${sat.p75}`;
  return sat.year === shared
    ? { text }
    : { text, note: `${sat.year.slice(0, 4)}–${sat.year.slice(7)}` };
}

function formatActRange(school: SchoolData, shared: string): string {
  const act = school.years[shared]?.testScores.act?.composite;
  return act?.p25 != null && act.p75 != null ? `${act.p25}–${act.p75}` : "—";
}

function edRate(school: SchoolData, shared: string): number | null {
  const ed = school.years[shared]?.admissions.earlyDecision;
  if (!ed?.applied || ed.admitted == null || ed.admitted > ed.applied) return null;
  return ed.admitted / ed.applied;
}

function tuitionAndFees(school: SchoolData, shared: string): number | null {
  const c = school.years[shared]?.costs;
  if (!c) return null;
  if (typeof c.tuition === "number" && typeof c.fees === "number") return c.tuition + c.fees;
  return c.tuition ?? null;
}

export default async function PairPage({ params }: Props) {
  const { pair } = await params;
  const { schools, title, answer, shared, canonical } = comparison(pair);
  if (pair !== canonical) {
    permanentRedirect(`/compare/${canonical}`);
  }

  const [left, right] = schools;
  const [colorA, colorB] = resolvePairColors(getSchoolColor(left.slug), getSchoolColor(right.slug));
  const leftShort = shortName(left);
  const rightShort = shortName(right);
  const leftMeta = SCHOOL_METADATA[left.slug];
  const rightMeta = SCHOOL_METADATA[right.slug];

  const leftY = left.years[shared];
  const rightY = right.years[shared];
  const leftSat = formatSatRange(left, shared);
  const rightSat = formatSatRange(right, shared);
  const leftAct = formatActRange(left, shared);
  const rightAct = formatActRange(right, shared);
  const leftEd = edRate(left, shared);
  const rightEd = edRate(right, shared);
  const leftTuition = tuitionAndFees(left, shared);
  const rightTuition = tuitionAndFees(right, shared);

  const allYears = Array.from(new Set([...getSortedYears(left), ...getSortedYears(right)])).sort();
  const trendData: CompareTrendPoint[] = allYears.map((year) => ({
    year,
    shortYear: year.slice(0, 4),
    leftRate: left.years[year]?.admissions.acceptanceRate ?? null,
    rightRate: right.years[year]?.admissions.acceptanceRate ?? null,
    leftApplied: left.years[year]?.admissions.applied ?? null,
    rightApplied: right.years[year]?.admissions.applied ?? null,
    leftCost: left.years[year]?.costs.totalCOA ?? null,
    rightCost: right.years[year]?.costs.totalCOA ?? null,
  }));

  const kpiCards = [
    {
      label: "Acceptance Rate",
      subtext: shared,
      left: formatPercent(leftY.admissions.acceptanceRate),
      right: formatPercent(rightY.admissions.acceptanceRate),
    },
    {
      label: "Entering Class",
      subtext: shared,
      left: formatNumber(leftY.admissions.enrolled),
      right: formatNumber(rightY.admissions.enrolled),
    },
    {
      label: "SAT Middle 50%",
      subtext: leftSat.note || rightSat.note ? `${shared} (latest available)` : shared,
      left: leftSat.text,
      right: rightSat.text,
    },
    {
      label: "Annual Cost (COA)",
      subtext: shared,
      left: formatCurrency(leftY.costs.totalCOA),
      right: formatCurrency(rightY.costs.totalCOA),
    },
  ];

  const admissionsRows: ComparisonRow[] = [
    {
      label: "Acceptance rate",
      leftText: formatPercent(leftY.admissions.acceptanceRate),
      rightText: formatPercent(rightY.admissions.acceptanceRate),
      leftValue: leftY.admissions.acceptanceRate,
      rightValue: rightY.admissions.acceptanceRate,
    },
    {
      label: "Applicants",
      leftText: formatNumber(leftY.admissions.applied),
      rightText: formatNumber(rightY.admissions.applied),
      leftValue: leftY.admissions.applied,
      rightValue: rightY.admissions.applied,
    },
    {
      label: "Admitted",
      leftText: formatNumber(leftY.admissions.admitted),
      rightText: formatNumber(rightY.admissions.admitted),
      leftValue: leftY.admissions.admitted,
      rightValue: rightY.admissions.admitted,
    },
    {
      label: "Enrolled",
      leftText: formatNumber(leftY.admissions.enrolled),
      rightText: formatNumber(rightY.admissions.enrolled),
      leftValue: leftY.admissions.enrolled,
      rightValue: rightY.admissions.enrolled,
    },
    {
      label: "Yield rate",
      leftText: formatPercent(leftY.admissions.yield),
      rightText: formatPercent(rightY.admissions.yield),
      leftValue: leftY.admissions.yield,
      rightValue: rightY.admissions.yield,
    },
    ...(leftEd != null || rightEd != null
      ? [
          {
            label: "Early decision rate",
            leftText: formatPercent(leftEd),
            rightText: formatPercent(rightEd),
            leftValue: leftEd,
            rightValue: rightEd,
          },
        ]
      : []),
  ];

  const testRows: ComparisonRow[] = [
    {
      label: "SAT middle 50%",
      leftText: leftSat.text,
      rightText: rightSat.text,
      leftNote: leftSat.note,
      rightNote: rightSat.note,
    },
    ...(leftAct !== "—" || rightAct !== "—"
      ? [
          {
            label: "ACT middle 50%",
            leftText: leftAct,
            rightText: rightAct,
          },
        ]
      : []),
  ];

  const costRows: ComparisonRow[] = [
    {
      label: "Total cost of attendance",
      leftText: formatCurrency(leftY.costs.totalCOA),
      rightText: formatCurrency(rightY.costs.totalCOA),
      leftValue: leftY.costs.totalCOA,
      rightValue: rightY.costs.totalCOA,
    },
    {
      label: "Tuition & fees",
      leftText: formatCurrency(leftTuition),
      rightText: formatCurrency(rightTuition),
      leftValue: leftTuition,
      rightValue: rightTuition,
    },
    {
      label: "Average aid package",
      leftText: formatCurrency(leftY.financialAid.averageAidPackage),
      rightText: formatCurrency(rightY.financialAid.averageAidPackage),
      leftValue: leftY.financialAid.averageAidPackage,
      rightValue: rightY.financialAid.averageAidPackage,
    },
    {
      label: "Average need-based grant",
      leftText: formatCurrency(leftY.financialAid.averageNeedBasedGrant),
      rightText: formatCurrency(rightY.financialAid.averageNeedBasedGrant),
      leftValue: leftY.financialAid.averageNeedBasedGrant,
      rightValue: rightY.financialAid.averageNeedBasedGrant,
    },
  ];

  const sections = [
    { title: "Admissions", rows: admissionsRows },
    { title: "Test Scores", rows: testRows },
    { title: "Costs & Financial Aid", rows: costRows },
  ];

  const factors = compareFactors(schools, shared);

  const relatedPairs = [left, right].flatMap(({ slug }) =>
    featuredPairsFor(slug)
      .filter((p) => p !== canonical)
      .slice(0, 3),
  );

  return (
    <div className="min-h-screen" style={{ background: "#f5f5f5" }}>
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white">
        <div className="grid grid-cols-2 h-1" aria-hidden>
          <span style={{ backgroundColor: colorA }} />
          <span style={{ backgroundColor: colorB }} />
        </div>

        <div className="max-w-6xl mx-auto px-4 pt-3 pb-9 sm:pt-5 sm:pb-12">
          <div className="flex items-center justify-between gap-3 mb-4 sm:mb-6">
            <Link
              href="/compare"
              className="inline-flex min-h-11 items-center text-white/80 hover:text-white text-sm transition-colors"
            >
              <svg
                className="w-4 h-4 mr-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              All comparisons
            </Link>
          </div>

          <div className="text-center max-w-3xl mx-auto">
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-3">
              <Link
                href={`/${left.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-medium text-white hover:bg-white/20 transition-colors"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: colorA }}
                  aria-hidden
                />
                <span>{leftMeta ? `${leftMeta.state} · ${leftMeta.control}` : leftShort}</span>
              </Link>
              <span className="text-xs font-semibold uppercase tracking-widest text-white/50">
                vs
              </span>
              <Link
                href={`/${right.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-medium text-white hover:bg-white/20 transition-colors"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: colorB }}
                  aria-hidden
                />
                <span>{rightMeta ? `${rightMeta.state} · ${rightMeta.control}` : rightShort}</span>
              </Link>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance">{title}</h1>
            <p className="mt-2 sm:mt-3 text-gray-300 text-sm sm:text-lg leading-relaxed">
              Admissions, test scores, costs, and financial aid for {shared}.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8 -mt-5 space-y-5 sm:space-y-6">
        <ComparePicker
          key={canonical}
          left={left.slug}
          right={right.slug}
          currentPair={canonical}
        />

        {answer && (
          <section
            className="card p-4 sm:p-6 border border-gray-200"
            style={{ backgroundColor: "#ffffff" }}
          >
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800 text-balance">
              Is {leftShort} or {rightShort} harder to get into?
            </h2>
            <p className="mt-2 max-w-3xl font-medium leading-relaxed text-gray-900">{answer}</p>
            <p className="mt-2 max-w-3xl leading-relaxed text-gray-600">
              {buildCompareDetails(schools, shared).join(" ")}
            </p>
          </section>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {kpiCards.map((card) => (
            <div
              key={card.label}
              className="card p-3.5 sm:p-5 border border-gray-200 flex flex-col justify-between"
              style={{ backgroundColor: "#ffffff" }}
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-2 mb-2.5 sm:mb-3">
                <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.06em] text-gray-500">
                  {card.label}
                </span>
                <span className="text-[10px] sm:text-[11px] text-gray-400">{card.subtext}</span>
              </div>
              <div className="space-y-2 tabular-nums">
                <div className="flex items-baseline justify-between gap-1.5">
                  <span className="flex items-center gap-1.5 min-w-0 text-[11px] sm:text-xs font-medium text-gray-600">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: colorA }}
                      aria-hidden
                    />
                    <span className="truncate">{leftShort}</span>
                  </span>
                  <span className="text-sm sm:text-lg font-bold text-gray-900 shrink-0">
                    {card.left}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-1.5">
                  <span className="flex items-center gap-1.5 min-w-0 text-[11px] sm:text-xs font-medium text-gray-600">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: colorB }}
                      aria-hidden
                    />
                    <span className="truncate">{rightShort}</span>
                  </span>
                  <span className="text-sm sm:text-lg font-bold text-gray-900 shrink-0">
                    {card.right}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {factors && (
          <CompareFactors
            left={{ slug: left.slug, name: left.name, shortName: leftShort, color: colorA }}
            right={{ slug: right.slug, name: right.name, shortName: rightShort, color: colorB }}
            {...factors}
          />
        )}

        <CompareTrendCharts
          left={{ slug: left.slug, name: left.name, shortName: leftShort, color: colorA }}
          right={{ slug: right.slug, name: right.name, shortName: rightShort, color: colorB }}
          data={trendData}
        />

        <CompareBreakdown
          left={{ slug: left.slug, name: left.name, shortName: leftShort, color: colorA }}
          right={{ slug: right.slug, name: right.name, shortName: rightShort, color: colorB }}
          year={shared}
          sections={sections}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { school: left, color: colorA },
            { school: right, color: colorB },
          ].map(({ school, color }) => (
            <Link
              key={school.slug}
              href={`/${school.slug}`}
              className="group card p-5 border-t-4 flex items-center justify-between gap-4 hover:shadow-md transition-shadow"
              style={{ borderTopColor: color, backgroundColor: "#ffffff" }}
            >
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-gray-900 truncate">{school.name}</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Full dashboard · {getSortedYears(school).length} years (
                  {getSchoolYearRange(school)})
                </p>
              </div>
              <span
                className="shrink-0 text-sm font-medium inline-flex items-center gap-1"
                style={{ color }}
              >
                Explore
                <span
                  aria-hidden
                  className="inline-block transition-transform group-hover:translate-x-0.5"
                >
                  &rarr;
                </span>
              </span>
            </Link>
          ))}
        </div>

        {relatedPairs.length > 0 && (
          <section className="pt-2">
            <div className="mb-4">
              <p className="section-label mb-1">Keep Exploring</p>
              <h2 className="text-xl font-semibold text-gray-800">Related Comparisons</h2>
            </div>
            <FeaturedPairs variant="cards" pairs={relatedPairs} />
          </section>
        )}
      </div>
    </div>
  );
}
