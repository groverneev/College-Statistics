import { ucDataByYear, availableUCYears } from "@/data/uc/index";
import { Links } from "@/components/Discovery";
import { ucCampuses, ucFields } from "@/lib/ucGuides";
import UCPageClient from "./UCPageClient";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: `UC Acceptance Rates by Campus and Discipline (${availableUCYears[0]}) – College Statistics`,
  description: `Compare first-year admissions, GPA ranges and yield across all nine University of California campuses by discipline for fall ${availableUCYears[1]} and ${availableUCYears[0]}.`,
  path: "/uc",
});

export default function UCPage() {
  return (
    <>
      <UCPageClient dataByYear={ucDataByYear} availableYears={availableUCYears} />
      <section className="max-w-6xl mx-auto px-4 pb-12 space-y-4">
        <h2 className="text-xl font-semibold">Acceptance rates by campus</h2>
        <Links items={ucCampuses} />
        <h2 className="text-xl font-semibold pt-4">Compare UC disciplines</h2>
        <Links items={ucFields} />
      </section>
    </>
  );
}
