import { notFound, permanentRedirect } from "next/navigation";
import Link from "@/components/HoverLink";
import ComparePicker from "@/components/ComparePicker";
import { DiscoveryPage } from "@/components/Discovery";
import HeroTrendChart from "@/components/HeroTrendChart";
import { schoolDataMap } from "@/data/schools";
import { featuredPairs, featuredPairSet, pairSlug, shortName } from "@/lib/collegeLinks";
import { pageMetadata } from "@/lib/seo";
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  getSortedYears,
  recentSatComposite,
} from "@/utils/dataHelpers";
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
  )
    notFound();
  const [a, b] = parts;
  const canonical = pairSlug(a, b);
  const [leftSlug, rightSlug] = canonical.split("-vs-");
  const schools = [schoolDataMap[leftSlug], schoolDataMap[rightSlug]];
  const shared = getSortedYears(schools[0])
    .filter((y) => schools[1].years[y])
    .at(-1);
  if (!shared) notFound();
  const title = schools.map(shortName).join(" vs. ");
  const rates = schools.map((s) => s.years[shared].admissions.acceptanceRate);
  const intro = rates.every((v) => v != null)
    ? `In ${shared}, ${shortName(schools[0])} admitted ${formatPercent(rates[0])} of applicants and ${shortName(schools[1])} admitted ${formatPercent(rates[1])}.`
    : `Compare admissions and costs for ${shared}.`;
  return { title, intro, schools, shared, canonical };
}

export async function generateMetadata({ params }: Props) {
  const { pair } = await params;
  const { title, intro, canonical } = comparison(pair);
  const metadata = pageMetadata({
    title: `${title}: Acceptance Rates, SAT Scores & Costs – College Statistics`,
    description: `${intro} Compare class sizes, SAT scores, financial aid and admissions trends.`,
    path: `/compare/${canonical}`,
  });
  if (!featuredPairSet.has(canonical)) {
    return { ...metadata, robots: { index: false, follow: true } };
  }
  return metadata;
}

function formatSatRange(school: SchoolData, shared: string): string {
  const sat = recentSatComposite(school, { referenceYear: shared });
  if (!sat || sat.p25 == null || sat.p75 == null) return "-";
  const range = `${sat.p25}–${sat.p75}`;
  return sat.year === shared ? range : `${range} (${sat.year.slice(0, 4)}–${sat.year.slice(7)})`;
}

const metrics: [string, (school: SchoolData, shared: string) => string][] = [
  ["Acceptance rate", (s, y) => formatPercent(s.years[y].admissions.acceptanceRate)],
  ["Applicants", (s, y) => formatNumber(s.years[y].admissions.applied)],
  ["Admitted", (s, y) => formatNumber(s.years[y].admissions.admitted)],
  ["Enrolled", (s, y) => formatNumber(s.years[y].admissions.enrolled)],
  ["Yield", (s, y) => formatPercent(s.years[y].admissions.yield)],
  ["SAT middle 50%", formatSatRange],
  ["Annual cost", (s, y) => formatCurrency(s.years[y].costs.totalCOA)],
  ["Average aid package", (s, y) => formatCurrency(s.years[y].financialAid.averageAidPackage)],
  [
    "Average need-based grant",
    (s, y) => formatCurrency(s.years[y].financialAid.averageNeedBasedGrant),
  ],
];

export default async function PairPage({ params }: Props) {
  const { pair } = await params;
  const { schools, title, intro, shared, canonical } = comparison(pair);
  if (pair !== canonical) {
    permanentRedirect(`/compare/${canonical}`);
  }
  const series = schools.map((s, i) => ({
    slug: s.slug,
    name: shortName(s),
    color: i ? "#b45309" : "#1d4ed8",
    points: getSortedYears(s).flatMap((year) => {
      const rate = s.years[year].admissions.acceptanceRate;
      return rate == null ? [] : [{ year: Number(year.slice(0, 4)), rate }];
    }),
  }));
  return (
    <DiscoveryPage
      title={title}
      intro={intro}
      back={{ href: "/compare", label: "All comparisons" }}
    >
      <ComparePicker key={canonical} left={schools[0].slug} right={schools[1].slug} />
      <section className="card overflow-x-auto">
        <table className="table-fixed min-w-[340px] w-full text-right text-sm sm:text-base tabular-nums">
          <thead className="bg-slate-100">
            <tr>
              <th scope="col" className="text-left p-3">
                {shared}
              </th>
              {schools.map((s) => (
                <th scope="col" className="p-3 break-words" key={s.slug}>
                  <Link href={`/${s.slug}`} className="text-blue-800 hover:underline">
                    {s.name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {metrics.map(([name, read]) => (
              <tr className="border-t border-slate-100" key={name}>
                <th scope="row" className="text-left font-medium p-3">
                  {name}
                </th>
                {schools.map((s) => (
                  <td key={s.slug} className="p-3">
                    {read(s, shared)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {series.every((s) => s.points.length > 1) && (
        <div className="overflow-hidden">
          <HeroTrendChart series={series} comparison />
        </div>
      )}
    </DiscoveryPage>
  );
}
