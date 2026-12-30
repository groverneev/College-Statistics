import { ucCampuses, ucProfiles } from "@/lib/ucGuides";
import { featuredPairsFor, shortName } from "@/lib/collegeLinks";
import { reportRows } from "@/data/trends/international-enrollment/data";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSchoolColor, schoolCardMap, schoolCards, schoolDataMap } from "@/data/schools";
import { pageMetadata } from "@/lib/seo";
import { getLatestYear } from "@/utils/dataHelpers";
import {
  buildSchoolChanges,
  buildSchoolRankings,
  getSimilarSchools,
  withLatestRates,
} from "@/utils/schoolInsights";
import { packSchoolPageData, toSchoolPageData } from "@/utils/schoolPageData";
import { buildSchoolDescription, buildSchoolSummary } from "@/utils/schoolSummary";
import type { Destination } from "@/components/Discovery";
import SchoolPageClient from "./SchoolPageClient";

// Unknown slugs get the static 404 page instead of an on-demand render.
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(schoolDataMap).map((school) => ({
    school: school,
  }));
}

const matchCards = withLatestRates(schoolCards, schoolDataMap);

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
  const matchCard = matchCards.find((c) => c.slug === schoolSlug);
  const similarSchools = matchCard ? getSimilarSchools(matchCard, matchCards) : [];

  const campus = ucCampuses.find((c) => ucProfiles[c.code] === schoolSlug);
  const comparisons = featuredPairsFor(schoolSlug).map((pair) => {
    const other = pair.split("-vs-").find((s) => s !== schoolSlug)!;
    return {
      href: `/compare/${pair}`,
      label: `${shortName(schoolData)} vs. ${shortName(schoolDataMap[other])}`,
    };
  });
  if (comparisons.length > 0)
    comparisons.push({ href: "/compare", label: "Compare any two colleges" });
  const related: Destination[] = [];
  if (campus)
    related.push(
      { href: campus.href, label: "Acceptance rates by discipline" },
      { href: "/trends/uc-2026-applications", label: "UC application trends" },
    );
  if (reportRows.some((r) => r.slug === schoolSlug))
    related.push({
      href: "/trends/international-enrollment-exposure",
      label: "International enrollment trends",
    });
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
      comparisons={comparisons}
      packedSchool={packSchoolPageData(toSchoolPageData(schoolData))}
      schoolColor={schoolColor}
      summary={[...buildSchoolSummary(schoolData), ...rankings]}
      changes={buildSchoolChanges(schoolData)}
      similarSchools={similarSchools}
    />
  );
}
