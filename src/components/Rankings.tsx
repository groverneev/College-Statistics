import { DiscoveryPage, Links } from "./Discovery";
import MetricTable, { type MetricRow } from "./MetricTable";
import { schoolCards, schoolDataMap, SCHOOL_METADATA } from "@/data/schools";
import { ivy, rankingLinks } from "@/lib/collegeLinks";
import { getLatestYear, latestReported, recentSatComposite } from "@/utils/dataHelpers";
import { pageMetadata } from "@/lib/seo";
import type { YearData } from "@/lib/types";

const guides = {
  "acceptance-rate": {
    title: "Colleges with the lowest acceptance rates",
    intro:
      "Compare each college’s latest admission rate with the size of its entering class and the share of admitted students who enrolled.",
  },
  sat: {
    title: "Colleges with the highest median SAT scores",
    intro:
      "See how the middle 50% of SAT scores varies among enrolled students. Sort by the 25th or 75th percentile to compare either end of the range.",
  },
  ivy: {
    title: "Ivy League acceptance rates",
    intro:
      "Compare all eight Ivy League colleges by acceptance rate, entering class size, yield and median SAT score.",
  },
  ed: {
    title: "Early decision acceptance rates by college",
    intro:
      "Compare early decision applications and offers with the overall acceptance rate at each college in the same year.",
  },
};
type Guide = keyof typeof guides;
export function guideMetadata(id: Guide, path: string) {
  const { title, intro } = guides[id];
  return pageMetadata({ title: `${title} – College Statistics`, description: intro, path });
}
export function edCounts(year: YearData) {
  const ed = year.admissions.earlyDecision;
  if (!ed?.applied || ed.admitted == null || ed.admitted > ed.applied) return null;
  return { applied: ed.applied, admitted: ed.admitted, rate: ed.admitted / ed.applied };
}
export default function Rankings({ id }: { id: Guide }) {
  const { title, intro } = guides[id];
  const rows: MetricRow[] = schoolCards.flatMap<MetricRow>((s) => {
    const school = schoolDataMap[s.slug];
    const base = { name: s.name, aliases: SCHOOL_METADATA[s.slug]?.aliases, href: `/${s.slug}` };
    if (id === "ed") {
      const result = latestReported(school.years, edCounts);
      if (!result) return [];
      const { year, value } = result;
      return [
        {
          ...base,
          values: [
            value.rate,
            school.years[year].admissions.acceptanceRate,
            value.applied,
            value.admitted,
            year,
          ],
        },
      ];
    }
    if (id === "sat") {
      const sat = recentSatComposite(school, { requireMedian: true });
      return sat ? [{ ...base, values: [sat.p50, sat.p25, sat.p75, sat.year] }] : [];
    }
    const year = getLatestYear(school);
    if (id === "ivy" ? !ivy.includes(s.slug) : s.acceptanceRate == null) return [];
    const satMedian = recentSatComposite(school, { requireMedian: true })?.p50 ?? null;
    return [{ ...base, values: [s.acceptanceRate, s.enrolled, s.yieldRate, satMedian, year] }];
  });
  return (
    <DiscoveryPage title={title} intro={intro} back={{ href: "/schools", label: "Browse schools" }}>
      <MetricTable
        title={`${rows.length} colleges`}
        chartTitle={id === "ivy" ? "Ivy League" : "College admissions"}
        first="College"
        rows={rows}
        descending={id === "sat" || id === "ed"}
        columns={
          id === "sat"
            ? [
                ["Median SAT", "score"],
                ["25th percentile", "score"],
                ["75th percentile", "score"],
                ["Year", "text"],
              ]
            : id === "ed"
              ? [
                  ["Early decision rate", "rate"],
                  ["Overall rate", "rate"],
                  ["ED applicants"],
                  ["ED admits"],
                  ["Year", "text"],
                ]
              : [
                  ["Acceptance rate", "rate", "asc"],
                  ["Class size"],
                  ["Yield", "rate"],
                  ["Median SAT", "score"],
                  ["Year", "text"],
                ]
        }
      />
      <Links items={[{ href: "/compare", label: "Compare two colleges" }, ...rankingLinks]} />
    </DiscoveryPage>
  );
}
