import { DiscoveryPage, Links } from "@/components/Discovery";
import ComparePicker from "@/components/ComparePicker";
import FeaturedPairs from "@/components/FeaturedPairs";
import { rankingLinks } from "@/lib/collegeLinks";
import { pageMetadata } from "@/lib/seo";

const title = "Compare colleges side by side";
const intro =
  "Choose two schools to compare acceptance rates over time, SAT scores, cost of attendance and financial aid.";
export const metadata = pageMetadata({
  title: `${title} – College Statistics`,
  description: intro,
  path: "/compare",
});
export default function Compare() {
  return (
    <DiscoveryPage title={title} intro={intro} back={{ href: "/schools", label: "Browse schools" }}>
      <ComparePicker />
      <h2 className="font-semibold text-xl">Featured comparisons</h2>
      <FeaturedPairs />
      <h2 className="font-semibold text-xl">College rankings</h2>
      <Links items={rankingLinks} />
    </DiscoveryPage>
  );
}
