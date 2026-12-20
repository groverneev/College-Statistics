import { Links } from "./Discovery";
import FeaturedPairs from "./FeaturedPairs";
import { rankingLinks } from "@/lib/collegeLinks";
import Link from "@/components/HoverLink";

interface Tile {
  href: string;
  title: string;
  description: string;
  cta: string;
  visual: React.ReactNode;
}

const tiles: Tile[] = [
  {
    href: "/schools",
    title: "Browse & Compare",
    description: "Sort every school by acceptance rate, class size, test scores, cost, and yield.",
    cta: "Browse schools",
    visual: (
      <svg viewBox="0 0 120 40" className="w-28 h-10" aria-hidden>
        <rect x="0" y="4" width="104" height="7" rx="3.5" fill="rgba(0,0,0,0.1)" />
        <rect x="0" y="16" width="72" height="7" rx="3.5" fill="#2D7DD2" />
        <rect x="0" y="28" width="44" height="7" rx="3.5" fill="rgba(0,0,0,0.1)" />
      </svg>
    ),
  },
  {
    href: "/uc",
    title: "UC Campus Explorer",
    description:
      "Compare admit rates, GPA ranges, and yield across all nine UC campuses by discipline.",
    cta: "Explore UC data",
    visual: (
      <svg viewBox="0 0 120 40" className="w-28 h-10" aria-hidden>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <circle
            key={i}
            cx={10 + (i % 5) * 22}
            cy={i < 5 ? 10 : 30}
            r="5"
            fill={i % 2 === 0 ? "#53A8E8" : "#FFB81C"}
            opacity={0.55 + (i % 3) * 0.15}
          />
        ))}
      </svg>
    ),
  },
  {
    href: "/csu",
    title: "CSU Campus Explorer",
    description:
      "Explore Cal State admissions by campus and field for first-year and transfer students.",
    cta: "Explore CSU data",
    visual: (
      <svg viewBox="0 0 120 40" className="w-28 h-10" aria-hidden>
        {[16, 30, 22, 38, 26, 33].map((height, i) => (
          <rect
            key={height}
            x={i * 18}
            y={40 - height}
            width="12"
            height={height}
            rx="3"
            fill={i % 2 ? "#CB4936" : "#FBA887"}
          />
        ))}
      </svg>
    ),
  },
  {
    href: "/trends",
    title: "Trends & Stories",
    description:
      "Data-driven analysis of application volumes, selectivity, and shifts in who's applying.",
    cta: "Read the trends",
    visual: (
      <svg viewBox="0 0 120 40" className="w-28 h-10" aria-hidden>
        <path
          d="M2 32 C 18 30, 26 24, 38 22 S 62 26, 74 18 S 102 6, 118 4"
          fill="none"
          stroke="#AE66F0"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="118" cy="4" r="3" fill="#AE66F0" />
      </svg>
    ),
  },
  {
    href: "/compare",
    title: "Compare Colleges",
    description:
      "Put any two schools side by side: admit rates, test scores, class size, and cost.",
    cta: "Compare colleges",
    visual: (
      <svg viewBox="0 0 120 40" className="w-28 h-10" aria-hidden>
        {[
          [40, 30],
          [26, 38],
          [34, 22],
        ].map(([left, right], i) => (
          <g key={`${left}-${right}`}>
            <rect x={58 - left} y={4 + i * 12} width={left} height="7" rx="3.5" fill="#14A38B" />
            <rect x="62" y={4 + i * 12} width={right} height="7" rx="3.5" fill="#F59E0B" />
          </g>
        ))}
      </svg>
    ),
  },
];

export default function ExploreTiles() {
  return (
    <div className="max-w-6xl mx-auto px-4 pt-16 pb-24">
      <h2 className="section-label mb-5">Explore</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {tiles.map((tile) => (
          <Link
            key={tile.href}
            href={tile.href}
            className="group last:sm:col-span-2 last:lg:col-span-1"
          >
            <div className="explore-card rounded-xl p-6 h-full flex flex-col">
              <div className="mb-5">{tile.visual}</div>
              <h3 className="text-lg font-semibold mb-1.5" style={{ color: "#0d0e10" }}>
                {tile.title}
              </h3>
              <p className="text-sm flex-1" style={{ color: "#5a5f66" }}>
                {tile.description}
              </p>
              <span className="mt-5 text-sm font-medium" style={{ color: "#3a3d43" }}>
                {tile.cta}{" "}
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
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="section-label mb-4">Featured comparisons</h2>
          <FeaturedPairs limit={4} />
        </section>
        <section>
          <h2 className="section-label mb-4">Rankings & admissions</h2>
          <Links items={rankingLinks} />
        </section>
      </div>
    </div>
  );
}
