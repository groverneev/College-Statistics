import ComparePicker from "@/components/ComparePicker";
import FeaturedPairs from "@/components/FeaturedPairs";
import { pageMetadata } from "@/lib/seo";

const title = "Compare Colleges Side by Side";
const description =
  "Choose any two schools to compare acceptance rates over time, SAT scores, class sizes, costs, and financial aid.";

export const metadata = pageMetadata({
  title: `${title} – College Statistics`,
  description,
  path: "/compare",
});

export default function ComparePage() {
  return (
    <div className="min-h-screen" style={{ background: "#f5f5f5" }}>
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 py-10 sm:py-14 px-4 text-center text-white">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl sm:text-4xl font-bold mb-2.5">{title}</h1>
          <p className="text-gray-300 text-sm sm:text-lg max-w-xl mx-auto mb-6 sm:mb-8">
            Compare acceptance rates, SAT scores, costs, and financial aid.
          </p>
          <ComparePicker />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12 space-y-10 sm:space-y-14">
        <section>
          <div className="mb-4 sm:mb-5">
            <p className="section-label mb-1">Featured Matchups</p>
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
              Popular College Comparisons
            </h2>
          </div>
          <FeaturedPairs variant="cards" />
        </section>
      </div>
    </div>
  );
}
