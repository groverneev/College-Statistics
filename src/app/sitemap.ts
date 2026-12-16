import type { MetadataRoute } from "next";
import { allSchools } from "@/data/schools";
import { trends } from "@/data/trends/index";
import { lastCommitDates } from "@/lib/gitDates";
import { SITE_URL } from "@/lib/seo";

// Files that shape every school page, so a template change counts as an update to each one.
const SCHOOL_TEMPLATE = [
  "src/app/[school]",
  "src/utils/schoolSummary.ts",
  "src/utils/schoolInsights.ts",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/schools`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/trends`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/uc`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/csu`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/how-it-works`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const lastCommitDate = lastCommitDates("src/data/schools", SCHOOL_TEMPLATE);
  const schoolPages: MetadataRoute.Sitemap = allSchools.map((school) => ({
    url: `${SITE_URL}/${school.slug}`,
    lastModified: lastCommitDate(`src/data/schools/${school.slug}.json`),
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const trendPages: MetadataRoute.Sitemap = trends.map((story) => ({
    url: `${SITE_URL}/trends/${story.slug}`,
    lastModified: story.date,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticPages, ...schoolPages, ...trendPages];
}
