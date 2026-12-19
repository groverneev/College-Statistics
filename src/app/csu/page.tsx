import { Links } from "@/components/Discovery";
import { csuGuides } from "@/lib/csuGuides";
import { CSU_LATEST_FALL, CSU_EARLIEST_FALL } from "@/data/csu";
import CSUPageClient from "./CSUPageClient";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: `CSU Acceptance Rates by Campus and Discipline (${CSU_LATEST_FALL}) – College Statistics`,
  description: `Compare California State University acceptance rates and yield across ${csuGuides.length} campuses from fall ${CSU_EARLIEST_FALL} to ${CSU_LATEST_FALL}. Explore first-year and transfer admissions by discipline.`,
  path: "/csu",
});

export default function CSUPage() {
  return (
    <>
      <CSUPageClient />
      <section className="max-w-6xl mx-auto px-4 pb-12 space-y-4">
        <h2 className="text-xl font-semibold">CSU acceptance rates by campus</h2>
        <Links items={csuGuides} />
      </section>
    </>
  );
}
