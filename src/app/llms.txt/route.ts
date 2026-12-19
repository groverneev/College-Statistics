import { allSchools } from "@/data/schools";
import { trends } from "@/data/trends/index";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  const schools = [...allSchools]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((school) => `- [${school.name}](${SITE_URL}/${school.slug})`);

  const stories = trends.map(
    (story) => `- [${story.title}](${SITE_URL}/trends/${story.slug}): ${story.subtitle}`,
  );

  const body = `# College Statistics

> Free college admissions data for students, parents, and counselors. Every figure comes from each school's official Common Data Set (CDS), covering admissions, test scores, costs, financial aid, and demographics for ${allSchools.length} US universities with up to ten years of history.

## Main pages

- [Home](${SITE_URL}/): Search and compare schools.
- [All schools](${SITE_URL}/schools): Directory of every school on the site.
- [Compare colleges](${SITE_URL}/compare): Side-by-side college statistics.
- [Acceptance rates](${SITE_URL}/rankings/acceptance-rate): Colleges by selectivity.
- [SAT scores](${SITE_URL}/rankings/sat): Median and middle 50% scores.
- [Early decision](${SITE_URL}/early-decision): Early decision and overall acceptance rates.
- [Ivy League](${SITE_URL}/ivy-league): Admissions statistics for all eight Ivy League colleges.
- [Trends](${SITE_URL}/trends): Data stories on admissions and enrollment trends.
- [University of California](${SITE_URL}/uc): UC system admissions data by campus.
- [California State University](${SITE_URL}/csu): CSU system admissions data by campus.
- [How it works](${SITE_URL}/how-it-works): Where the data comes from and how it is processed.
- [About](${SITE_URL}/about)

## Trend stories

${stories.join("\n")}

## Schools

${schools.join("\n")}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
