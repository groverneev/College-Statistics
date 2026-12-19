import { notFound } from "next/navigation";
import { DiscoveryPage, Links } from "@/components/Discovery";
import MetricTable from "@/components/MetricTable";
import { csuGuides } from "@/lib/csuGuides";
import {
  CSU_LATEST_FALL,
  CSU_DISCIPLINE_FALL,
  CSU_LEVEL_LABELS,
  campusAreasFor,
  csuData,
  type CSUAdmissions,
} from "@/data/csu";
import { pageMetadata } from "@/lib/seo";
import { formatPercent, formatNumber } from "@/utils/dataHelpers";

export const dynamicParams = false;
export function generateStaticParams() {
  return csuGuides.map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
function values(d: CSUAdmissions) {
  return [
    d.applied && d.admitted != null ? d.admitted / d.applied : null,
    d.applied,
    d.admitted,
    d.enrolled,
  ];
}
function guide(slug: string) {
  const campus = csuGuides.find((c) => c.slug === slug);
  if (!campus) notFound();
  const history = csuData.campuses[campus.key];
  const d = history[CSU_LATEST_FALL];
  const title = `${campus.label} acceptance rates by discipline`;
  const intro = `In fall ${CSU_LATEST_FALL}, ${campus.label} admitted ${formatNumber(d.admitted)} of ${formatNumber(d.applied)} applicants across all entry levels (${formatPercent(values(d)[0])}). Compare first-year and transfer admissions separately below.`;
  return { title, intro, campus, history };
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { title, intro } = guide(slug);
  return pageMetadata({
    title: `${title} (${CSU_DISCIPLINE_FALL}) – College Statistics`,
    description: intro,
    path: `/csu/${slug}`,
  });
}
export default async function CSUCampus({ params }: Props) {
  const { slug } = await params;
  const { title, intro, campus, history } = guide(slug);
  return (
    <DiscoveryPage title={title} intro={intro} back={{ href: "/csu", label: "CSU explorer" }}>
      {(["F", "U"] as const).map((level) => (
        <MetricTable
          key={level}
          prefix={`${level}-`}
          title={`${campus.label} · ${CSU_LEVEL_LABELS[level]}, ${CSU_DISCIPLINE_FALL}`}
          first="Discipline"
          columns={[["Admit rate", "rate", "asc"], ["Applicants"], ["Admits"], ["Enrolled"]]}
          rows={campusAreasFor(campus.key, level).map((row) => ({
            name: row.area,
            values: values(row),
          }))}
        />
      ))}
      <MetricTable
        title={`${campus.label} · All entry levels`}
        first="Term"
        columns={[["Admit rate", "rate"], ["Applicants"], ["Admits"], ["Enrolled"]]}
        descending
        initialColumn={-1}
        prefix="history-"
        rows={csuData.fallYears.map((year) => ({
          name: `Fall ${year}`,
          values: values(history[year]),
        }))}
      />
      <h2 className="font-semibold text-lg">Other CSU campuses</h2>
      <Links items={csuGuides.filter((c) => c.slug !== slug)} />
    </DiscoveryPage>
  );
}
