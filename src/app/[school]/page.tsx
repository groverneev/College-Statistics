import { ucCampuses, ucProfiles } from "@/lib/ucGuides";
import { featuredPairs, ivy, pairSlug, shortName } from "@/lib/collegeLinks";
import { reportRows } from "@/data/trends/international-enrollment/data";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSchoolColor, schoolCardMap, schoolCards, schoolDataMap } from "@/data/schools";
import { pageMetadata } from "@/lib/seo";
import { getLatestYear } from "@/utils/dataHelpers";
import { buildSchoolChanges, buildSchoolRankings, getSimilarSchools } from "@/utils/schoolInsights";
import { buildSchoolDescription, buildSchoolSummary } from "@/utils/schoolSummary";
import SchoolPageClient from "./SchoolPageClient";

// Unknown slugs get the static 404 page instead of an on-demand render.
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(schoolDataMap).map((school) => ({
    school: school,
  }));
}

interface PageProps {
  params: Promise<{ school: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { school } = await params;
  const schoolData = schoolDataMap[school.toLowerCase()];
  if (!schoolData) return {};

  return pageMetadata({
    title: `${schoolData.name} Acceptance Rate & Admissions Statistics (${getLatestYear(schoolData)})`,
    description: buildSchoolDescription(schoolData),
    path: `/${schoolData.slug}`,
    defaultImage: false,
  });
}

export default async function SchoolPage({ params }: PageProps) {
  const { school } = await params;
  const schoolSlug = school.toLowerCase();
  const schoolData = schoolDataMap[schoolSlug];

  if (!schoolData) {
    notFound();
  }

  const schoolColor = getSchoolColor(schoolData.slug);
  const card = schoolCardMap[schoolData.slug];
  const rankings = card ? buildSchoolRankings(card, schoolCards) : [];
  const similarSchools = card ? getSimilarSchools(card, schoolCards) : [];

  const campus = ucCampuses.find((c) => ucProfiles[c.code] === schoolSlug);
  const featuredPeers = featuredPairs.flatMap((pair) => {
    const parts = pair.split("-vs-");
    return parts.includes(schoolSlug) ? parts.filter((s) => s !== schoolSlug) : [];
  });
  const related = featuredPeers.slice(0, 3).map((s) => ({
    href: `/compare/${pairSlug(schoolSlug, s)}`,
    label: `${shortName(schoolData)} vs. ${shortName(schoolDataMap[s])}`,
  }));
  if (related.length === 0) {
    related.push({ href: "/compare", label: "Compare two colleges" });
  }
  if (campus)
    related.push(
      { href: campus.href, label: "Acceptance rates by discipline" },
      { href: "/trends/uc-2026-applications", label: "UC application trends" },
    );
  if (ivy.includes(schoolSlug))
    related.push({ href: "/ivy-league", label: "Ivy League admissions" });
  if (reportRows.some((r) => r.slug === schoolSlug))
    related.push({
      href: "/trends/international-enrollment-exposure",
      label: "International enrollment trends",
    });
  if (Object.values(schoolData.years).some((y) => y.admissions.earlyDecision?.applied))
    related.push({ href: "/early-decision", label: "Compare early decision rates" });
  const start = schoolData.years["2016-2017"]?.admissions.acceptanceRate;
  const end = schoolData.years["2025-2026"]?.admissions.acceptanceRate;
  if (start != null && end != null && start > end)
    related.push({
      href: "/trends/acceptance-rate-declines",
      label: "Acceptance rate declines since 2016",
    });
  else related.push({ href: "/trends/common-app-2026", label: "Common App trends" });
  return (
    <SchoolPageClient
      related={related}
      schoolData={schoolData}
      schoolColor={schoolColor}
      summary={[...buildSchoolSummary(schoolData), ...rankings]}
      changes={buildSchoolChanges(schoolData)}
      similarSchools={similarSchools}
    />
  );
}
