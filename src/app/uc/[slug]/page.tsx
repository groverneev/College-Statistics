import { notFound } from "next/navigation";
import { DiscoveryPage, Links } from "@/components/Discovery";
import MetricTable from "@/components/MetricTable";
import { latestUCYear, availableUCYears, ucDataByYear } from "@/data/uc";
import { ucCampuses, ucFields, ucProfiles, ucRate, ucRows } from "@/lib/ucGuides";
import { pageMetadata } from "@/lib/seo";
import { formatPercent, formatNumber } from "@/utils/dataHelpers";

export const dynamicParams = false;
export function generateStaticParams() {
  return [...ucCampuses, ...ucFields].map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
function guide(slug: string) {
  const campus = ucCampuses.find((c) => c.slug === slug);
  const field = ucFields.find((f) => f.slug === slug);
  const year = latestUCYear;
  const rows = ucRows(slug);
  if (!rows.length) notFound();
  if (campus) {
    const d = ucDataByYear[year].campuses[campus.code].overall;
    return {
      campus,
      rows,
      title: `${campus.label} acceptance rates by discipline`,
      intro: `In fall ${year}, ${campus.label} admitted ${formatNumber(d.admits)} of ${formatNumber(d.applicants)} first-year applicants (${formatPercent(ucRate(d))}). Compare those results across ${rows.length} fields of study.`,
    };
  }
  if (!field) notFound();
  return {
    campus,
    rows,
    title: `UC ${field.label} acceptance rates by campus`,
    intro: `Compare first-year admission rates for ${field.label} across ${rows.length} UC campuses in fall ${availableUCYears[1]} and ${year}. See how many students applied, how many received offers and the middle 50% GPA range of admitted students.`,
  };
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { title, intro } = guide(slug);
  return pageMetadata({
    title: `${title} (${latestUCYear}) – College Statistics`,
    description: intro,
    path: `/uc/${slug}`,
  });
}
export default async function UCGuide({ params }: Props) {
  const { slug } = await params;
  const { campus, title, intro, rows } = guide(slug);
  const showCsStory = Boolean(campus) || slug === "computer-science";
  return (
    <DiscoveryPage title={title} intro={intro} back={{ href: "/uc", label: "UC explorer" }}>
      <MetricTable
        title={`First-year admissions · Fall ${latestUCYear}`}
        chartTitle={title}
        first={campus ? "Discipline" : "Campus"}
        columns={[
          [`${latestUCYear} rate`, "rate", "asc"],
          [`${availableUCYears[1]} rate`, "rate", "asc"],
          ["Applicants"],
          ["Admits"],
          ["Admit GPA", "text"],
          ["Enrolled"],
        ]}
        rows={rows}
      />
      <Links
        items={[
          ...(campus
            ? [{ href: `/${ucProfiles[campus.code]}`, label: `${campus.label} college profile` }]
            : []),
          ...(showCsStory
            ? [
                {
                  href: "/trends/uc-computer-science-admissions",
                  label: "What changed in UC computer science admissions?",
                },
              ]
            : []),
          { href: "/uc?mode=compare", label: "Compare two campuses" },
        ]}
      />
      <h2 className="font-semibold text-lg">{campus ? "Other UC campuses" : "More disciplines"}</h2>
      <Links items={(campus ? ucCampuses : ucFields).filter((item) => item.slug !== slug)} />
    </DiscoveryPage>
  );
}
