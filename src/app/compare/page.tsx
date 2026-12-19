import Link from "@/components/HoverLink";
import ComparePicker from "@/components/ComparePicker";
import FeaturedPairs from "@/components/FeaturedPairs";
import { pageMetadata } from "@/lib/seo";

const title = "Compare Colleges Side by Side";
const intro =
  "Choose any two schools to compare acceptance rates over time, SAT scores, class sizes, costs, and financial aid.";

export const metadata = pageMetadata({
  title: `${title} – College Statistics`,
  description: intro,
  path: "/compare",
});

const guideCards = [
  {
    href: "/rankings/acceptance-rate",
    title: "Lowest Acceptance Rates",
    description: "Rank colleges by selectivity alongside entering class size and yield.",
  },
  {
    href: "/rankings/sat",
    title: "Highest Median SAT Scores",
    description: "Compare 25th, 50th, and 75th percentile SAT ranges across colleges.",
  },
  {
    href: "/early-decision",
    title: "Early Decision Rates",
    description: "See early decision admit rates side by side with overall selectivity.",
  },
  {
    href: "/ivy-league",
    title: "Ivy League Admissions",
    description: "Compare all eight Ivy League schools on admissions, yield, and test scores.",
  },
];

export default function ComparePage() {
  return (
    <div className="min-h-screen" style={{ background: "#f5f5f5" }}>
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 py-14 px-4 text-center text-white">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/schools"
            className="inline-flex min-h-11 items-center text-white/80 hover:text-white text-sm mb-3 transition-colors"
          >
            <svg
              className="w-4 h-4 mr-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Schools
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">{title}</h1>
          <p className="text-gray-300 text-base sm:text-lg max-w-2xl mx-auto mb-8">{intro}</p>
          <ComparePicker />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12 space-y-14">
        <section>
          <div className="mb-5">
            <p className="section-label mb-1.5">Featured Matchups</p>
            <h2 className="text-2xl font-semibold text-gray-800">Popular College Comparisons</h2>
          </div>
          <FeaturedPairs variant="cards" />
        </section>

        <section>
          <div className="mb-5">
            <p className="section-label mb-1.5">Rankings &amp; Admissions</p>
            <h2 className="text-2xl font-semibold text-gray-800">More Ways to Compare</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {guideCards.map((card) => (
              <Link key={card.href} href={card.href} className="group block">
                <div className="explore-card rounded-xl p-5 h-full flex flex-col">
                  <h3 className="text-base font-semibold text-gray-900 mb-1.5">{card.title}</h3>
                  <p className="text-sm text-gray-600 flex-1">{card.description}</p>
                  <span className="mt-4 text-xs font-semibold text-slate-700 group-hover:text-slate-900">
                    Explore{" "}
                    <span
                      aria-hidden
                      className="inline-block transition-transform group-hover:translate-x-0.5"
                    >
                      &rarr;
                    </span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
